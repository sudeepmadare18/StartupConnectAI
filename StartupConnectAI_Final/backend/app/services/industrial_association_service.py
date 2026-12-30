
from sqlalchemy.orm import Session

from app.models.industrial_association import IndustrialAssociation
from app.schemas.industrial_association import (
    IndustrialAssociationCreate,
    IndustrialAssociationUpdate,
)


def create_association(
    db: Session,
    owner_id: str,
    association_data: IndustrialAssociationCreate,
):
    existing_owner = (
        db.query(IndustrialAssociation)
        .filter(IndustrialAssociation.owner_id == owner_id)
        .first()
    )

    if existing_owner:
        raise ValueError("You already have an association profile.")

    existing_registration = (
        db.query(IndustrialAssociation)
        .filter(
            IndustrialAssociation.registration_number
            == association_data.registration_number
        )
        .first()
    )

    if existing_registration:
        raise ValueError("Registration number already exists.")

    association = IndustrialAssociation(
        owner_id=owner_id,
        **association_data.model_dump(),
    )

    db.add(association)
    db.commit()
    db.refresh(association)

    return association


def get_association_by_owner(
    db: Session,
    owner_id: str,
):
    return (
        db.query(IndustrialAssociation)
        .filter(IndustrialAssociation.owner_id == owner_id)
        .first()
    )


def get_association_by_id(
    db: Session,
    association_id: int,
):
    return (
        db.query(IndustrialAssociation)
        .filter(IndustrialAssociation.id == association_id)
        .first()
    )


def update_association(
    db: Session,
    association: IndustrialAssociation,
    association_data: IndustrialAssociationUpdate,
):
    update_data = association_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(association, field, value)

    db.commit()
    db.refresh(association)

    return association


def get_all_active_associations(
    db: Session,
):
    return (
        db.query(IndustrialAssociation)
        .filter(
            IndustrialAssociation.is_active.is_(True),
            IndustrialAssociation.is_verified.is_(True),
        )
        .order_by(IndustrialAssociation.created_at.desc())
        .all()
    )


def verify_association(
    db: Session,
    association: IndustrialAssociation,
):
    association.is_verified = True

    db.commit()
    db.refresh(association)

    return association
