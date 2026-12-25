# memorAn Security Specification

## 1. Data Invariants
1. Every document lives strictly under `/users/{userId}` or its subcollections (`people`, `memories`, `reminders`, `celebrations`, `wishes`).
2. `ownerId` must equal `request.auth.uid` on create and remain immutable on update.
3. No unauthenticated or cross-user read, list, create, update, or delete is permitted.
4. `email_verified == true` is required for all authenticated writes.
5. Every string field is bounded by `.size()` matching `firebase-blueprint.json`.
6. Every document ID path variable matches `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
7. `createdAt` and `updatedAt` must equal `request.time` on create; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
8. Shadow / unknown fields are blocked using `hasAll`/`hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Cross-user GET on `/users/otherUid/people/p1` -> `PERMISSION_DENIED`.
2. Cross-user LIST on `/users/otherUid/people` -> `PERMISSION_DENIED`.
3. Spoofed `ownerId` on create (`ownerId: "victim"`) -> `PERMISSION_DENIED`.
4. Unverified email user writing a person document -> `PERMISSION_DENIED`.
5. Shadow field injection (`isAdmin: true`) on create -> `PERMISSION_DENIED`.
6. Shadow field injection (`plan: "unlimited"`) on profile update -> `PERMISSION_DENIED`.
7. Oversized `firstName` (> 80 chars) -> `PERMISSION_DENIED`.
8. Invalid `birthMonth` (13) or `birthDay` (32) -> `PERMISSION_DENIED`.
9. Malicious `personId` containing slashes/spaces or > 128 chars -> `PERMISSION_DENIED`.
10. Client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
11. Mutating immutable `ownerId` or `createdAt` on update -> `PERMISSION_DENIED`.
12. Unbounded `customMemoryCategories` array (> 20 items) -> `PERMISSION_DENIED`.
