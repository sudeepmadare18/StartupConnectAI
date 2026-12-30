
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles

from app.models.user import User, UserRole

from app.schemas.member_company import (
    MemberCompanyCreate,
    MemberCompanyUpdate,
    MemberCompanyResponse,
    CompanyMembershipResponse,
)

from app.services.industrial_association_service import (
    get_association_by_owner,
)

from app.services.member_company_service import (
    create_member_company,
    get_association_members,
    get_member_by_id,
    update_member_status,
    get_business_membership_requests,
    respond_to_membership_request,
    request_association_membership,
)


router = APIRouter(
    prefix="/member-companies",
    tags=["Member Company Management"],
)


association_role = require_roles(
    UserRole.INDUSTRIAL_ASSOCIATION
)

business_role = require_roles(
    UserRole.MEMBER_COMPANY,
)


def get_current_association(
    db: Session,
    current_user: User,
):
    association = get_association_by_owner(
        db=db,
        owner_id=current_user.id,
    )

    if not association or not association.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active industrial association profile not found.",
        )

    if not association.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Association membership management is available after verification.",
        )

    return association


# ---------------------------------------------------------
# COMPANY-SIDE ENDPOINTS
# ---------------------------------------------------------

@router.post(
    "/request/{association_id}",
    response_model=MemberCompanyResponse,
    status_code=status.HTTP_201_CREATED,
)
def request_membership(
    association_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(business_role),
):
    try:
        return request_association_membership(
            db=db,
            owner_id=current_user.id,
            association_id=association_id,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "/my-requests",
    response_model=list[MemberCompanyResponse],
)
def list_my_membership_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(business_role),
):
    return get_business_membership_requests(
        db=db,
        owner_id=current_user.id,
    )


@router.patch(
    "/my-requests/{member_id}/response",
    response_model=MemberCompanyResponse,
)
def respond_to_my_membership_request(
    member_id: int,
    response_data: CompanyMembershipResponse,
    db: Session = Depends(get_db),
    current_user: User = Depends(business_role),
):
    try:
        return respond_to_membership_request(
            db=db,
            member_id=member_id,
            owner_id=current_user.id,
            company_response=response_data.company_response,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


# ---------------------------------------------------------
# ASSOCIATION-SIDE ENDPOINTS
# ---------------------------------------------------------

@router.post(
    "/",
    response_model=MemberCompanyResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_member_company(
    member_data: MemberCompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    association = get_current_association(db, current_user)

    try:
        return create_member_company(
            db=db,
            association_id=association.id,
            business_profile_id=member_data.business_profile_id,
            notes=member_data.notes,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "/",
    response_model=list[MemberCompanyResponse],
)
def list_member_companies(
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    association = get_current_association(db, current_user)

    return get_association_members(
        db=db,
        association_id=association.id,
    )


@router.get(
    "/{member_id}",
    response_model=MemberCompanyResponse,
)
def get_member_company(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    association = get_current_association(db, current_user)

    member = get_member_by_id(
        db=db,
        member_id=member_id,
        association_id=association.id,
    )

    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member company not found.",
        )

    return member


@router.patch(
    "/{member_id}",
    response_model=MemberCompanyResponse,
)
def update_member_company(
    member_id: int,
    member_data: MemberCompanyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    association = get_current_association(db, current_user)

    member = get_member_by_id(
        db=db,
        member_id=member_id,
        association_id=association.id,
    )

    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member company not found.",
        )

    try:
        return update_member_status(
            db=db,
            member=member,
            membership_status=member_data.membership_status,
            notes=member_data.notes,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
