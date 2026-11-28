import { MongoClient, Db, GridFSBucket } from 'mongodb';

// ── Database URI resolution ───────────────────────────────────────────────────
// Priority:
//   1. MONGODB_URI_DEV  — explicit dev/local cluster (required for local work)
//   2. MONGODB_URI      — production URI (set only via hosting secret manager)
//
// Rules enforced at startup:
//   • If neither variable is set, the server refuses to start.
//   • MONGODB_URI_DEV must NOT point to the production Atlas host.
//   • MONGODB_URI fallback to localhost is intentionally removed to prevent
//     silent connection to the wrong database.
function resolveMongoUri(): string {
  const isProd = process.env['NODE_ENV'] === 'production';
  const devUri = process.env['MONGODB_URI_DEV'];
  const prodUri = process.env['MONGODB_URI'];

  if (!isProd) {
    if (!devUri || devUri === 'REDACTED' || devUri.trim() === '') {
      throw new Error(
        '[MongoDB] MONGODB_URI_DEV must be explicitly configured for local development.\n' +
        '  Refusing to fall back to MONGODB_URI in non-production mode.\n' +
        '  Set MONGODB_URI_DEV in .env (e.g. mongodb://127.0.0.1:27017/yds2026_dev).'
      );
    }
    if (devUri.includes('leqingr.mongodb.net')) {
      throw new Error(
        '[MongoDB] MONGODB_URI_DEV appears to point at the production Atlas cluster. ' +
        'Set it to a local (mongodb://127.0.0.1:27017/yds2026_dev) or a dedicated dev Atlas URI.'
      );
    }
    return devUri;
  }

  if (prodUri && prodUri !== 'REDACTED' && prodUri.trim() !== '') {
    return prodUri;
  }

  throw new Error(
    '[MongoDB] No usable production MONGODB_URI found. Set MONGODB_URI in your hosting provider\'s secret manager.'
  );
}

function resolveMongoDbName(uri: string): string {
  const isProd = process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    const devDbName = process.env['MONGODB_DB_NAME_DEV'];
    if (devDbName && devDbName.trim() !== '') {
      return devDbName.trim();
    }
    try {
      const parsed = new URL(uri);
      const pathDb = parsed.pathname.replace(/^\//, '').trim();
      if (pathDb) {
        return pathDb;
      }
    } catch {
      // ignore URL parse error and fall through
    }
    return process.env['MONGODB_DB_NAME'] || 'yds2026_dev';
  }
  return process.env['MONGODB_DB_NAME'] || 'yds2026';
}

const MONGODB_URI = resolveMongoUri();
const MONGODB_DB_NAME = resolveMongoDbName(MONGODB_URI);
const SUPER_ADMIN_EMAIL = 'nssmjcet@mjcollege.ac.in';

declare global {
  // eslint-disable-next-line no-var
  var _ydsMongoClient: MongoClient | undefined;
  // eslint-disable-next-line no-var
  var _ydsMongoDb: Db | undefined;
  // eslint-disable-next-line no-var
  var _ydsGridFsBucket: GridFSBucket | undefined;
  // eslint-disable-next-line no-var
  var _ydsInitialized: boolean | undefined;
}

export async function getMongoDb(): Promise<Db> {
  if (globalThis._ydsMongoDb && globalThis._ydsInitialized) {
    return globalThis._ydsMongoDb;
  }

  if (!globalThis._ydsMongoClient) {
    const newClient = new MongoClient(MONGODB_URI, {
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
    });
    try {
      await newClient.connect();
      globalThis._ydsMongoClient = newClient;
      // Log connection success without printing the URI (which may contain credentials)
      const isLocal = MONGODB_URI.includes('127.0.0.1') || MONGODB_URI.includes('localhost');
      console.log(`[MongoDB] Connected successfully to ${isLocal ? 'local' : 'remote'} database "${MONGODB_DB_NAME}".`);
    } catch (err: any) {
      globalThis._ydsMongoClient = undefined;
      console.error('[MongoDB] Connection error:', err?.message || err);
      const isLocal = MONGODB_URI.includes('127.0.0.1') || MONGODB_URI.includes('localhost');
      if (isLocal) {
        throw new Error(
          '[MongoDB] Cannot reach local instance. Ensure MongoDB is running:\n' +
          '  docker run -d -p 27017:27017 --name yds-mongo mongo:7'
        );
      }
      throw new Error(`[MongoDB] Database connection failed: ${err?.message || 'Unknown error'}`);
    }
  }

  const db = globalThis._ydsMongoClient.db(MONGODB_DB_NAME);
  globalThis._ydsMongoDb = db;
  globalThis._ydsGridFsBucket = new GridFSBucket(db, { bucketName: 'images' });

  if (!globalThis._ydsInitialized) {
    globalThis._ydsInitialized = true;
    await ensureIndexes(db);
    await seedSuperAdmin(db);
    await seedDevelopers(db);
  }

  return db;
}

export async function getGridFsBucket(): Promise<GridFSBucket> {
  await getMongoDb();
  if (!globalThis._ydsGridFsBucket) throw new Error('GridFS bucket not initialized');
  return globalThis._ydsGridFsBucket;
}

async function ensureIndexes(database: Db): Promise<void> {
  try {
    const col = database.collection('adminUsers');
    await col.createIndex({ email: 1 }, { unique: true });

    const apps = database.collection('applications');
    await apps.createIndex({ applicationId: 1 }, { unique: true });
    await apps.createIndex({ status: 1 });
    await apps.createIndex({ submittedAt: -1 });
    await apps.createIndex({ 'teamLeader.email': 1 });
    await apps.createIndex({ temporaryTeamName: 1 });
    await apps.createIndex({ 'teamLeader.collegeName': 1 });
    await apps.createIndex({ 'teamLeader.fullName': 1 });
    await apps.createIndex({ 'teamLeader.contactNumber': 1 });
    await apps.createIndex({ 'members.fullName': 1 });
    await apps.createIndex({ 'members.email': 1 });
    await apps.createIndex({ 'members.contactNumber': 1 });

    const parties = database.collection('parties');
    await parties.createIndex({ sortOrder: 1 });

    const sponsors = database.collection('sponsors');
    await sponsors.createIndex({ displayOrder: 1 });

    await database.collection('organisers').createIndex({ displayOrder: 1 });
    await database.collection('coOrganisers').createIndex({ displayOrder: 1 });
    await database.collection('developers').createIndex({ displayOrder: 1 });
    await database.collection('auditLogs').createIndex({ timestamp: -1 });
    await database.collection('images.files').createIndex({ 'metadata.sha256': 1 });
  } catch (err) {
    console.warn('[MongoDB] Index creation warning:', err);
  }
}

async function seedSuperAdmin(database: Db): Promise<void> {
  try {
    const col = database.collection('adminUsers');
    const existing = await col.findOne({ email: SUPER_ADMIN_EMAIL });
    if (!existing) {
      await col.insertOne({
        email: SUPER_ADMIN_EMAIL,
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        addedBy: 'system',
        addedAt: new Date().toISOString(),
        firebaseUid: null,
        lastLoginAt: null,
      });
      console.log('[MongoDB] Seeded default super admin:', SUPER_ADMIN_EMAIL);
    }
  } catch (err) {
    console.warn('[MongoDB] Super admin seeding warning:', err);
  }
}

async function seedDevelopers(database: Db): Promise<void> {
  try {
    const col = database.collection('developers');
    const count = await col.countDocuments();
    if (count === 0) {
      const now = new Date().toISOString();
      await col.insertMany([
        {
          name: 'Shaik Adnan Hyder',
          githubUrl: null,
          linkedinUrl: null,
          displayOrder: 1,
          createdAt: now,
          updatedAt: now,
        },
        {
          name: 'Mirza Zohair Ali Baig',
          githubUrl: null,
          linkedinUrl: null,
          displayOrder: 2,
          createdAt: now,
          updatedAt: now,
        },
      ]);
      console.log('[MongoDB] Seeded developer records');
    }
  } catch (err) {
    console.warn('[MongoDB] Developer seeding warning:', err);
  }
}
