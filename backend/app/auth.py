from flask import Blueprint, request, jsonify, current_app, make_response, g
import os
import jwt
from datetime import datetime, timedelta
from functools import wraps

bp = Blueprint('auth', __name__, url_prefix='/auth')


def _create_token(payload, exp_seconds):
    payload = payload.copy()
    payload['exp'] = datetime.utcnow() + timedelta(seconds=exp_seconds)
    token = jwt.encode(payload, current_app.config['SECRET_KEY'], algorithm='HS256')
    if isinstance(token, bytes):
        token = token.decode('utf-8')
    return token


def _get_token_from_request():
    auth = request.headers.get('Authorization', '')
    token = None
    if auth and auth.startswith('Bearer '):
        token = auth.split(' ', 1)[1]
    else:
        token = request.cookies.get('access_token')
    return token


def jwt_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _get_token_from_request()
        if not token:
            return jsonify({'error': 'missing token'}), 401
        try:
            data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'invalid token'}), 401
        g.user = data
        return fn(*args, **kwargs)
    return wrapper


@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username')
    password = data.get('password')

    env_user = os.getenv('ADMIN_USERNAME', 'admin')
    env_pass = os.getenv('ADMIN_PASSWORD', 'admin')

    if not username or not password:
        return jsonify({'error': 'username and password required'}), 400

    if username != env_user or password != env_pass:
        return jsonify({'error': 'invalid credentials'}), 401

    access_token = _create_token({'user': username, 'type': 'access'}, 3600)
    refresh_token = _create_token({'user': username, 'type': 'refresh'}, 60 * 60 * 24 * 7)  # 7 days

    resp = jsonify({'token': access_token})
    secure_cookie = os.getenv('COOKIE_SECURE', '0') == '1'
    # Set HttpOnly cookies
    resp.set_cookie('access_token', access_token, httponly=True, samesite='Lax', secure=secure_cookie, max_age=3600)
    resp.set_cookie('refresh_token', refresh_token, httponly=True, samesite='Lax', secure=secure_cookie, max_age=60 * 60 * 24 * 7)
    return resp


@bp.route('/refresh', methods=['POST'])
def refresh():
    refresh_token = request.cookies.get('refresh_token')
    if not refresh_token:
        return jsonify({'error': 'missing refresh token'}), 401
    try:
        data = jwt.decode(refresh_token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'refresh token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'invalid refresh token'}), 401

    if data.get('type') != 'refresh':
        return jsonify({'error': 'invalid token type'}), 401

    username = data.get('user')
    access_token = _create_token({'user': username, 'type': 'access'}, 3600)
    resp = jsonify({'token': access_token})
    secure_cookie = os.getenv('COOKIE_SECURE', '0') == '1'
    resp.set_cookie('access_token', access_token, httponly=True, samesite='Lax', secure=secure_cookie, max_age=3600)
    return resp


@bp.route('/logout', methods=['POST'])
def logout():
    resp = jsonify({'message': 'logged out'})
    resp.set_cookie('access_token', '', expires=0)
    resp.set_cookie('refresh_token', '', expires=0)
    return resp


@bp.route('/me', methods=['GET'])
def me():
    token = _get_token_from_request()
    if not token:
        return jsonify({'error': 'missing token'}), 401
    try:
        data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'invalid token'}), 401

    return jsonify({'user': data})