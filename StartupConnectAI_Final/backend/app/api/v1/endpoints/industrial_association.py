
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles

from app.models.user import User, UserRole
from app.schemas.industrial_association import (
    IndustrialAssociationCreate,
    IndustrialAssociationUpdate,
    IndustrialAssociationResponse,
)
from app.services.industrial_association_service import (
    create_association,
    get_association_by_owner,
    get_association_by_id,
    get_all_active_associations,
    update_association,
    verify_association,
)


router = APIRouter(
    prefix="/industrial-associations",
    tags=["Industrial Associations"],
)


association_roles = [
    UserRole.INDUSTRIAL_ASSOCIATION,
]


@router.post(
    "/",
    response_model=IndustrialAssociationResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_association(
    association_data: IndustrialAssociationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.INDUSTRIAL_ASSOCIATION)
    ),
):
    try:
        return create_association(
            db=db,
            owner_id=current_user.id,
            association_data=association_data,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "/me",
    response_model=IndustrialAssociationResponse,
)
def get_my_association(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.INDUSTRIAL_ASSOCIATION)
    ),
):
    association = get_association_by_owner(
        db=db,
        owner_id=current_user.id,
    )

    if not association:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Association profile not found.",
        )

    return association


@router.put(
    "/me",
    response_model=IndustrialAssociationResponse,
)
def update_my_association(
    association_data: IndustrialAssociationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.INDUSTRIAL_ASSOCIATION)
    ),
):
    association = get_association_by_owner(
        db=db,
        owner_id=current_user.id,
    )

    if not association:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Association profile not found.",
        )

    return update_association(
        db=db,
        association=association,
        association_data=association_data,
    )


@router.get(
    "/",
    response_model=list[IndustrialAssociationResponse],
)
def list_associations(
    db: Session = Depends(get_db),
):
    return get_all_active_associations(db=db)


@router.patch(
    "/{association_id}/verify",
    response_model=IndustrialAssociationResponse,
)
def admin_verify_association(
    association_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    ),
):
    association = get_association_by_id(
        db=db,
        association_id=association_id,
    )

    if not association:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Association not found.",
        )

    return verify_association(
        db=db,
        association=association,
    )
