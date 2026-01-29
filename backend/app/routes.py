from flask import Blueprint, request, jsonify
from .models import Lead
from . import db
from .auth import jwt_required, g
import os
import requests

bp = Blueprint('api', __name__)

# Allowed values for fields
ALLOWED_STATUS = ['nuevo', 'contactado', 'cerrado']
ALLOWED_CLASSIFICATION = ['importante', 'normal', 'baja']


@bp.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


@bp.route('/leads', methods=['GET'])
def get_leads():
    leads = Lead.query.order_by(Lead.id.desc()).all()
    return jsonify([l.to_dict() for l in leads])


@bp.route('/users', methods=['GET'])
@jwt_required
def get_users():
    from .models import User
    users = User.query.order_by(User.id.desc()).all()
    return jsonify([u.to_dict() for u in users])


@bp.route('/settings', methods=['GET'])
@jwt_required
def get_settings():
    from .models import Setting
    settings = {s.key: s.value for s in Setting.query.all()}
    return jsonify(settings)


@bp.route('/settings', methods=['POST'])
@jwt_required
def save_settings():
    from .models import Setting
    data = request.get_json() or {}
    notification_email = data.get('notification_email')
    if notification_email is None:
        return jsonify({'error': 'notification_email required'}), 400
    s = Setting.query.filter_by(key='notification_email').first()
    if s:
        s.value = notification_email
    else:
        s = Setting(key='notification_email', value=notification_email)
        db.session.add(s)
    db.session.commit()
    return jsonify({'notification_email': notification_email})


@bp.route('/leads', methods=['POST'])
@jwt_required
def create_lead():
    data = request.get_json() or {}
    name = data.get('name')
    telefono = data.get('telefono') or data.get('phone')

    # validate/format telefono to 000-000-0000 if provided
    if telefono:
        import re
        digits = re.sub(r'\D', '', telefono)
        if len(digits) != 10:
            return jsonify({'error': 'telefono invalido, se requieren 10 digitos'}), 400
        telefono = f"{digits[:3]}-{digits[3:6]}-{digits[6:]}"
    vehiculo = data.get('vehiculo') or data.get('vehicle')
    clasificacion = (data.get('clasificacion') or data.get('classification') or '')
    estado = (data.get('estado') or data.get('status') or '')

    # normalize to lowercase if provided
    comentarios = data.get('comentarios') or data.get('comments') or None

    clasificacion = clasificacion.lower() if clasificacion else None
    estado = estado.lower() if estado else None

    if clasificacion and clasificacion not in ALLOWED_CLASSIFICATION:
        return jsonify({'error': f"invalid classification, allowed: {ALLOWED_CLASSIFICATION}"}), 400
    if estado and estado not in ALLOWED_STATUS:
        return jsonify({'error': f"invalid status, allowed: {ALLOWED_STATUS}"}), 400

    if not name:
        return jsonify({'error': 'name required'}), 400

    # If webhook is configured, send data to it and use returned classification if provided
    webhook_url = os.getenv('CLASSIFICATION_WEBHOOK_URL')
    webhook_class = None
    if webhook_url:
        try:
            payload = {
                'name': name,
                'telefono': telefono,
                'vehiculo': vehiculo,
                'comentarios': comentarios,
                'estado': estado,
            }
            print(f"DEBUG: Sending classification webhook to {webhook_url} with payload: {payload}")
            headers = {'X-Source': 'GestorDeLeads'}
            r = requests.post(webhook_url, json=payload, headers=headers, timeout=10)
            print(f"DEBUG: Webhook response status: {r.status_code}")
            try:
                resp_text = r.text
                print(f"DEBUG: Webhook response body: {resp_text}")
            except Exception:
                pass
            if r.ok:
                try:
                    jr = r.json()
                    webhook_class = (jr.get('clasificacion') or jr.get('classification'))
                    print(f"DEBUG: webhook returned classification: {webhook_class}")
                except Exception as e:
                    print('DEBUG: error parsing webhook response as json:', e)
                    webhook_class = None
        except Exception as e:
            print('DEBUG: error calling webhook:', e)
            webhook_class = None

    # determine final classification: webhook result > provided > default 'normal'
    final_clas = None
    if webhook_class:
        final_clas = webhook_class.lower()
    elif clasificacion:
        final_clas = clasificacion
    else:
        final_clas = 'normal'

    if final_clas and final_clas not in ALLOWED_CLASSIFICATION:
        # if webhook returned invalid value, fallback to 'normal'
        final_clas = 'normal'

    # determine convertido initial value: true if estado provided is 'cerrado'
    convertido_flag = True if (estado and estado.lower() == 'cerrado') else False

    lead = Lead(name=name, telefono=telefono, vehiculo=vehiculo, clasificacion=final_clas, estado=estado, comentarios=comentarios, convertido=convertido_flag)
    db.session.add(lead)
    db.session.commit()

    # Send notification email if configured (do in background to avoid blocking)
    try:
        from .models import Setting
        from .email import send_lead_email
        import threading

        s = Setting.query.filter_by(key='notification_email').first()
        recipient = s.value if s else None
        if recipient and os.getenv('SMTP_HOST'):
            t = threading.Thread(target=send_lead_email, args=(recipient, lead.to_dict()), daemon=True)
            t.start()
    except Exception as e:
        print('Error launching email send:', e)

    return jsonify(lead.to_dict()), 201


@bp.route('/leads/<int:lead_id>', methods=['PUT'])
@jwt_required
def update_lead(lead_id):
    data = request.get_json() or {}
    lead = Lead.query.get_or_404(lead_id)

    name = data.get('name')
    if name:
        lead.name = name
    telefono = data.get('telefono')
    if telefono is not None:
        if telefono == '':
            lead.telefono = ''
        else:
            import re
            digits = re.sub(r'\D', '', telefono)
            if len(digits) != 10:
                return jsonify({'error': 'telefono invalido, se requieren 10 digitos'}), 400
            lead.telefono = f"{digits[:3]}-{digits[3:6]}-{digits[6:]}"
    vehiculo = data.get('vehiculo')
    if vehiculo is not None:
        lead.vehiculo = vehiculo
    clasificacion = data.get('clasificacion')
    estado = data.get('estado')
    comentarios = data.get('comentarios')

    if clasificacion:
        clasificacion = clasificacion.lower()
        if clasificacion not in ALLOWED_CLASSIFICATION:
            return jsonify({'error': f"invalid classification, allowed: {ALLOWED_CLASSIFICATION}"}), 400
        lead.clasificacion = clasificacion
    if estado:
        estado = estado.lower()
        if estado not in ALLOWED_STATUS:
            return jsonify({'error': f"invalid status, allowed: {ALLOWED_STATUS}"}), 400
        lead.estado = estado
    if comentarios is not None:
        lead.comentarios = comentarios

    # allow updating convertido flag explicitly
    convertido = data.get('convertido')
    if convertido is not None:
        try:
            lead.convertido = bool(convertido)
        except Exception:
            pass

    # invoke classification webhook on update as well (useful to re-evaluate based on updated comments/state)
    webhook_url = os.getenv('CLASSIFICATION_WEBHOOK_URL')
    if webhook_url:
        try:
            payload2 = {
                'name': lead.name,
                'telefono': lead.telefono,
                'vehiculo': lead.vehiculo,
                'comentarios': lead.comentarios,
                'estado': lead.estado,
            }
            print(f"DEBUG: Sending classification webhook (update) to {webhook_url} with payload: {payload2}")
            r = requests.post(webhook_url, json=payload2, headers={'X-Source': 'GestorDeLeads'}, timeout=10)
            print(f"DEBUG: Webhook response status (update): {r.status_code}")
            try:
                jr = r.json()
                webhook_class = (jr.get('clasificacion') or jr.get('classification'))
                print(f"DEBUG: webhook returned classification (update): {webhook_class}")
                if webhook_class:
                    wc = webhook_class.lower()
                    if wc in ALLOWED_CLASSIFICATION:
                        lead.clasificacion = wc
                    else:
                        print('DEBUG: webhook returned invalid classification on update:', wc)
            except Exception as e:
                print('DEBUG: error parsing webhook response as json on update:', e)
        except Exception as e:
            print('DEBUG: error calling webhook on update:', e)

    db.session.commit()
    return jsonify(lead.to_dict())


@bp.route('/leads/<int:lead_id>', methods=['DELETE'])
@jwt_required
def delete_lead(lead_id):
    lead = Lead.query.get_or_404(lead_id)
    db.session.delete(lead)
    db.session.commit()
    return jsonify({'deleted': True})


@bp.route('/leads/<int:lead_id>/convert', methods=['POST'])
@jwt_required
def convert_lead(lead_id):
    lead = Lead.query.get_or_404(lead_id)
    lead.estado = 'cerrado'
    lead.convertido = True
    db.session.commit()
    return jsonify(lead.to_dict())


@bp.route('/_debug/webhook', methods=['POST'])
@jwt_required
def debug_webhook():
    """Send a JSON payload to the configured CLASSIFICATION_WEBHOOK_URL and return the response for debugging.
    Requires auth (same cookies)."""
    webhook_url = os.getenv('CLASSIFICATION_WEBHOOK_URL')
    if not webhook_url:
        return jsonify({'error': 'CLASSIFICATION_WEBHOOK_URL not configured'}), 400
    data = request.get_json() or {}
    try:
        print(f"DEBUG: invoking webhook {webhook_url} with data: {data}")
        r = requests.post(webhook_url, json=data, timeout=10)
        return jsonify({'status': r.status_code, 'body': r.text}), r.status_code
    except Exception as e:
        return jsonify({'error': str(e)}), 500
