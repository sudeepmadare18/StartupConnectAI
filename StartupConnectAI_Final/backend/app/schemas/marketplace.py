from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
)


class MarketplaceListingCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)

    listing_type: Literal["product", "service"]

    category: str = Field(min_length=2, max_length=150)

    description: str = Field(min_length=20, max_length=5000)

    price: Decimal | None = Field(default=None, ge=0)

    currency: str = Field(default="INR", min_length=3, max_length=3)

    image_url: HttpUrl | None = None


class MarketplaceListingUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=200,
    )

    listing_type: Literal["product", "service"] | None = None

    category: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    description: str | None = Field(
        default=None,
        min_length=20,
        max_length=5000,
    )

    price: Decimal | None = Field(default=None, ge=0)

    currency: str | None = Field(
        default=None,
        min_length=3,
        max_length=3,
    )

    image_url: HttpUrl | None = None

    is_active: bool | None = None


class MarketplaceProviderSummary(BaseModel):
    """
    Limited public information about the organization
    that owns a marketplace listing.

    Private contact information and account identifiers
    are intentionally excluded.
    """

    id: str
    business_name: str
    business_type: str
    industry: str
    location: str
    is_verified: bool

    model_config = ConfigDict(from_attributes=True)


class MarketplaceListingResponse(BaseModel):
    id: str
    business_profile_id: str

    name: str
    listing_type: str
    category: str
    description: str

    price: Decimal | None
    currency: str
    image_url: HttpUrl | None

    is_active: bool
    created_at: datetime
    updated_at: datetime

    # Pydantic reads this from the SQLAlchemy
    # MarketplaceListing.business_profile relationship.
    provider: MarketplaceProviderSummary = Field(
        validation_alias="business_profile"
    )

    model_config = ConfigDict(from_attributes=True)