# BreezeBox Security Specification

## 1. Data Invariants
1. **Strict Ownership**: A player may read/write only their own `/users/{userId}` document and `/users/{userId}/runs/{runId}` subcollection.
2. **Zero PII Storage**: Email addresses, phone numbers, and raw OAuth metadata are never written to Firestore.
3. **Deterministic Leaderboard Key**: Every `/leaderboards/{entryId}` document must have `entryId == request.auth.uid + '_' + gameId` so one account cannot spoof or spam another account's rows.
4. **Immutable Ownership & Timestamps**: `userId`, `createdAt`, and `gameId` (on runs/leaderboards) cannot change after creation; timestamps must equal `request.time`.
5. **Bounded Payloads**: All strings, badge lists (`<= 30`), numeric scores (`0..1000000`), and `bestScores` keys are strictly bounded against exhaustion attacks.
6. **Verified Accounts**: All writes require `request.auth != null && request.auth.token.email_verified == true`.

## 2. Dirty Dozen Malicious Payloads (All Must Yield PERMISSION_DENIED)
1. **Cross-user profile read**: Authenticated user A reads `/users/userB`.
2. **Cross-user profile write**: Authenticated user A writes `/users/userB`.
3. **Unverified email write**: Authenticated user with `email_verified: false` writes `/users/userA`.
4. **Shadow field injection on profile**: Create `/users/userA` with extra key `"isAdmin": true`.
5. **Oversized displayName**: Update `/users/userA` with `displayName` of 500 characters.
6. **Invalid avatar enum**: Update `/users/userA` with `avatarId: "hacked"`.
7. **Unbounded badge array**: Update `/users/userA` with 50 items in `unlockedBadges`.
8. **Spoofed timestamp**: Create `/users/userA/runs/r1` with client-provided `createdAt` in the past.
9. **Orphan run creation**: Create `/users/userA/runs/r1` with `userId: "userB"` or before `/users/userA` exists.
10. **Leaderboard ID spoofing**: Create `/leaderboards/userB_trivia` as userA with `userId: "userA"`.
11. **Inverted Reflex metric flag**: Create `/leaderboards/userA_trivia` with `isLowerBetter: true`.
12. **Unbounded list scrape**: Query `/leaderboards` with `limit(500)` or without authentication.
