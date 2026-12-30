# Redevelopment Audit — Market Connect & Industrial Association Connect

## Baseline

The previous release candidate was retained as the starting point. The scope was narrowed to the two requested modules and five participant roles. Existing backend models, routes, services, migrations and functional pages were preserved unless a role boundary needed correction.

## Corrections applied in this redevelopment pass

1. Replaced the generic role dashboard card grid with five role-specific workspace layouts and distinct navigation.
2. Startup workspace separates Market Connect seller activity from Industrial Association challenge participation.
3. Business Organization workspace is Market Connect only and explicitly supports buyer and seller capabilities under one organization identity.
4. Customer workspace focuses on marketplace discovery and sent enquiries.
5. Industrial Association workspace focuses on association administration, membership, challenges and submission review.
6. Member Company workspace focuses on company profile, association invitations and challenge participation.
7. Removed Business Organization from industrial challenge discovery/submission backend role permissions.
8. Restricted membership invitation response endpoints to Member Company.
9. Restricted association membership creation to profiles owned by Member Company accounts.
10. Added a verification gate before association membership management and challenge publication. Unverified associations can still maintain their profile and prepare draft challenges.
11. Added Member Company discovery of verified associations and company-initiated membership requests, including request-origin tracking in a new migration.
11. Enabled Business Organization to act as a marketplace buyer by creating and viewing its own enquiries; its seller functions remain available.
12. Registration now redirects to the selected role's sign-in route.
13. Removed unrelated mentor references from the landing page and aligned module naming to Industrial Association Connect.
14. Updated role/access and implementation documentation to reflect the actual boundaries and remaining gaps.

## Static checks completed in this pass

- Python source compilation completed.
- `scripts/verify_release.py` completed successfully.
- Frontend dependency installation was attempted in the isolated workspace but timed out while fetching packages. No Vite production build or ESLint result is claimed.

## Outstanding verification and implementation

- Run frontend `npm ci`, `npm run lint` and `npm run build` on a supported Node.js version (22.18+ or the user's installed newer version).
- Test all five role registration/login paths against PostgreSQL.
- Test marketplace listing ownership, buyer enquiry creation, received/sent enquiry separation and message privacy.
- Test association verification gates, member-company invitations, duplicate membership handling and association ownership.
- Test challenge publication, deadline validation, duplicate submission prevention, review and feedback visibility.
- Implement invitation token delivery/expiry, administrator verification UI, notification service, meeting scheduling, formal collaboration records, commercial proposal/quotation versioning, partnership applications, deal tracking, analytics and AI matching only when their full backend workflows are ready.

## Release classification

This remains a redevelopment build / release candidate. It is not certified production-ready until the outstanding database, frontend, authorization, browser, security and deployment tests pass.
