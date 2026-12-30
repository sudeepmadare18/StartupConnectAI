
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles

from app.models.user import User, UserRole
from app.models.industrial_association import IndustrialAssociation

from app.schemas.industrial_challenge import (
    IndustrialChallengeCreate,
    IndustrialChallengeUpdate,
    IndustrialChallengeResponse,
)

from app.services.industrial_challenge_service import (
    create_challenge,
    get_association_challenges,
    get_challenge_by_id,
    get_published_challenges,
    update_challenge,
    publish_challenge,
    close_challenge,
)


router = APIRouter(
    prefix="/industrial-challenges",
    tags=["Industrial Challenges"],
)


association_role = require_roles(
    UserRole.INDUSTRIAL_ASSOCIATION
)

business_role = require_roles(
    UserRole.STARTUP,
    UserRole.MEMBER_COMPANY,
)


def require_verified_association(db: Session, current_user: User):
    association = (
        db.query(IndustrialAssociation)
        .filter(IndustrialAssociation.owner_id == current_user.id)
        .first()
    )
    if not association or not association.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active association profile not found.",
        )
    if not association.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your association must be verified before publishing industry challenges.",
        )
    return association


def verify_challenge_owner(
    db: Session,
    challenge_id: int,
    current_user: User,
):
    challenge = get_challenge_by_id(
        db=db,
        challenge_id=challenge_id,
    )

    if not challenge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Industrial challenge not found.",
        )

    association_challenges = get_association_challenges(
        db=db,
        owner_id=current_user.id,
    )

    if not any(item.id == challenge.id for item in association_challenges):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to manage this challenge.",
        )

    return challenge


# ---------------------------------------------------------
# PUBLIC DISCOVERY - AUTHENTICATED BUSINESS USERS
# ---------------------------------------------------------

@router.get(
    "/discover",
    response_model=list[IndustrialChallengeResponse],
)
def discover_challenges(
    search: str = Query(None),
    category: str = Query(None),
    industry_sector: str = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(business_role),
):
    return get_published_challenges(
        db=db,
        search=search,
        category=category,
        industry_sector=industry_sector,
        skip=skip,
        limit=limit,
    )


# ---------------------------------------------------------
# ASSOCIATION MANAGEMENT
# ---------------------------------------------------------

@router.post(
    "/",
    response_model=IndustrialChallengeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_industrial_challenge(
    challenge_data: IndustrialChallengeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    try:
        return create_challenge(
            db=db,
            owner_id=current_user.id,
            challenge_data=challenge_data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "/my-challenges",
    response_model=list[IndustrialChallengeResponse],
)
def list_my_challenges(
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    try:
        return get_association_challenges(
            db=db,
            owner_id=current_user.id,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


@router.put(
    "/{challenge_id}",
    response_model=IndustrialChallengeResponse,
)
def edit_industrial_challenge(
    challenge_id: int,
    challenge_data: IndustrialChallengeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    challenge = verify_challenge_owner(
        db=db,
        challenge_id=challenge_id,
        current_user=current_user,
    )

    try:
        return update_challenge(
            db=db,
            challenge=challenge,
            challenge_data=challenge_data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.patch(
    "/{challenge_id}/publish",
    response_model=IndustrialChallengeResponse,
)
def publish_industrial_challenge(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    require_verified_association(db, current_user)
    challenge = verify_challenge_owner(
        db=db,
        challenge_id=challenge_id,
        current_user=current_user,
    )

    try:
        return publish_challenge(
            db=db,
            challenge=challenge,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.patch(
    "/{challenge_id}/close",
    response_model=IndustrialChallengeResponse,
)
def close_industrial_challenge(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    challenge = verify_challenge_owner(
        db=db,
        challenge_id=challenge_id,
        current_user=current_user,
    )

    try:
        return close_challenge(
            db=db,
            challenge=challenge,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
