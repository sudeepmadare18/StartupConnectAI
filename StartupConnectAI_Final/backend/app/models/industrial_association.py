
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class IndustrialAssociation(Base):
    __tablename__ = "industrial_associations"

    id = Column(Integer, primary_key=True, index=True)

    # Must match users.id (String(36))
    owner_id = Column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    association_name = Column(String(200), nullable=False)
    registration_number = Column(
        String(100),
        unique=True,
        nullable=False,
        index=True,
    )

    industry_sector = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)

    address = Column(String(300), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    country = Column(String(100), default="India", nullable=False)

    contact_email = Column(String(255), nullable=False)
    contact_phone = Column(String(20), nullable=True)
    website = Column(String(255), nullable=True)

    is_verified = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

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

    owner = relationship("User")
