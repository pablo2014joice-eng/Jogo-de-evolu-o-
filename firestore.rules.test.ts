// Security rule verification specification for Neon Swarm: Evolution (/leaderboard/{userId}).
// Run against the Firebase Local Emulator with @firebase/rules-unit-testing when configured.

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated create denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email create denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user spoof create denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Mismatched ownerId denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field (isChampion) denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Invalid document ID denied', path: 'leaderboard/bad$id!', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized displayName (>32) denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Negative totalPlayTime denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Playtime rollback update denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Playtime teleport (+999999s) denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Client-spoofed timestamp denied', path: 'leaderboard/userA', expected: 'PERMISSION_DENIED' },
  { name: 'Unbounded list query (>50) denied', path: 'leaderboard', expected: 'PERMISSION_DENIED' },
] as const;
