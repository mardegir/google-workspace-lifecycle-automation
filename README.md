# Google Workspace User Lifecycle Automation (GAM7 + Apps Script)

Automated employee onboarding and offboarding pipeline for Google Workspace and Cloud Identity, designed to eliminate manual Admin Console operations and close common security gaps during user transitions.

## Problem Statement
Manual provisioning and deprovisioning frequently lead to human error—lingering group memberships, active third-party OAuth tokens after termination, or misplaced accounts across Organizational Units (OUs). This project automates the full lifecycle from a structured HR CSV feed using RBAC-aligned group policies.

## Key Features

### Onboarding (`Active`)
* Creates user accounts with a randomized temporary password and enforces a password reset on first sign-in (`changepassword on`).
* Assigns accounts to the target Organizational Unit (e.g., `/Employees`).
* Adds users to designated Security Groups for role-based access control (RBAC).

### Offboarding (`Terminated`)
Executes a strict security-first sequence so tokens can be revoked before the account is locked:
1. **Deprovision:** Revokes app-specific passwords, backup verification codes, and third-party OAuth access tokens.
2. **Sign out:** Terminates active sessions and forces cookie reset / re-login.
3. **Group cleanup:** Removes the user from all groups to revoke inherited access.
4. **Suspend & isolate:** Suspends the account, rotates the password to a random string, and moves the user to `/Offboarded`.

## Repository Structure

```text
.
├── scripts/
│   ├── lifecycle_sync.sh        # Batch CSV processing pipeline using GAM7
│   ├── apps_script_lifecycle.js # Google Sheets + Admin SDK Directory API module
│   └── hr_feed.csv              # Sanitized HR feed template
├── docs/                        # Anonymized terminal output and Admin Audit Log screenshots
├── .gitignore                   # Excludes OAuth tokens, client secrets, and config files
└── README.md
```

## Prerequisites
* **Google Workspace or Cloud Identity** tenant with Super Admin (or delegated) privileges.
* **GAM7** installed and authorized with Domain-Wide Delegation (e.g., in Google Cloud Shell).
* Pre-created Organizational Units (`/Employees`, `/Offboarded`) and Security Groups (e.g., `sec-all-employees@example.com`).
* **For the Apps Script module:** A Google Workspace license with Drive/Sheets storage enabled and the **Admin SDK API** service added in Apps Script.

## Usage

### 1. GAM7 Bash Pipeline (`lifecycle_sync.sh`)
1. Populate `scripts/hr_feed.csv` using the following schema:
   ```csv
   Email,FirstName,LastName,OrgUnit,Group,Status
   test.ivanov@example.com,Ivan,Ivanov,/Employees,sec-all-employees@example.com,Active
   ```
2. Set `Status` to `Active` for onboarding or `Terminated` for offboarding.
3. Make the script executable and run it from `scripts/`:
   ```bash
   chmod +x lifecycle_sync.sh
   ./lifecycle_sync.sh
   ```

### 2. Google Apps Script Module (`apps_script_lifecycle.js`)
1. Create a Google Sheet with columns: `FirstName`, `LastName`, `Email`, `OrgUnit`, `Group`, `Status`, `Log`.
2. Open **Extensions → Apps Script**, add the **Admin SDK API** service, and paste the code from `scripts/apps_script_lifecycle.js`.
3. Run `processLifecycle()` to process unprocessed rows and write execution status (`DONE: Active`, `DONE: Terminated`, or error details) to column `G`.

> **Testing Environment Note:** Live execution and audit-log verification were performed with the GAM7 pipeline on a **Cloud Identity Free** tenant (0 GB pooled Drive storage). The Apps Script module is included as a ready-to-deploy companion for Google Workspace editions with Sheets/Drive storage.

## Verification & Audit Trail
Sanitized execution evidence is stored in `docs/`, covering:
* GAM7 terminal output confirming token deprovisioning, sign-out, group removal, and account suspension.
* **Admin Console → Reporting → Audit and investigation → Admin log events** showing `User Creation`, `Add Group Member`, `User Org Unit Change`, `User Suspension`, `Password Change`, `Reset Cookies and Force Relogin`, and `Remove Group Member`.
* ![Admin Audit Log](docs/Image_908acaed11968498.jpeg)
* ![Terminal Output](docs/Image_908acaed119684981.jpeg)

## Security Considerations
* All domains, emails, and screenshots have been sanitized to `example.com`.
* `.gitignore` blocks credential and configuration artifacts (`*.json`, `*.txt`, `*.cfg`, `*oauth*`, `*secret*`) to prevent accidental exposure of Service Account keys or OAuth tokens.

## Possible Enhancements (Full Workspace Editions)
* Automated welcome emails via Gmail API and Google Drive ownership transfer on offboarding.
* `Archived User` lifecycle transition (available on Business Plus / Enterprise).
* Dry-run mode, structured logging, and error alerting via webhook/email.
