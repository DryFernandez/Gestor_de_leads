from dotenv import load_dotenv
import os
from app import create_app, db

load_dotenv()

app = create_app()

# Allow env override for database url
database_url = os.getenv('DATABASE_URL')
if database_url:
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    debug = os.getenv('FLASK_DEBUG', '1') == '1'
    port = int(os.getenv('PORT', 5000))
    app.run(debug=debug, host='0.0.0.0', port=port)
