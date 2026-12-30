# Startup Connect AI — Two-Module Implementation and Demonstration Guide

## Product scope

This release is focused on exactly two modules:

- **Market Connect:** business profiles, marketplace listings, buyer enquiries, provider responses and enquiry conversations.
- **Industrial Association Connect:** association profiles, member-company invitations/relationships, industrial challenges, company submissions and association review feedback.

The five participant roles are Customer/Buyer, Startup, Business Organization, Industrial Association and Member Company. An administrator role exists in the backend for association verification, but no administrator workspace is included.

## Market Connect workflow

1. Startup or Business Organization registers and signs in.
2. The organization creates or updates its one business profile.
3. Startup or Business Organization creates and manages its own marketplace listings.
4. Customer or Business Organization browses published marketplace listings.
5. Customer or Business Organization sends an enquiry against another organization's listing.
6. Listing owner sees the received enquiry, updates its status and responds.
7. The buyer and listing owner exchange messages within that enquiry.
8. The buyer can revisit sent enquiries; the listing owner can revisit received enquiries.

A Business Organization can be both buyer and seller under the same account/profile. A user cannot enquire about its own listing. Member Company does not have marketplace seller permissions in this release.

## Industrial Association Connect workflow

1. Industrial Association registers and creates its association profile.
2. Association submits its details for administrator verification.
3. Once verified, the association discovers registered Member Company profiles and sends membership invitations.
4. Alternatively, Member Company discovers verified associations and submits a membership request.
5. Member Company responds to association invitations; the association reviews pending company requests and can activate, reject or suspend membership according to the current workflow.
5. Verified association creates and manages its own industrial challenges.
6. Verified association publishes a challenge.
7. Startup or Member Company discovers published challenges and submits a solution.
8. Association reviews the submission and records status and feedback.
9. Submitting organization tracks the decision and feedback.

Both association-created invitations and company-initiated membership requests are represented by membership records. Secure invitation-token delivery and expiry are not implemented; the current invitation is an in-platform pending record.

## Redevelopment changes in this pass

- Replaced the generic dashboard card grid with five role-specific workspace layouts.
- Removed Industrial Association navigation from Business Organization.
- Removed association membership invitation controls from Startup.
- Restricted challenge discovery/submission backend permissions to Startup and Member Company.
- Restricted membership invitation response to Member Company.
- Restricted association membership creation to Member Company profiles.
- Added association verification gates for membership management and challenge publication.
- Enabled Business Organization as a marketplace buyer in addition to its existing seller capability.
- Added company-initiated membership requests, verified-association discovery and request-origin tracking with an Alembic migration.
- Updated registration to redirect to the role-specific login route.
- Aligned public landing-page copy and module names to the two-module scope.

## Verification status

- Python source compilation and static release verification pass in the current workspace.
- Frontend JS/JSX syntax parsing passed for all 29 source files using the installed TypeScript parser.
- Frontend package installation was attempted but timed out while downloading packages. No ESLint or Vite production-build success is claimed.
- Live PostgreSQL/API integration tests and full browser end-to-end tests remain outstanding.

## Remaining release gates

- Clean frontend dependency install, ESLint and Vite production build.
- Fresh PostgreSQL migration and upgrade tests.
- Five-role registration/login and role-isolation tests.
- Marketplace ownership, sent/received enquiry separation and message privacy tests.
- Association verification, membership invitation and challenge publication gates.
- Duplicate submission, deadline, association ownership and review-feedback tests.
- HTTPS, secret management, backup/restore, monitoring and deployment validation.

## Not implemented

Secure invitation token delivery/expiry; administrator verification UI; notification delivery; meeting scheduling; formal collaboration records; commercial proposals/quotations; partnership applications; deal tracking; full analytics; AI matching. Do not present these as functional until their backend and frontend workflows are implemented and tested.

## Suggested trainer demonstration order

1. Register/login as Startup and complete the startup profile.
2. Create and publish a product/service listing.
3. Register/login as Customer, discover the listing and send an enquiry.
4. Return as Startup, view the received enquiry and exchange messages with Customer.
5. Register/login as Business Organization, publish an offering and separately send an enquiry to another provider to demonstrate buyer/seller capabilities under one identity.
6. Register/login as Industrial Association and create its association profile.
7. Verify the association through the authorized administrator path before using privileged association operations.
8. Register/login as Member Company and complete its company profile.
9. Association discovers the Member Company and sends an invitation; Member Company responds; Association activates the membership.
10. Association creates and publishes an industrial challenge.
11. Startup or Member Company discovers the challenge and submits a solution.
12. Association reviews the submission and records feedback; submitting organization checks its updated status.

Use separate test accounts and clearly labelled demo records. Never demonstrate using real user credentials or shared passwords.
