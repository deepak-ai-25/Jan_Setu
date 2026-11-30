import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface JanSetuDB extends DBSchema {
  schemes: {
    key: string;
    value: {
      slug: string;
      data: any;
      updated_at: string;
    };
  };
  action_card_drafts: {
    key: number;
    value: {
      id?: number;
      scheme_id?: number;
      service_name: string;
      data: any;
      created_at: string;
    };
  };
  grievance_drafts: {
    key: number;
    value: {
      id?: number;
      department: string;
      statement: string;
      created_at: string;
    };
  };
  queued_queries: {
    key: number;
    value: {
      id?: number;
      message: string;
      language: string;
      created_at: string;
    };
  };
}

const DB_NAME = 'jan_setu_offline_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<JanSetuDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<JanSetuDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('schemes')) {
          db.createObjectStore('schemes', { keyPath: 'slug' });
        }
        if (!db.objectStoreNames.contains('action_card_drafts')) {
          db.createObjectStore('action_card_drafts', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('grievance_drafts')) {
          db.createObjectStore('grievance_drafts', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('queued_queries')) {
          db.createObjectStore('queued_queries', { keyPath: 'id', autoIncrement: true });
        }
      },
    });
  }
  return dbPromise;
}

export async function cacheSchemesLocally(schemes: any[]) {
  try {
    const db = await getDB();
    const tx = db.transaction('schemes', 'readwrite');
    for (const s of schemes) {
      await tx.store.put({
        slug: s.slug || String(s.id),
        data: s,
        updated_at: new Date().toISOString()
      });
    }
    await tx.done;
  } catch (err) {
    console.warn('Failed to cache schemes offline:', err);
  }
}

export async function getCachedSchemes(): Promise<any[]> {
  try {
    const db = await getDB();
    const records = await db.getAll('schemes');
    return records.map(r => r.data);
  } catch (err) {
    console.warn('Failed to read cached schemes:', err);
    return [];
  }
}

export async function saveOfflineGrievanceDraft(department: string, statement: string) {
  const db = await getDB();
  return await db.add('grievance_drafts', {
    department,
    statement,
    created_at: new Date().toISOString()
  });
}

export async function getOfflineGrievanceDrafts() {
  const db = await getDB();
  return await db.getAll('grievance_drafts');
}

export async function queueOfflineQuery(message: string, language: string) {
  const db = await getDB();
  return await db.add('queued_queries', {
    message,
    language,
    created_at: new Date().toISOString()
  });
}

export async function getQueuedQueries() {
  const db = await getDB();
  return await db.getAll('queued_queries');
}

export async function clearQueuedQuery(id: number) {
  const db = await getDB();
  return await db.delete('queued_queries', id);
}
