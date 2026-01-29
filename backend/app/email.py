import os
import smtplib
from email.message import EmailMessage


def send_lead_email(recipient: str, lead: dict):
    """Send an email about the lead via SMTP using env vars.
    recipient: the email address to send to
    lead: dict with lead data (keys: name, telefono, vehiculo, clasificacion, estado, comentarios)
    """
    if not recipient:
        return False

    host = os.getenv('SMTP_HOST')
    port = int(os.getenv('SMTP_PORT', '587'))
    user = os.getenv('SMTP_USER')
    password = os.getenv('SMTP_PASS')
    from_addr = os.getenv('SMTP_FROM') or user

    if not host or not from_addr:
        # SMTP not configured
        print('SMTP not configured (SMTP_HOST or SMTP_FROM missing), skipping email')
        return False

    subject = f"Nuevo lead: {lead.get('name')} — {lead.get('clasificacion', '').upper()}"

    text = [
        f"Nombre: {lead.get('name')}",
        f"Teléfono: {lead.get('telefono') or '-'}",
        f"Vehículo: {lead.get('vehiculo') or '-'}",
        f"Clasificación: {lead.get('clasificacion') or '-'}",
        f"Estado: {lead.get('estado') or '-'}",
        "",
        "Comentarios:",
        lead.get('comentarios') or '-',
    ]
    body_text = "\n".join(text)

    body_html = f"""
    <html>
    <body style="font-family: Arial, sans-serif; color: #111;">
      <h2 style="background:#111;color:#fff;padding:8px 12px;display:inline-block;border-radius:4px;">{(lead.get('clasificacion') or '').upper()}</h2>
      <h3>Nuevo lead: {lead.get('name')}</h3>
      <ul>
        <li><strong>Teléfono:</strong> {lead.get('telefono') or '-'}</li>
        <li><strong>Vehículo:</strong> {lead.get('vehiculo') or '-'}</li>
        <li><strong>Estado:</strong> {lead.get('estado') or '-'}</li>
      </ul>
      <h4>Comentarios</h4>
      <p>{(lead.get('comentarios') or '-').replace('\n','<br/>')}</p>
    </body>
    </html>
    """

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = from_addr
    msg['To'] = recipient
    msg.set_content(body_text)
    msg.add_alternative(body_html, subtype='html')

    try:
        if port == 465:
            with smtplib.SMTP_SSL(host, port) as server:
                if user and password:
                    server.login(user, password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=10) as server:
                server.ehlo()
                try:
                    server.starttls()
                    server.ehlo()
                except Exception:
                    pass
                if user and password:
                    server.login(user, password)
                server.send_message(msg)
        print(f"Email sent to {recipient} for lead {lead.get('name')}")
        return True
    except Exception as e:
        print(f"Failed to send email to {recipient}: {e}")
        return False
