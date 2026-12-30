# Startup Connect AI — Five-Role Workflow and Access Matrix

This release contains exactly two business modules: Market Connect and Industrial Association Connect. It uses five participant roles and one shared account identity. The backend is the security boundary; frontend route guards are a usability layer only.

## 1. Customer / Buyer

**Workspace**
- Browse published marketplace listings.
- Send an enquiry against another organization's listing.
- View enquiries created by this account and continue permitted conversations.
- Maintain the customer account profile.

**Access boundary**
- Cannot create or manage listings.
- Cannot view enquiries received by providers.
- Cannot access association, membership or challenge-management operations.

## 2. Startup

**Workspace**
- Create and maintain one startup/business profile.
- Create and manage its own marketplace product/service listings.
- Receive buyer enquiries, update enquiry status and exchange messages.
- Discover published industrial challenges.
- Submit one solution per challenge and track review status and feedback.

**Access boundary**
- Can manage only its own listings and received enquiries.
- Can participate in published industrial challenges but cannot administer associations, memberships, challenge publication or proposal reviews.
- Does not receive member-company invitation controls.

## 3. Business Organization

**Workspace**
- Maintain one organization profile.
- Act as a seller by publishing and managing its own marketplace listings.
- Act as a buyer by discovering other providers and sending enquiries against their listings.
- View enquiries received for its own listings separately from enquiries it has sent.
- Exchange messages with the other authorized enquiry participant.

**Access boundary**
- Buyer and seller are capabilities of the same Business Organization identity.
- Cannot participate in Industrial Association Connect challenge or membership operations in this build.
- Cannot access another organization's private enquiries or listings-management records.

## 4. Industrial Association

**Workspace**
- Create and maintain its association profile.
- Submit profile information for administrator verification.
- Discover registered business profiles.
- Invite registered Member Companies and manage its own membership records.
- Create and maintain association-owned industrial challenges.
- Publish challenges only after association verification.
- View and review submissions to its own challenges and provide decisions and feedback.

**Access boundary**
- Can manage only the association, memberships, challenges and submissions belonging to the logged-in association.
- Unverified associations may maintain their profile and prepare draft challenges, but cannot publish challenges or manage memberships.
- Cannot publish marketplace listings or submit challenge solutions as a company.

## 5. Member Company

**Workspace**
- Create and maintain its own company profile.
- Discover verified industrial associations and submit company-initiated membership requests.
- View and respond to association membership invitations.
- Track company-initiated requests and association decisions.
- Discover published industrial challenges.
- Submit solutions and track status and feedback.

**Access boundary**
- Cannot publish marketplace listings or manage customer enquiries.
- Cannot manage association membership records, create association-owned challenges or review other companies' submissions.
- Can request membership from verified associations and respond to association-created invitations. Cannot manage association membership records or approve its own membership.

## Cross-role workflows

1. **Marketplace:** Startup/Business Organization publishes a listing → Customer/Business Organization discovers it → buyer sends an enquiry → listing owner receives it → both authorized parties exchange messages.
2. **Membership:** Verified Industrial Association discovers a Member Company and sends an invitation, or a Member Company discovers a verified association and requests membership → company responds where an invitation is pending → association activates/rejects/suspends the membership.
3. **Industrial challenge:** Verified Industrial Association creates and publishes a challenge → Startup/Member Company discovers it → submits a solution → association reviews and provides a decision/feedback → submitting organization sees the result.

## Known implementation boundaries

The current backend does not yet implement secure invitation-token delivery/expiry, administrator verification UI, dedicated notification delivery, meeting scheduling, formal collaboration records, commercial proposals/quotations, partnership applications or deal tracking. The frontend must not represent these as working capabilities until their backend workflows exist.
