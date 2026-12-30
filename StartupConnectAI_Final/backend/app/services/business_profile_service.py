
from sqlalchemy.orm import Session

from app.models.business_profile import BusinessProfile
from app.models.user import User, UserRole
from app.schemas.business_profile import (
    BusinessProfileCreate,
    BusinessProfileUpdate,
)


def create_business_profile(
    db: Session,
    owner_id: str,
    profile_data: BusinessProfileCreate,
) -> BusinessProfile:

    existing_profile = (
        db.query(BusinessProfile)
        .filter(BusinessProfile.owner_id == owner_id)
        .first()
    )

    if existing_profile:
        raise ValueError("You already have a business profile.")

    profile_dict = profile_data.model_dump(mode="json")

    new_profile = BusinessProfile(
        owner_id=owner_id,
        **profile_dict,
    )

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return new_profile


def get_business_profile_by_owner(
    db: Session,
    owner_id: str,
) -> BusinessProfile | None:

    return (
        db.query(BusinessProfile)
        .filter(BusinessProfile.owner_id == owner_id)
        .first()
    )


def get_business_profile_by_id(
    db: Session,
    profile_id: str,
) -> BusinessProfile | None:

    return (
        db.query(BusinessProfile)
        .filter(BusinessProfile.id == profile_id)
        .first()
    )


def update_business_profile(
    db: Session,
    profile: BusinessProfile,
    profile_data: BusinessProfileUpdate,
) -> BusinessProfile:

    update_data = profile_data.model_dump(
        exclude_unset=True,
        mode="json",
    )

    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)

    return profile


# --------------------------------------------------
# COMPANY DISCOVERY
# --------------------------------------------------

def search_business_profiles(
    db: Session,
    search: str | None = None,
    industry: str | None = None,
    business_type: str | None = None,
    location: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[BusinessProfile]:

    # Association discovery is specifically for potential Member Companies.
    # Startups and general Business Organizations are not association-member candidates.
    query = (
        db.query(BusinessProfile)
        .join(User, BusinessProfile.owner_id == User.id)
        .filter(
            BusinessProfile.is_active.is_(True),
            User.role == UserRole.MEMBER_COMPANY,
        )
    )

    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            BusinessProfile.business_name.ilike(search_term)
        )

    if industry:
        query = query.filter(
            BusinessProfile.industry.ilike(
                f"%{industry.strip()}%"
            )
        )

    if business_type:
        query = query.filter(
            BusinessProfile.business_type.ilike(
                f"%{business_type.strip()}%"
            )
        )

    if location:
        query = query.filter(
            BusinessProfile.location.ilike(
                f"%{location.strip()}%"
            )
        )

    return (
        query
        .order_by(BusinessProfile.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
