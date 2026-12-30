
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.industrial_challenge import IndustrialChallenge
from app.models.industrial_association import IndustrialAssociation
from app.schemas.industrial_challenge import (
    IndustrialChallengeCreate,
    IndustrialChallengeUpdate,
)


def create_challenge(
    db: Session,
    owner_id: str,
    challenge_data: IndustrialChallengeCreate,
):
    association = (
        db.query(IndustrialAssociation)
        .filter(
            IndustrialAssociation.owner_id == owner_id,
            IndustrialAssociation.is_active.is_(True),
        )
        .first()
    )

    if not association:
        raise ValueError("Active industrial association profile not found.")

    challenge = IndustrialChallenge(
        association_id=association.id,
        **challenge_data.model_dump(),
        status="draft",
        is_published=False,
    )

    try:
        db.add(challenge)
        db.commit()
        db.refresh(challenge)
        return challenge
    except Exception:
        db.rollback()
        raise


def get_challenge_by_id(
    db: Session,
    challenge_id: int,
):
    return (
        db.query(IndustrialChallenge)
        .filter(IndustrialChallenge.id == challenge_id)
        .first()
    )


def get_association_challenges(
    db: Session,
    owner_id: str,
):
    association = (
        db.query(IndustrialAssociation)
        .filter(IndustrialAssociation.owner_id == owner_id)
        .first()
    )

    if not association:
        raise ValueError("Industrial association profile not found.")

    return (
        db.query(IndustrialChallenge)
        .filter(IndustrialChallenge.association_id == association.id)
        .order_by(IndustrialChallenge.created_at.desc())
        .all()
    )


def get_published_challenges(
    db: Session,
    search: str = None,
    category: str = None,
    industry_sector: str = None,
    skip: int = 0,
    limit: int = 20,
):
    query = (
        db.query(IndustrialChallenge)
        .filter(
            IndustrialChallenge.is_published.is_(True),
            IndustrialChallenge.status == "published",
        )
    )

    if search:
        query = query.filter(
            IndustrialChallenge.title.ilike(f"%{search}%")
            | IndustrialChallenge.description.ilike(f"%{search}%")
            | IndustrialChallenge.problem_statement.ilike(f"%{search}%")
        )

    if category:
        query = query.filter(
            IndustrialChallenge.category.ilike(f"%{category}%")
        )

    if industry_sector:
        query = query.filter(
            IndustrialChallenge.industry_sector.ilike(
                f"%{industry_sector}%"
            )
        )

    return (
        query.order_by(IndustrialChallenge.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def update_challenge(
    db: Session,
    challenge: IndustrialChallenge,
    challenge_data: IndustrialChallengeUpdate,
):
    update_data = challenge_data.model_dump(exclude_unset=True)

    if challenge.status in ["closed", "completed"]:
        raise ValueError("Closed or completed challenges cannot be edited.")

    for field, value in update_data.items():
        setattr(challenge, field, value)

    try:
        db.commit()
        db.refresh(challenge)
        return challenge
    except Exception:
        db.rollback()
        raise


def publish_challenge(
    db: Session,
    challenge: IndustrialChallenge,
):
    if challenge.status != "draft":
        raise ValueError("Only draft challenges can be published.")

    if challenge.deadline:
        deadline = challenge.deadline

        if deadline.tzinfo is None:
            deadline = deadline.replace(tzinfo=timezone.utc)

        if deadline <= datetime.now(timezone.utc):
            raise ValueError("Challenge deadline must be in the future.")

    challenge.status = "published"
    challenge.is_published = True

    try:
        db.commit()
        db.refresh(challenge)
        return challenge
    except Exception:
        db.rollback()
        raise


def close_challenge(
    db: Session,
    challenge: IndustrialChallenge,
):
    if challenge.status != "published":
        raise ValueError("Only published challenges can be closed.")

    challenge.status = "closed"
    challenge.is_published = False

    try:
        db.commit()
        db.refresh(challenge)
        return challenge
    except Exception:
        db.rollback()
        raise
