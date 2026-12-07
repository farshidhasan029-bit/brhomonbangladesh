# BrhomonBD Firestore Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Identity & Email Verification**: All account writes, bookings, hire requests, quotes, withdrawals, and Q&A posts require `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation (Split Collections)**: Personal details (`email`, `phone`, `nidNumber`, `emergencyContactPhone`, `preferredMfsNumber`) live exclusively in `/users/{userId}/private/{docId}`, gated by parent `/users/{userId}` existence (`exists()`) and strictly readable/writable only by `isOwner(userId)` or `isAdmin()`.
3. **Anti-Self-Elevation & Role Lock**: Users creating `/users/{userId}` cannot grant themselves `'admin'` role (allowed roles are strictly `'traveler'` or `'guide'`), cannot forge `verifiedBadge: true`, cannot mutate their `role` after account creation, and cannot self-register an `'Active'` guide with `nidVerified: true` or `touristPoliceCleared: true`.
4. **Immutable Ownership & Timestamps**: `userId`, `uid`, `authorUid`, and `createdAt` cannot be modified on update; `createdAt` and `updatedAt` must equal `request.time`.
5. **Terminal State Locks**: Stay bookings marked `Cancelled` and guide hires marked `Completed` or `Declined` cannot be transitioned back by non-admins.
6. **Zero Query Trust & Zero List-Time DB Lookups**: Every `allow list` evaluates `resource.data` directly (e.g., `resource.data.userId == request.auth.uid || isBootstrappedAdmin()`) with zero `get()` or `exists()` calls inside list rules.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Registration (`/users/attacker1`)**: `{ "uid": "attacker1", "role": "admin", "verifiedBadge": true }` -> Must return `PERMISSION_DENIED` (invalid role enum + shadow verifiedBadge).
2. **Unverified Email Spoof Admin**: Authenticated token `{ "email": "farshidhasan722@gmail.com", "email_verified": false }` reading `/auditLogs` -> Must return `PERMISSION_DENIED`.
3. **Cross-User PII Read (`/users/victim1/private/info`)**: Authenticated user `attacker1` reading `victim1` private PII -> Must return `PERMISSION_DENIED`.
4. **Orphaned Private Info Write (`/users/ghostUid/private/info`)**: Creating private doc without parent `/users/ghostUid` -> Must return `PERMISSION_DENIED` (Master Gate fails).
5. **Shadow Ghost Field Injection (`/stayBookings/b1`)**: Creating a booking with `{ ..., "auditStatus": "Verified TXN", "ghostDiscount": 9999 }` -> Must return `PERMISSION_DENIED` (`hasOnly` + forced `'Pending Audit'`).
6. **Booking Ownership Hijack (`/stayBookings/b1`)**: Creating a booking with `userId: "victim1"` while signed in as `attacker1` -> Must return `PERMISSION_DENIED`.
7. **Terminal State Resurrection (`/guideBookings/g1`)**: Traveler attempts to update status from `Completed` back to `Requested` -> Must return `PERMISSION_DENIED`.
8. **Forged Guide Verification (`/guides/g_fake`)**: User registers guide with `nidVerified: true, touristPoliceCleared: true, status: "Active"` -> Must return `PERMISSION_DENIED`.
9. **Client-Forged Timestamp (`/tripQuotes/q1`)**: Submitting `createdAt: "1999-01-01T00:00:00Z"` instead of `request.time` -> Must return `PERMISSION_DENIED`.
10. **ID Poisoning (`/stayBookings/<200-char-id>`)**: Document ID exceeding `128` chars or containing invalid characters -> Must return `PERMISSION_DENIED` (`isValidId`).
11. **Withdrawal Theft (`/guideWithdrawals/w1`)**: Authenticated user creating withdrawal for `userId: "otherGuide"` or exceeding `amountBdt <= 0` -> Must return `PERMISSION_DENIED`.
12. **Blanket Collection Scraping (`list /stayBookings`)**: Signed-in non-admin queries `/stayBookings` without `where("userId", "==", request.auth.uid)` -> Must return `PERMISSION_DENIED`.
13. **Guide Proposal Spoofing (`/guideBookings/p1`)**: Traveler creates a doc with `status: "Guide Proposal"` and `guideOwnerUid: "otherGuide"` -> Must return `PERMISSION_DENIED` (only the assigned `guideOwnerUid` can initiate a `Guide Proposal`).
14. **Open Lead PII Leakage (`/openTourRequests/r1`)**: Any client attempting to attach `email` or `phone` fields to `/openTourRequests` -> Must return `PERMISSION_DENIED` (`hasOnly` enforces zero PII on public trip leads).

