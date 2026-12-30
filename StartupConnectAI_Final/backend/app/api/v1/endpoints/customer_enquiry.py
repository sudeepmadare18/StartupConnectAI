
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.schemas.enquiry_message import EnquiryMessageCreate, EnquiryMessageResponse
from app.services.enquiry_message_service import get_enquiry_messages, send_enquiry_message
from app.schemas.customer_enquiry import (
    CustomerEnquiryCreate,
    CustomerEnquiryResponse,
    CustomerEnquiryStatusUpdate,
)

from app.services.customer_enquiry_service import (
    create_enquiry,
    get_customer_enquiries,
    get_business_enquiries,
    update_enquiry_status,
)


router = APIRouter(
    prefix="/customer-enquiries",
    tags=["Customer Enquiries"],
)


@router.post(
    "/",
    response_model=CustomerEnquiryResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_enquiry(
    enquiry_data: CustomerEnquiryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer", "business_organization")),
):
    try:
        return create_enquiry(
            db=db,
            customer_id=current_user.id,
            enquiry_data=enquiry_data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/my",
    response_model=list[CustomerEnquiryResponse],
)
def my_enquiries(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("customer", "business_organization")),
):
    return get_customer_enquiries(
        db=db,
        customer_id=current_user.id,
    )


@router.get(
    "/received",
    response_model=list[CustomerEnquiryResponse],
)
def received_enquiries(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "startup",
            "business_organization",
        )
    ),
):
    return get_business_enquiries(
        db=db,
        owner_id=current_user.id,
    )


@router.put(
    "/{enquiry_id}/status",
    response_model=CustomerEnquiryResponse,
)
def change_enquiry_status(
    enquiry_id: str,
    status_data: CustomerEnquiryStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "startup",
            "business_organization",
        )
    ),
):
    try:
        return update_enquiry_status(
            db=db,
            enquiry_id=enquiry_id,
            owner_id=current_user.id,
            new_status=status_data.status,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )


@router.get(
    "/{enquiry_id}/messages",
    response_model=list[EnquiryMessageResponse],
)
def list_enquiry_messages(
    enquiry_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer", "startup", "business_organization")
    ),
):
    try:
        return get_enquiry_messages(db, enquiry_id, current_user.id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post(
    "/{enquiry_id}/messages",
    response_model=EnquiryMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_enquiry_message(
    enquiry_id: str,
    message_data: EnquiryMessageCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer", "startup", "business_organization")
    ),
):
    try:
        return send_enquiry_message(db, enquiry_id, current_user.id, message_data.message)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
