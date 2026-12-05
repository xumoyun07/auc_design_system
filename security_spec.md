# AUC One — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Baseline:** Every unspecified Firestore path denies all read and write operations.
2. **PII Isolation:** Private profiles live at `/users/{userId}/private/profile` and are readable/writable strictly by `userId == request.auth.uid` or verified bootstrapped admin.
3. **Identity Integrity & Immutability:** On `create`, `ownerId` (or `lecturerId`) must equal `request.auth.uid`. On `update`, `ownerId`, `createdAt`, and `referringAgentCode` (once set) are immutable.
4. **No Commission Data:** Application documents strictly enforce `keys().hasOnly(...)` excluding any commission, rate, or card fields.
5. **Forward-Only Application States & Terminal Locking:** Once an application reaches `enrolled`, `withdrawn`, or `rejected`, non-admin updates are blocked.
6. **Temporal Integrity:** `createdAt` on create and `updatedAt` on update must strictly equal `request.time`.
7. **Secure List Queries:** Every `allow list` validates `resource.data.ownerId == request.auth.uid` (or `lecturerId == request.auth.uid`, or `isAdmin()`), never trusting client-side filtering alone.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing:** Creating `/applications/app-1` with `ownerId: "victim-uid"` while signed in as `"attacker-uid"`.
2. **Ghost / Shadow Field (Commission Injection):** Creating `/applications/app-2` with extra field `commissionRate: 0.15`.
3. **Ghost / Shadow Field (Card Injection):** Creating `/applications/app-3` with `cardNumber: "4242..."`.
4. **Unverified Email Admin Spoof:** Attempting admin read/write with `email: "xumoyunxurmatullayev07lektor@gmail.com"` and `email_verified: false`.
5. **PII Blanket Read:** Non-owner authenticated user calling `get` on `/users/victim-uid/private/profile`.
6. **ID Poisoning:** Creating `/applications/` with a 200-char ID containing invalid characters (`../../etc`).
7. **Oversized String DoW:** Updating `qualificationSummary` with a 5,000-character string exceeding `maxLength: 400`.
8. **Immutable Referral Overwrite:** Updating `referringAgentCode` on an existing application.
9. **Terminal State Violation:** Non-admin updating an application whose existing status is `enrolled`.
10. **Client Timestamp Forgery:** Submitting `createdAt` set to a client date instead of `request.time`.
11. **Unbounded Array Poisoning:** Writing 50 items into `/shortlists/{uid}.programmeSlugs` (max 10).
12. **Blanket Collection Scrape:** Non-admin listing `/applications` without filtering `ownerId == request.auth.uid`.
