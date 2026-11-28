import { getMongoDb } from './mongo-client';

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN';

export interface VerifiedAdmin {
  uid: string;
  email: string;
  role: AdminRole;
  isSuperAdmin: boolean;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<{ uid: string; email: string }> {
  // Use the server-only env var (no VITE_ prefix).
  // VITE_* variables are injected by Vite into the browser bundle only;
  // they are NOT reliably available via process.env in the Node/Nitro runtime.
  const apiKey = process.env['FIREBASE_API_KEY'] ?? process.env['VITE_FIREBASE_API_KEY'];
  if (!apiKey || apiKey === 'REDACTED') {
    throw new Error(
      'Server configuration error: FIREBASE_API_KEY is not set. ' +
      'Add it to your .env file (see .env.example).'
    );
  }

  const resp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!resp.ok) {
    const errText = await resp.text();
    console.error('[verifyFirebaseIdToken] Identity Toolkit Error:', errText);
    throw new Error(`Firebase token verification failed: ${resp.statusText}`);
  }

  const data = await resp.json();
  if (!data.users || data.users.length === 0) {
    throw new Error('Invalid Firebase token: no user found');
  }

  const user = data.users[0];
  if (!user.localId || !user.email) {
    throw new Error('Firebase token missing uid or email');
  }

  return { uid: user.localId, email: user.email };
}

export async function requireAdminByToken(idToken: string): Promise<VerifiedAdmin> {
  const { uid, email } = await verifyFirebaseIdToken(idToken);
  const cleanEmail = email.trim().toLowerCase();

  const db = await getMongoDb();
  const adminDoc = await db.collection('adminUsers').findOne({ email: cleanEmail });

  if (!adminDoc || adminDoc['status'] !== 'ACTIVE') {
    throw new Error('UNAUTHORIZED: Not an authorized admin');
  }

  if (!adminDoc['firebaseUid']) {
    await db.collection('adminUsers').updateOne(
      { email: cleanEmail },
      { $set: { firebaseUid: uid, lastLoginAt: new Date().toISOString() } },
    );
  } else {
    await db.collection('adminUsers').updateOne(
      { email: cleanEmail },
      { $set: { lastLoginAt: new Date().toISOString() } },
    );
  }

  return {
    uid,
    email: cleanEmail,
    role: adminDoc['role'] as AdminRole,
    isSuperAdmin: adminDoc['role'] === 'SUPER_ADMIN',
  };
}

export async function requireSuperAdminByToken(idToken: string): Promise<VerifiedAdmin> {
  const admin = await requireAdminByToken(idToken);
  if (!admin.isSuperAdmin) {
    throw new Error('FORBIDDEN: Super admin access required');
  }
  return admin;
}
