
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles

from app.models.user import User, UserRole

from app.models.challenge_submission import ChallengeSubmission
from app.models.industrial_challenge import IndustrialChallenge
from app.models.industrial_association import IndustrialAssociation

from app.schemas.challenge_submission import (
    ChallengeSubmissionCreate,
    ChallengeSubmissionReview,
    ChallengeSubmissionResponse,
)

from app.services.challenge_submission_service import (
    create_submission,
    get_company_submissions,
    get_association_submissions,
    review_submission,
)


router = APIRouter(
    prefix="/challenge-submissions",
    tags=["Challenge Submissions"],
)


association_role = require_roles(
    UserRole.INDUSTRIAL_ASSOCIATION
)

business_role = require_roles(
    UserRole.STARTUP,
    UserRole.MEMBER_COMPANY,
)


# ---------------------------------------------------------
# COMPANY-SIDE ENDPOINTS
# ---------------------------------------------------------

@router.post(
    "/",
    response_model=ChallengeSubmissionResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_challenge_solution(
    submission_data: ChallengeSubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(business_role),
):
    try:
        return create_submission(
            db=db,
            owner_id=current_user.id,
            submission_data=submission_data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "/my-submissions",
    response_model=list[ChallengeSubmissionResponse],
)
def list_my_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(business_role),
):
    return get_company_submissions(
        db=db,
        owner_id=current_user.id,
    )


# ---------------------------------------------------------
# ASSOCIATION-SIDE ENDPOINTS
# ---------------------------------------------------------

@router.get(
    "/association",
    response_model=list[ChallengeSubmissionResponse],
)
def list_association_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    try:
        return get_association_submissions(
            db=db,
            owner_id=current_user.id,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


@router.patch(
    "/{submission_id}/review",
    response_model=ChallengeSubmissionResponse,
)
def review_challenge_submission(
    submission_id: int,
    review_data: ChallengeSubmissionReview,
    db: Session = Depends(get_db),
    current_user: User = Depends(association_role),
):
    association = (
        db.query(IndustrialAssociation)
        .filter(
            IndustrialAssociation.owner_id == current_user.id
        )
        .first()
    )

    if not association:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Industrial association profile not found.",
        )

    submission = (
        db.query(ChallengeSubmission)
        .join(
            IndustrialChallenge,
            ChallengeSubmission.challenge_id == IndustrialChallenge.id,
        )
        .filter(
            ChallengeSubmission.id == submission_id,
            IndustrialChallenge.association_id == association.id,
        )
        .first()
    )

    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Challenge submission not found.",
        )

    try:
        return review_submission(
            db=db,
            submission=submission,
            status=review_data.status,
            association_feedback=review_data.association_feedback,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
