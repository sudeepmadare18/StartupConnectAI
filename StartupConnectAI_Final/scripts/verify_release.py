from __future__ import annotations

import ast
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"


def check(condition: bool, label: str, failures: list[str]) -> None:
    print(f"{'PASS' if condition else 'FAIL'}  {label}")
    if not condition:
        failures.append(label)


def main() -> int:
    failures: list[str] = []
    python_files = list((BACKEND / "app").rglob("*.py")) + list((BACKEND / "migrations").rglob("*.py"))
    syntax_ok = True
    for path in python_files:
        try:
            ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
        except (SyntaxError, UnicodeDecodeError) as exc:
            print(f"  {path.relative_to(ROOT)}: {exc}")
            syntax_ok = False
    check(syntax_ok, f"Backend syntax ({len(python_files)} Python files)", failures)

    pages = list((FRONTEND / "src" / "pages").glob("*.jsx"))
    check(len(pages) >= 15, f"Frontend pages present ({len(pages)})", failures)

    endpoint_files = [p for p in (BACKEND / "app" / "api" / "v1" / "endpoints").glob("*.py") if p.name != "test_permissions.py"]
    route_count = 0
    for path in endpoint_files:
        tree = ast.parse(path.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                for decorator in node.decorator_list:
                    if isinstance(decorator, ast.Call) and isinstance(decorator.func, ast.Attribute) and isinstance(decorator.func.value, ast.Name) and decorator.func.value.id == "router":
                        route_count += 1
    check(route_count >= 30, f"API route declarations found ({route_count})", failures)

    dashboard_source = (FRONTEND / "src" / "components" / "dashboard" / "Dashboard.jsx").read_text(encoding="utf-8")
    role_views = ["CustomerWorkspace", "StartupWorkspace", "BusinessOrganizationWorkspace", "AssociationWorkspace", "MemberCompanyWorkspace"]
    check(all(view in dashboard_source for view in role_views), "Five distinct role workspace views present", failures)

    routes_source = (FRONTEND / "src" / "Routes.jsx").read_text(encoding="utf-8")
    check('allowedRoles={["customer", "business_organization"]}' in routes_source, "Sent enquiry route available to Customer and Business Organization", failures)
    check('const INDUSTRY_PARTICIPANT_ROLES = ["startup", "member_company"]' in routes_source, "Industry challenge participant routes restricted to Startup and Member Company", failures)

    challenge_source = (BACKEND / "app" / "api" / "v1" / "endpoints" / "industrial_challenge.py").read_text(encoding="utf-8")
    submission_source = (BACKEND / "app" / "api" / "v1" / "endpoints" / "challenge_submission.py").read_text(encoding="utf-8")
    membership_source = (BACKEND / "app" / "api" / "v1" / "endpoints" / "member_company.py").read_text(encoding="utf-8")
    check("UserRole.BUSINESS_ORGANIZATION" not in challenge_source and "UserRole.STARTUP" in challenge_source and "UserRole.MEMBER_COMPANY" in challenge_source, "Challenge discovery restricted to Startup and Member Company", failures)
    check("UserRole.BUSINESS_ORGANIZATION" not in submission_source and "UserRole.STARTUP" in submission_source and "UserRole.MEMBER_COMPANY" in submission_source, "Challenge submissions restricted to Startup and Member Company", failures)
    check("business_role = require_roles(\n    UserRole.MEMBER_COMPANY,\n)" in membership_source, "Membership invitation response restricted to Member Company", failures)
    check('"/request/{association_id}"' in membership_source and "request_association_membership" in membership_source, "Company-initiated membership request endpoint present", failures)
    member_model = (BACKEND / "app" / "models" / "member_company.py").read_text(encoding="utf-8")
    check("request_origin" in member_model and (BACKEND / "migrations" / "versions" / "d1f4b7a92c31_add_membership_request_origin.py").exists(), "Membership request origin model and migration present", failures)
    check("Your association must be verified before publishing industry challenges." in challenge_source, "Association verification gate present for challenge publication", failures)

    migration_revisions: dict[str, str | tuple | list | None] = {}
    migration_dir = BACKEND / "migrations" / "versions"
    for path in migration_dir.glob("*.py"):
        tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
        values: dict[str, object] = {}
        for node in tree.body:
            if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name) and node.target.id in {"revision", "down_revision"}:
                values[node.target.id] = ast.literal_eval(node.value)
            elif isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name) and node.targets[0].id in {"revision", "down_revision"}:
                values[node.targets[0].id] = ast.literal_eval(node.value)
        if "revision" in values:
            migration_revisions[str(values["revision"])] = values.get("down_revision")
    parents: set[str] = set()
    for parent in migration_revisions.values():
        if isinstance(parent, str):
            parents.add(parent)
        elif isinstance(parent, (list, tuple)):
            parents.update(str(item) for item in parent)
    migration_heads = [revision for revision in migration_revisions if revision not in parents]
    check(len(migration_revisions) >= 8 and len(migration_heads) == 1, f"Migration graph ({len(migration_revisions)} revisions, {len(migration_heads)} head)", failures)

    requirements = (BACKEND / "requirements.txt").read_text(encoding="utf-8")
    check("pwdlib[argon2]" in requirements and "python-jose" in requirements, "Authentication dependencies declared", failures)
    check((BACKEND / ".env.example").exists(), "Backend environment template present", failures)
    check(not (BACKEND / ".env").exists(), "No private backend .env included", failures)
    check((FRONTEND / "package-lock.json").exists(), "Frontend lockfile present", failures)
    check((ROOT / "docs" / "IMPLEMENTATION_MAP.md").exists(), "Implementation map present", failures)
    check((ROOT / "run_windows.bat").exists() and (ROOT / "setup_windows.bat").exists(), "Windows setup and run scripts present", failures)

    if failures:
        print(f"\n{len(failures)} release check(s) failed.")
        return 1
    print("\nAll static release checks passed. Live database/browser checks are separate.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
