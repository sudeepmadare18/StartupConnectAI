from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.dependencies import require_roles

from app.models.business_profile import BusinessProfile
from app.models.marketplace_listing import MarketplaceListing
from app.models.user import User, UserRole

from app.schemas.marketplace import (
    MarketplaceListingCreate,
    MarketplaceListingUpdate,
    MarketplaceListingResponse,
)

from app.services.marketplace_service import (
    create_listing,
    get_my_listings,
    get_listing_by_id,
    update_listing,
    delete_listing,
)


router = APIRouter(
    prefix="/marketplace",
    tags=["Market Connect"],
)


MARKETPLACE_ROLES = (
    UserRole.STARTUP,
    UserRole.BUSINESS_ORGANIZATION,
)


# ---------------------------------------------------------
# PUBLIC MARKETPLACE BROWSING
# ---------------------------------------------------------

@router.get(
    "/listings",
    response_model=list[MarketplaceListingResponse],
)
def browse_marketplace(
    search: str | None = Query(
        default=None,
        max_length=150,
    ),
    category: str | None = Query(
        default=None,
        max_length=150,
    ),
    listing_type: str | None = Query(
        default=None,
        pattern="^(product|service)$",
    ),
    db: Session = Depends(get_db),
):
    """
    Browse active marketplace listings.

    Only listings belonging to active business profiles
    are publicly visible.

    Search covers listing and public provider information.
    """

    query = (
        db.query(MarketplaceListing)
        .join(
            BusinessProfile,
            MarketplaceListing.business_profile_id
            == BusinessProfile.id,
        )
        .options(
            selectinload(MarketplaceListing.business_profile)
        )
        .filter(
            MarketplaceListing.is_active.is_(True),
            BusinessProfile.is_active.is_(True),
        )
    )

    if search and search.strip():
        search_term = f"%{search.strip()}%"

        query = query.filter(
            MarketplaceListing.name.ilike(search_term)
            | MarketplaceListing.description.ilike(search_term)
            | MarketplaceListing.category.ilike(search_term)
            | BusinessProfile.business_name.ilike(search_term)
            | BusinessProfile.business_type.ilike(search_term)
            | BusinessProfile.industry.ilike(search_term)
            | BusinessProfile.location.ilike(search_term)
        )

    if category and category.strip():
        query = query.filter(
            MarketplaceListing.category.ilike(
                category.strip()
            )
        )

    if listing_type:
        query = query.filter(
            MarketplaceListing.listing_type == listing_type
        )

    return (
        query
        .order_by(MarketplaceListing.created_at.desc())
        .all()
    )


# ---------------------------------------------------------
# CREATE LISTING
# ---------------------------------------------------------

@router.post(
    "/listings",
    response_model=MarketplaceListingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_marketplace_listing(
    listing_data: MarketplaceListingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*MARKETPLACE_ROLES)
    ),
):
    try:
        listing = create_listing(
            db=db,
            owner_id=current_user.id,
            listing_data=listing_data,
        )

        return listing

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


# ---------------------------------------------------------
# VIEW MY LISTINGS
# ---------------------------------------------------------

@router.get(
    "/listings/me",
    response_model=list[MarketplaceListingResponse],
)
def get_my_marketplace_listings(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*MARKETPLACE_ROLES)
    ),
):
    return get_my_listings(
        db=db,
        owner_id=current_user.id,
    )


# ---------------------------------------------------------
# UPDATE MY LISTING
# ---------------------------------------------------------

@router.put(
    "/listings/{listing_id}",
    response_model=MarketplaceListingResponse,
)
def update_marketplace_listing(
    listing_id: str,
    listing_data: MarketplaceListingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*MARKETPLACE_ROLES)
    ),
):
    listing = get_listing_by_id(
        db=db,
        listing_id=listing_id,
        owner_id=current_user.id,
    )

    if listing is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Marketplace listing not found.",
        )

    return update_listing(
        db=db,
        listing=listing,
        listing_data=listing_data,
    )


# ---------------------------------------------------------
# DELETE MY LISTING
# ---------------------------------------------------------

@router.delete(
    "/listings/{listing_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_marketplace_listing(
    listing_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*MARKETPLACE_ROLES)
    ),
):
    listing = get_listing_by_id(
        db=db,
        listing_id=listing_id,
        owner_id=current_user.id,
    )

    if listing is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Marketplace listing not found.",
        )

    delete_listing(
        db=db,
        listing=listing,
    )

    return None