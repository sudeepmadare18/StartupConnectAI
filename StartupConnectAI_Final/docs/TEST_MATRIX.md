# End-to-End Test Matrix

Use separate accounts for each role. Never use one account to stand in for two roles when testing ownership or permissions.

| ID | Role(s) | Scenario | Expected result |
|---|---|---|---|
| AUTH-01 | All five roles | Register a new account | Account is created with the selected role; admin cannot self-register |
| AUTH-02 | All five roles | Log in and reload | Session restores the correct user and role |
| AUTH-03 | All five roles | Open a page outside the role's permissions | Frontend denies/redirects and backend independently rejects protected API access |
| MKT-01 | Startup / Business Organization | Create or update business profile | One canonical profile is persisted per account |
| MKT-02 | Startup / Business Organization | Create, edit and delete own listing | Only the owner's listing changes |
| MKT-03 | Customer / Business Organization | Browse and filter marketplace | Active published listings are discoverable |
| MKT-04 | Customer / Business Organization | Submit enquiry to another provider | Enquiry is persisted; own-listing enquiry is rejected |
| MKT-05 | Buyer + listing owner | Exchange multiple messages | Both authorized parties see the conversation; unrelated accounts cannot |
| MKT-06 | Business Organization | Use buyer and seller capabilities under one account | Sent enquiries and received enquiries are separately accessible |
| IND-01 | Industrial Association | Create and update association profile | Profile is persisted and remains unverified until administrator verification |
| IND-02 | Unverified Association | Attempt membership management or challenge publication | Backend rejects privileged action |
| IND-03 | Verified Association + Member Company | Association invites company; company accepts/declines; association activates membership | Association and company see consistent invitation state |
| IND-04 | Member Company + Verified Association | Company discovers association and requests membership; association approves/rejects | Request origin is company_request and association controls final membership status |
| IND-05 | Association | Create, edit, publish and close challenge | Challenge lifecycle and visibility update correctly; only verified association can publish |
| IND-06 | Startup / Member Company | Discover challenge and submit solution | Eligible role can submit once; Business Organization is denied |
| IND-07 | Association + submitting organization | Review submission and provide feedback | Only owning association can review; submitter sees decision and feedback |
| SEC-01 | Two marketplace organizations | Attempt cross-account listing/profile access | Other account's private records cannot be changed or read |
| SEC-02 | Two associations | Attempt cross-association membership/challenge/submission access | Records are scoped to the owning association |
| SEC-03 | All roles | Expired/invalid token | API rejects request; frontend returns to sign-in |
| DB-01 | Database | Run migrations on a clean database | All tables are created at the current revision |
| DB-02 | Database | Upgrade an existing database backup | Existing records remain intact |
| REL-01 | Windows | Run setup script on clean machine | Dependencies install and environment template is created |
| REL-02 | Windows | Run startup script | Migrations, API and frontend start successfully |

## Current workspace results

- Backend Python source compilation: PASS.
- Static release verification script: PASS.
- Frontend JS/JSX syntax parsing: PASS (29 files, zero syntax diagnostics).
- Frontend npm dependency installation: TIMED OUT; no ESLint or production-build pass claimed.
- Live PostgreSQL and browser end-to-end cases: NOT RUN in this isolated workspace.

Mark a runtime test PASS only after recording its actual result against a configured PostgreSQL instance and the target browser environment.
