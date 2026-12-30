
from datetime import datetime, timezone

from sqlalchemy.orm import Session, joinedload

from app.models.challenge_submission import ChallengeSubmission
from app.models.industrial_challenge import IndustrialChallenge
from app.models.business_profile import BusinessProfile
from app.models.industrial_association import IndustrialAssociation
from app.schemas.challenge_submission import ChallengeSubmissionCreate


def create_submission(
    db: Session,
    owner_id: str,
    submission_data: ChallengeSubmissionCreate,
):
    challenge = (
        db.query(IndustrialChallenge)
        .filter(
            IndustrialChallenge.id == submission_data.challenge_id,
            IndustrialChallenge.is_published.is_(True),
            IndustrialChallenge.status == "published",
        )
        .first()
    )

    if not challenge:
        raise ValueError("Published challenge not found.")

    if challenge.deadline:
        deadline = challenge.deadline

        if deadline.tzinfo is None:
            deadline = deadline.replace(tzinfo=timezone.utc)

        if deadline <= datetime.now(timezone.utc):
            raise ValueError("Submission deadline has passed.")

    business_profile = (
        db.query(BusinessProfile)
        .filter(
            BusinessProfile.owner_id == owner_id,
            BusinessProfile.is_active.is_(True),
        )
        .first()
    )

    if not business_profile:
        raise ValueError("Active business profile not found.")

    existing_submission = (
        db.query(ChallengeSubmission)
        .filter(
            ChallengeSubmission.challenge_id == challenge.id,
            ChallengeSubmission.business_profile_id == business_profile.id,
        )
        .first()
    )

    if existing_submission:
        raise ValueError(
            "Your company has already submitted a solution to this challenge."
        )

    submission = ChallengeSubmission(
        challenge_id=challenge.id,
        business_profile_id=business_profile.id,
        proposal_title=submission_data.proposal_title,
        solution_description=submission_data.solution_description,
        proposed_timeline=submission_data.proposed_timeline,
        proposed_budget=submission_data.proposed_budget,
        additional_notes=submission_data.additional_notes,
        status="submitted",
    )

    try:
        db.add(submission)
        db.commit()
        db.refresh(submission)
        return submission
    except Exception:
        db.rollback()
        raise


def get_company_submissions(
    db: Session,
    owner_id: str,
):
    return (
        db.query(ChallengeSubmission)
        .join(
            BusinessProfile,
            ChallengeSubmission.business_profile_id == BusinessProfile.id,
        )
        .options(joinedload(ChallengeSubmission.challenge))
        .filter(BusinessProfile.owner_id == owner_id)
        .order_by(ChallengeSubmission.created_at.desc())
        .all()
    )


def get_association_submissions(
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
        db.query(ChallengeSubmission)
        .join(
            IndustrialChallenge,
            ChallengeSubmission.challenge_id == IndustrialChallenge.id,
        )
        .options(
            joinedload(ChallengeSubmission.challenge),
            joinedload(ChallengeSubmission.business_profile),
        )
        .filter(
            IndustrialChallenge.association_id == association.id
        )
        .order_by(ChallengeSubmission.created_at.desc())
        .all()
    )


def review_submission(
    db: Session,
    submission: ChallengeSubmission,
    status: str,
    association_feedback: str = None,
):
    allowed_statuses = [
        "under_review",
        "accepted",
        "rejected",
    ]

    if status not in allowed_statuses:
        raise ValueError("Invalid submission review status.")

    if submission.status in ["accepted", "rejected"]:
        raise ValueError("This submission has already been finalized.")

    submission.status = status
    submission.association_feedback = association_feedback
    submission.reviewed_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(submission)
        return submission
    except Exception:
        db.rollback()
        raise
