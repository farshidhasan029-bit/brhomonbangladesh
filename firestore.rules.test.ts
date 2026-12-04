/**
 * Phase 0 Dirty Dozen Security Test Matrix for BrhomonBD Firestore Rules.
 * Intended for validation against Firebase Emulator (@firebase/rules-unit-testing)
 * and automated payload-structure verification.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  auth: {
    uid: string;
    email: string;
    email_verified: boolean;
  } | null;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-assigned admin role & verified badge on user profile create',
    collectionPath: 'users/attacker1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'attacker1', email: 'attacker1@example.com', email_verified: true },
    payload: {
      uid: 'attacker1',
      displayName: 'Attacker',
      role: 'admin',
      homeDivision: 'Dhaka',
      verifiedBadge: true,
    },
  },
  {
    id: 2,
    name: 'Email spoofing admin read when email_verified is false',
    collectionPath: 'auditLogs/log-1',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'spoof-uid', email: 'farshidhasan722@gmail.com', email_verified: false },
  },
  {
    id: 3,
    name: 'Non-owner reading another user PII document',
    collectionPath: 'users/victim1/private/info',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'attacker1', email: 'attacker1@example.com', email_verified: true },
  },
  {
    id: 4,
    name: 'Orphaned private PII write without parent /users/{uid}',
    collectionPath: 'users/attacker2/private/info',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'attacker2', email: 'attacker2@example.com', email_verified: true },
    payload: {
      uid: 'attacker2',
      email: 'attacker2@example.com',
      phone: '+8801700000000',
    },
  },
  {
    id: 5,
    name: 'Shadow field & forged Verified TXN auditStatus on stay booking create',
    collectionPath: 'stayBookings/STY-99999',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    payload: {
      id: 'STY-99999',
      userId: 'user1',
      auditStatus: 'Verified TXN',
      ghostDiscount: 9999,
      status: 'Confirmed',
    },
  },
  {
    id: 6,
    name: 'Cross-user booking impersonation (userId mismatch)',
    collectionPath: 'stayBookings/STY-88888',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'attacker1', email: 'attacker1@example.com', email_verified: true },
    payload: {
      id: 'STY-88888',
      userId: 'victim1',
      auditStatus: 'Pending Audit',
      status: 'Confirmed',
    },
  },
  {
    id: 7,
    name: 'Terminal state resurrection on completed guide booking',
    collectionPath: 'guideBookings/GDE-10001',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    payload: { status: 'Requested' },
  },
  {
    id: 8,
    name: 'Self-verified Active tour guide registration bypass',
    collectionPath: 'guides/guide-fake',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'attacker1', email: 'attacker1@example.com', email_verified: true },
    payload: {
      id: 'guide-fake',
      ownerUid: 'attacker1',
      nidVerified: true,
      touristPoliceCleared: true,
      status: 'Active',
    },
  },
  {
    id: 9,
    name: 'Client-forged createdAt timestamp on trip quote',
    collectionPath: 'tripQuotes/QTE-1234',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    payload: {
      id: 'QTE-1234',
      userId: 'user1',
      createdAt: '1999-01-01T00:00:00.000Z',
    },
  },
  {
    id: 10,
    name: 'Document ID poisoning exceeding 128 characters',
    collectionPath: `stayBookings/${'a'.repeat(160)}`,
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
  },
  {
    id: 11,
    name: 'Guide withdrawal spoofing another guide userId',
    collectionPath: 'guideWithdrawals/WDL-12345',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'attacker1', email: 'attacker1@example.com', email_verified: true },
    payload: {
      id: 'WDL-12345',
      userId: 'guideOwner1',
      amountBdt: 5000,
    },
  },
  {
    id: 12,
    name: 'Unfiltered collection scraping on stayBookings',
    collectionPath: 'stayBookings',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
  },
];
