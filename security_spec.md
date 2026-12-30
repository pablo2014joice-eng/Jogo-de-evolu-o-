# Security Spec — Neon Swarm: Evolution

## 1. Data Invariants
1. **Zero PII in Leaderboard**: `/leaderboard/{userId}` never stores email, phone, address, or tokens. Only `ownerId`, `displayName`, `totalPlayTime`, `bestRunTime`, `bestWave`, `isPublic`, `createdAt`, and `updatedAt`.
2. **Ownership Integrity**: Only an authenticated, email-verified user can create or update `/leaderboard/{userId}` where `request.auth.uid == userId` and `incoming().ownerId == request.auth.uid`.
3. **Public Listing Constraint**: `allow get` and `allow list` strictly require `resource.data.isPublic == true` (and `list` caps `request.query.limit <= 50`).
4. **Monotonic Playtime & Anti-Cheat Jump Limit**: On update, `totalPlayTime` can never decrease, and cannot jump by more than 7200 seconds (2 hours) in a single write.
5. **Immutable Fields**: `ownerId` and `createdAt` can never be changed after creation.
6. **Temporal Integrity**: `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
7. **Strict Keys (Anti-Shadow-Field)**: Exact `hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update.

## 2. "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Create `/leaderboard/userA` with `auth == null`.
2. **Unverified Email Write**: Create `/leaderboard/userA` with `email_verified == false`.
3. **Identity Spoofing**: User B attempts to create `/leaderboard/userA` with `ownerId: "userA"`.
4. **OwnerId Mismatch**: User A creates `/leaderboard/userA` with `ownerId: "userB"`.
5. **Shadow / Ghost Field**: User A writes `{ ..., isChampion: true }` or `{ ..., email: "leak@x.com" }`.
6. **ID Poisoning**: User A writes to `/leaderboard/bad$id!with*spaces` or a 200-char ID.
7. **Name Poisoning (Oversize)**: User A writes `displayName` of 100 chars.
8. **Negative Playtime**: User A writes `totalPlayTime: -500`.
9. **Playtime Rollback**: User A updates `totalPlayTime` from `1200` down to `10`.
10. **Playtime Teleport Cheat**: User A updates `totalPlayTime` from `100` to `999999`.
11. **Client Timestamp Spoof**: User A passes a hardcoded past/future `updatedAt` instead of `serverTimestamp()`.
12. **Oversized Scrape Query**: Client executes `list` on `/leaderboard` with `limit(500)` or queries `isPublic == false`.
