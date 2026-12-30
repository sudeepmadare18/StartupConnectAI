
from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class MemberCompany(Base):
    __tablename__ = "member_companies"

    __table_args__ = (
        UniqueConstraint(
            "association_id",
            "business_profile_id",
            name="uq_association_business_membership",
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    association_id = Column(
        Integer,
        ForeignKey(
            "industrial_associations.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    business_profile_id = Column(
        String(36),
        ForeignKey(
            "business_profiles.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    business_profile = relationship(
        "BusinessProfile",
        foreign_keys=[business_profile_id],
    )

    association = relationship(
        "IndustrialAssociation",
        foreign_keys=[association_id],
    )

    # Identifies whether the record was initiated by an association invitation
    # or by a company-initiated membership request.
    request_origin = Column(
        String(30),
        default="association_invitation",
        server_default="association_invitation",
        nullable=False,
        index=True,
    )

    # Association-controlled membership status.
    membership_status = Column(
        String(30),
        default="pending",
        nullable=False,
        index=True,
    )

    # Company owner's response to the membership request.
    company_response = Column(
        String(30),
        default="pending",
        server_default="pending",
        nullable=False,
        index=True,
    )

    # Date and time when the company owner responds.
    responded_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    notes = Column(
        Text,
        nullable=True,
    )

    joined_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
