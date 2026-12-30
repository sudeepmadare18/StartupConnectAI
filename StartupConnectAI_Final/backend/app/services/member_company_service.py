
from datetime import datetime, timezone

from sqlalchemy.orm import Session, joinedload

from app.models.member_company import MemberCompany
from app.models.industrial_association import IndustrialAssociation
from app.models.business_profile import BusinessProfile
from app.models.user import UserRole


def create_member_company(
    db: Session,
    association_id: int,
    business_profile_id: str,
    notes: str | None = None,
) -> MemberCompany:

    association = (
        db.query(IndustrialAssociation)
        .filter(
            IndustrialAssociation.id == association_id,
            IndustrialAssociation.is_active.is_(True),
        )
        .first()
    )

    if not association:
        raise ValueError("Industrial association not found or inactive.")

    business = (
        db.query(BusinessProfile)
        .filter(
            BusinessProfile.id == business_profile_id,
            BusinessProfile.is_active.is_(True),
        )
        .first()
    )

    if not business:
        raise ValueError("Active business profile not found.")

    if business.owner.role != UserRole.MEMBER_COMPANY:
        raise ValueError("Only a registered Member Company can be added to an association.")

    existing_member = (
        db.query(MemberCompany)
        .filter(
            MemberCompany.association_id == association_id,
            MemberCompany.business_profile_id == business_profile_id,
        )
        .first()
    )

    if existing_member:
        raise ValueError(
            "This company is already associated with this association."
        )

    member = MemberCompany(
        association_id=association_id,
        business_profile_id=business_profile_id,
        request_origin="association_invitation",
        membership_status="pending",
        company_response="pending",
        responded_at=None,
        notes=notes,
    )

    try:
        db.add(member)
        db.commit()
        db.refresh(member)
    except Exception:
        db.rollback()
        raise

    return (
        db.query(MemberCompany)
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(MemberCompany.id == member.id)
        .first()
    )


def request_association_membership(
    db: Session,
    owner_id: str,
    association_id: int,
    notes: str | None = None,
) -> MemberCompany:
    association = (
        db.query(IndustrialAssociation)
        .filter(
            IndustrialAssociation.id == association_id,
            IndustrialAssociation.is_active.is_(True),
            IndustrialAssociation.is_verified.is_(True),
        )
        .first()
    )
    if not association:
        raise ValueError("Verified industrial association not found.")

    business = (
        db.query(BusinessProfile)
        .filter(
            BusinessProfile.owner_id == owner_id,
            BusinessProfile.is_active.is_(True),
        )
        .first()
    )
    if not business:
        raise ValueError("Create an active company profile before requesting membership.")
    if business.owner.role != UserRole.MEMBER_COMPANY:
        raise ValueError("Only a Member Company can request association membership.")

    existing = (
        db.query(MemberCompany)
        .filter(
            MemberCompany.association_id == association_id,
            MemberCompany.business_profile_id == business.id,
        )
        .first()
    )
    if existing:
        raise ValueError("A membership record already exists for this company and association.")

    member = MemberCompany(
        association_id=association_id,
        business_profile_id=business.id,
        request_origin="company_request",
        membership_status="pending",
        # The company has already expressed its intent by submitting this request.
        company_response="accepted",
        responded_at=datetime.now(timezone.utc),
        notes=notes,
    )
    try:
        db.add(member)
        db.commit()
        db.refresh(member)
    except Exception:
        db.rollback()
        raise

    return (
        db.query(MemberCompany)
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(MemberCompany.id == member.id)
        .first()
    )


def get_association_members(
    db: Session,
    association_id: int,
) -> list[MemberCompany]:

    return (
        db.query(MemberCompany)
        .options(joinedload(MemberCompany.business_profile))
        .filter(MemberCompany.association_id == association_id)
        .order_by(MemberCompany.created_at.desc())
        .all()
    )


def get_member_by_id(
    db: Session,
    member_id: int,
    association_id: int,
) -> MemberCompany | None:

    return (
        db.query(MemberCompany)
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(
            MemberCompany.id == member_id,
            MemberCompany.association_id == association_id,
        )
        .first()
    )


def get_business_membership_requests(
    db: Session,
    owner_id: str,
) -> list[MemberCompany]:

    return (
        db.query(MemberCompany)
        .join(
            BusinessProfile,
            MemberCompany.business_profile_id == BusinessProfile.id,
        )
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(
            BusinessProfile.owner_id == owner_id,
            BusinessProfile.is_active.is_(True),
        )
        .order_by(MemberCompany.created_at.desc())
        .all()
    )


def respond_to_membership_request(
    db: Session,
    member_id: int,
    owner_id: str,
    company_response: str,
) -> MemberCompany:

    if company_response not in {"accepted", "declined"}:
        raise ValueError("Company response must be accepted or declined.")

    member = (
        db.query(MemberCompany)
        .join(
            BusinessProfile,
            MemberCompany.business_profile_id == BusinessProfile.id,
        )
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(
            MemberCompany.id == member_id,
            BusinessProfile.owner_id == owner_id,
            BusinessProfile.is_active.is_(True),
        )
        .first()
    )

    if not member:
        raise ValueError("Membership request not found for your company.")

    if member.company_response != "pending":
        raise ValueError("This membership request has already been answered.")

    if member.membership_status != "pending":
        raise ValueError("This membership request is no longer pending.")

    member.company_response = company_response
    member.responded_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(member)
    except Exception:
        db.rollback()
        raise

    return (
        db.query(MemberCompany)
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(MemberCompany.id == member.id)
        .first()
    )


def update_member_status(
    db: Session,
    member: MemberCompany,
    membership_status: str,
    notes: str | None = None,
) -> MemberCompany:

    allowed_statuses = {
        "pending",
        "active",
        "rejected",
        "suspended",
    }

    if membership_status not in allowed_statuses:
        raise ValueError("Invalid membership status.")

    if (
        membership_status == "active"
        and member.company_response != "accepted"
    ):
        raise ValueError(
            "The company must accept the membership request "
            "before the association can activate it."
        )

    member.membership_status = membership_status

    if notes is not None:
        member.notes = notes

    if membership_status == "active" and member.joined_at is None:
        member.joined_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(member)
    except Exception:
        db.rollback()
        raise

    return (
        db.query(MemberCompany)
        .options(
            joinedload(MemberCompany.business_profile),
            joinedload(MemberCompany.association),
        )
        .filter(MemberCompany.id == member.id)
        .first()
    )
