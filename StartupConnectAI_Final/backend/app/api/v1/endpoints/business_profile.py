
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.user import User, UserRole
from app.schemas.business_profile import (
    BusinessProfileCreate,
    BusinessProfileUpdate,
    BusinessProfileResponse,
)
from app.services.business_profile_service import (
    create_business_profile,
    get_business_profile_by_owner,
    update_business_profile,
    search_business_profiles,
)


router = APIRouter(
    prefix="/business-profile",
    tags=["Business Profile"],
)


BUSINESS_PROFILE_ROLES = (
    UserRole.STARTUP,
    UserRole.BUSINESS_ORGANIZATION,
    UserRole.MEMBER_COMPANY,
)


@router.post(
    "/",
    response_model=BusinessProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_profile(
    profile_data: BusinessProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*BUSINESS_PROFILE_ROLES)
    ),
):
    try:
        return create_business_profile(
            db=db,
            owner_id=current_user.id,
            profile_data=profile_data,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )


@router.get(
    "/me",
    response_model=BusinessProfileResponse,
)
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*BUSINESS_PROFILE_ROLES)
    ),
):
    profile = get_business_profile_by_owner(
        db=db,
        owner_id=current_user.id,
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Business profile not found.",
        )

    return profile


@router.put(
    "/me",
    response_model=BusinessProfileResponse,
)
def update_my_profile(
    profile_data: BusinessProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*BUSINESS_PROFILE_ROLES)
    ),
):
    profile = get_business_profile_by_owner(
        db=db,
        owner_id=current_user.id,
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Business profile not found.",
        )

    return update_business_profile(
        db=db,
        profile=profile,
        profile_data=profile_data,
    )


# --------------------------------------------------
# COMPANY DISCOVERY
# --------------------------------------------------

@router.get(
    "/discover",
    response_model=list[BusinessProfileResponse],
    summary="Discover registered companies",
)
def discover_business_profiles(
    search: str | None = Query(default=None, max_length=200),
    industry: str | None = Query(default=None, max_length=150),
    business_type: str | None = Query(default=None, max_length=100),
    location: str | None = Query(default=None, max_length=200),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.INDUSTRIAL_ASSOCIATION)
    ),
):
    return search_business_profiles(
        db=db,
        search=search,
        industry=industry,
        business_type=business_type,
        location=location,
        skip=skip,
        limit=limit,
    )
