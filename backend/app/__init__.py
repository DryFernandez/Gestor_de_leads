import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

db = SQLAlchemy()


def create_app():
    app = Flask(__name__, instance_relative_config=False)
    app.config.from_mapping(
        SECRET_KEY=os.getenv('SECRET_KEY', 'dev'),
        SQLALCHEMY_DATABASE_URI=os.getenv('DATABASE_URL', 'sqlite:///instance/leads.db'),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
    )

    # Init extensions
    db.init_app(app)
    # Allow credentials and limit origins for security in dev
    cors_origins = os.getenv('CORS_ORIGINS', 'http://localhost:3000')
    CORS(app, supports_credentials=True, resources={r"/*": {"origins": cors_origins}})

    # Register blueprints
    from .routes import bp as api_bp
    from .auth import bp as auth_bp
    app.register_blueprint(api_bp)
    app.register_blueprint(auth_bp)

    return app
