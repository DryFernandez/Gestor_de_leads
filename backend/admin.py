"""Script to create an admin user in the database.

Usage:
  python admin.py                # uses ADMIN_USERNAME/ADMIN_PASSWORD env or defaults
  python admin.py --username u --password p
"""
import os
import argparse
from dotenv import load_dotenv

load_dotenv()

from app import create_app, db
from app.models import User


def main():
    parser = argparse.ArgumentParser(description='Create admin user')
    parser.add_argument('--username', '-u', help='Username for admin')
    parser.add_argument('--password', '-p', help='Password for admin')
    args = parser.parse_args()

    username = args.username or os.getenv('ADMIN_USERNAME', 'admin')
    password = args.password or os.getenv('ADMIN_PASSWORD', 'admin')

    app = create_app()
    with app.app_context():
        db.create_all()
        user = User.query.filter_by(username=username).first()
        if user:
            print(f"User '{username}' already exists. Updating password.")
            user.set_password(password)
            db.session.commit()
            print('Password updated successfully.')
            return

        user = User(username=username)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        print(f"User '{username}' created successfully.")


if __name__ == '__main__':
    main()
