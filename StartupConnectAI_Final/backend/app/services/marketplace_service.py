from sqlalchemy.orm import Session

from app.models.business_profile import BusinessProfile
from app.models.marketplace_listing import MarketplaceListing

from app.schemas.marketplace import (
    MarketplaceListingCreate,
    MarketplaceListingUpdate,
)


def create_listing(
    db: Session,
    owner_id: str,
    listing_data: MarketplaceListingCreate,
) -> MarketplaceListing:

    business_profile = (
        db.query(BusinessProfile)
        .filter(
            BusinessProfile.owner_id == owner_id,
            BusinessProfile.is_active.is_(True),
        )
        .first()
    )

    if not business_profile:
        raise ValueError(
            "Create an active business profile before publishing listings."
        )

    listing_dict = listing_data.model_dump(mode="json")

    new_listing = MarketplaceListing(
        business_profile_id=business_profile.id,
        **listing_dict,
    )

    try:
        db.add(new_listing)
        db.commit()
        db.refresh(new_listing)
        return new_listing
    except Exception:
        db.rollback()
        raise


def get_my_listings(
    db: Session,
    owner_id: str,
) -> list[MarketplaceListing]:

    return (
        db.query(MarketplaceListing)
        .join(BusinessProfile)
        .filter(BusinessProfile.owner_id == owner_id)
        .order_by(MarketplaceListing.created_at.desc())
        .all()
    )


def get_listing_by_id(
    db: Session,
    listing_id: str,
    owner_id: str,
) -> MarketplaceListing | None:

    return (
        db.query(MarketplaceListing)
        .join(BusinessProfile)
        .filter(
            MarketplaceListing.id == listing_id,
            BusinessProfile.owner_id == owner_id,
        )
        .first()
    )


def update_listing(
    db: Session,
    listing: MarketplaceListing,
    listing_data: MarketplaceListingUpdate,
) -> MarketplaceListing:

    update_data = listing_data.model_dump(
        exclude_unset=True,
        mode="json",
    )

    for field, value in update_data.items():
        setattr(listing, field, value)

    try:
        db.commit()
        db.refresh(listing)
        return listing
    except Exception:
        db.rollback()
        raise


def delete_listing(
    db: Session,
    listing: MarketplaceListing,
) -> None:

    try:
        db.delete(listing)
        db.commit()
    except Exception:
        db.rollback()
        raise