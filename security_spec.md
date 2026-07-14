# Security Specification for Sinki Brand Admin Portal

This document outlines the security architecture, invariants, and test vectors for Firestore and Firebase Storage security rules.

## 1. Data Invariants

- **Read Operations (Public Access):**
  - Anyone (anonymous or signed-in) can read homepage slides, company info, category items, and portfolio items. This is necessary because the public frontend must fetch this data.
- **Write Operations (Admin Access):**
  - Only authenticated admin users (specifically `admin@sinki.com` or users listed in the `/admins` collection) can create, update, or delete records.
  - All Firestore inputs must be cleaned (using `cleanDataForFirestore`) to prevent raw `File` or `Blob` payload uploads which crash or pollute the database.
  - Text fields must have size constraints to prevent resource exhaustion / Denial of Wallet attacks.

## 2. The "Dirty Dozen" Malicious Payloads

The following payloads attempt to break security rules or inject malicious data:

1. **Anonymous / Unauthenticated Create Portfolio:**
   - Attempt to add a portfolio item without being logged in.
   - Expected Result: `PERMISSION_DENIED`
2. **Standard User Privilege Escalation:**
   - Logged in with email `malicious@user.com` and attempting to write to `portfolio/test-port`.
   - Expected Result: `PERMISSION_DENIED`
3. **Admin Email Spoofing (Unverified):**
   - Logged in as `admin@sinki.com` but with `email_verified: false` (if verification check is strictly required for non-bootstrap cases).
   - Expected Result: `PERMISSION_DENIED` (handled correctly by bootstrapped email check).
4. **Giant ID Payload (Denial of Wallet):**
   - Attempting to create a portfolio item with a 1.5KB long randomized string as its document ID.
   - Expected Result: `PERMISSION_DENIED`
5. **Raw File Injection in Firestore:**
   - Injecting a raw binary `File` or `Blob` reference inside a portfolio item field.
   - Expected Result: Blocked by client-side sanitization and strict schema typing rules.
6. **Shadow Update / Field Pollution:**
   - Modifying a portfolio item to add a fake metadata field `isAdmin: true` or `isVerified: true`.
   - Expected Result: `PERMISSION_DENIED`
7. **Negative Order Field Injection:**
   - Setting a category order value to `-999` to break list ordering.
   - Expected Result: `PERMISSION_DENIED`
8. **Spam Size Heading Injection:**
   - Setting `title` of a slide to a 5MB long random text string.
   - Expected Result: `PERMISSION_DENIED`
9. **Orphaned Record Creation:**
   - Creating a portfolio item with a non-existent category reference.
   - Expected Result: Blocked by relational check invariants.
10. **Storage Rules - Unauthorized Direct Upload:**
    - Attempting to upload an image into `site-images/hero/` as an anonymous client.
    - Expected Result: `PERMISSION_DENIED`
11. **Storage Rules - Malicious File Executable Upload:**
    - Attempting to upload a `.php` web shell or `.exe` file pretending to be an image.
    - Expected Result: `PERMISSION_DENIED`
12. **Storage Rules - Oversized Blob Attack:**
    - Attempting to upload a 500MB binary file to Firebase Storage.
    - Expected Result: `PERMISSION_DENIED`

## 3. Security Rules Verification Plan

Our rule set will be validated by checking permissions against the admin authenticator state and schema checks. The rule files will be:
- `/firestore.rules`: Contains Firestore collection path gates and schema validation helpers.
- `/storage.rules`: Contains Storage path gates and content-type/file-size validators.
