
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import UserRegister, UserProfileUpdate
from app.core.security import hash_password, verify_password


def register_user(db: Session, user_data: UserRegister) -> User:
    existing_user = (
        db.query(User)
        .filter(User.email == str(user_data.email).lower())
        .first()
    )

    if existing_user:
        raise ValueError("An account with this email already exists.")

    hashed_password = hash_password(user_data.password)

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=str(user_data.email).lower(),
        password_hash=hashed_password,
        role=user_data.role,
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except Exception:
        db.rollback()
        raise

    return new_user


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> User | None:

    user = (
        db.query(User)
        .filter(User.email == email.lower())
        .first()
    )

    if not user:
        return None

    if not verify_password(password, user.password_hash):
        return None

    if not user.is_active:
        return None

    return user


def update_user_profile(
    db: Session,
    current_user: User,
    profile_data: UserProfileUpdate,
) -> User:

    update_data = profile_data.model_dump(exclude_unset=True)

    if not update_data:
        raise ValueError("Please provide at least one field to update.")

    if "full_name" in update_data:
        if update_data["full_name"] is None:
            raise ValueError("Full name cannot be empty.")

        current_user.full_name = update_data["full_name"].strip()

    if "email" in update_data:
        if update_data["email"] is None:
            raise ValueError("Email cannot be empty.")

        new_email = str(update_data["email"]).lower()

        existing_user = (
            db.query(User)
            .filter(
                User.email == new_email,
                User.id != current_user.id,
            )
            .first()
        )

        if existing_user:
            raise ValueError(
                "This email address is already registered."
            )

        current_user.email = new_email

    try:
        db.commit()
        db.refresh(current_user)
    except Exception:
        db.rollback()
        raise

    return current_user
