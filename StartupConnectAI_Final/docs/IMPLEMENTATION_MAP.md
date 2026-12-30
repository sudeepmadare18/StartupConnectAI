# Startup Connect AI — Implementation Map

## Product scope

Exactly two business modules are included:
- **Market Connect:** marketplace discovery, product/service listings, buyer enquiries and provider responses.
- **Industrial Association Connect:** association profiles, member-company relationships, industrial challenges and startup/member-company submissions.

The five participant roles are Customer/Buyer, Startup, Business Organization, Industrial Association and Member Company. The backend also has an administrator role for association verification; it is not a sixth participant workspace.

## Market Connect

| Capability | Frontend | Backend |
|---|---|---|
| Browse marketplace | `MarketConnect` | `/api/v1/marketplace/listings` |
| Create/manage own listing | `CreateListing`, `MyListings` | `/api/v1/marketplace` |
| Business profile | `BusinessProfile` | `/api/v1/business-profile` |
| Send buyer enquiry | `MarketConnect` | `/api/v1/customer-enquiries/` |
| Sent enquiry history | `MyEnquiries` | `/api/v1/customer-enquiries/my` |
| Received enquiry management | `BusinessEnquiries` | `/api/v1/customer-enquiries/received` |
| Enquiry messages | `EnquiryConversation` | `/api/v1/customer-enquiries/{id}/messages` |
| Customer account | `CustomerAccount` | `/api/v1/auth/me` |

Buyer capability is available to Customer and Business Organization. Seller capability is available to Startup and Business Organization. A business organization can use both capabilities under one account/profile. Member Company does not receive marketplace listing permissions in this release.

## Industrial Association Connect

| Capability | Frontend | Backend |
|---|---|---|
| Association profile | `AssociationProfile` | `/api/v1/industrial-associations` |
| Discover business profiles | `CompanyDiscovery` | `/api/v1/business-profile/discover` |
| Association membership records | `MemberCompanies` | `/api/v1/member-companies` |
| Company invitation response and request history | `MyMembershipRequests` | `/api/v1/member-companies/my-requests` |
| Member Company association discovery and membership request | `DiscoverAssociations` | `/api/v1/industrial-associations/`, `/api/v1/member-companies/request/{association_id}` |
| Association challenge management | `IndustrialChallenges` | `/api/v1/industrial-challenges` |
| Startup/member company challenge discovery | `DiscoverIndustrialChallenges` | `/api/v1/industrial-challenges/discover` |
| Submit challenge solution | `DiscoverIndustrialChallenges` | `/api/v1/challenge-submissions` |
| Association submission review | `AssociationProposals` | `/api/v1/challenge-submissions/association` |
| Submission status/feedback | `MyProposals` | `/api/v1/challenge-submissions/my-submissions` |

Only Startup and Member Company can discover challenges and submit solutions. Only an Industrial Association can create and manage association-owned challenges and review submissions. Association challenge publication and membership management require association verification.

## Role-specific workspaces

- Customer: marketplace discovery, sent enquiries, customer account.
- Startup: marketplace offerings, incoming enquiries, challenge discovery and submission tracking.
- Business Organization: explore providers, manage its own offerings, incoming enquiries and sent enquiries.
- Industrial Association: association profile, company discovery, member-company management, challenge management and submission review.
- Member Company: company profile, association discovery and membership requests/invitations, challenge discovery and submission tracking.

## Not implemented in the current backend

Invitation token delivery/expiry; admin verification UI; notifications; meeting scheduling; formal collaboration records; commercial proposals/quotations; partnership applications; deal tracking; full analytics; AI matching. These require additional models, endpoints, permissions, UI and tests before being presented as functional features.

## Verification

Static verification is provided by `scripts/verify_release.py`. A successful static check is not a substitute for a clean frontend production build, PostgreSQL migration/runtime tests, cross-role API authorization tests and browser end-to-end tests.
