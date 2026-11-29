import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  query,
  addDoc,
  updateDoc,
  setDoc,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { createInitialDemoCollections, DEMO_STORE_ID, DEMO_USERS } from './sampleData';
import { SystemUser } from '../types';
import { toDateValue } from './utils';

const TENANT_COLLECTIONS = ['products', 'sales', 'suppliers', 'purchases', 'audit_log', 'settings'];
const DEMO_ROLE_KEY = 'sarisari_demo_role';
const DEMO_DATA_KEY = 'sarisari_demo_data_v1';

type DemoRole = 'owner' | 'cashier';

let activeStoreId: string | null = null;
const listeners = new Set<(storeId: string | null) => void>();

let currentAuthState: { uid: string | null; ready: boolean } = {
  uid: auth.currentUser?.uid ?? null,
  ready: false,
};
const authListeners = new Set<(state: { uid: string | null; ready: boolean }) => void>();

onAuthStateChanged(auth, (user) => {
  currentAuthState = {
    uid: user?.uid ?? null,
    ready: true,
  };
  authListeners.forEach((cb) => cb(currentAuthState));
});

const addAuthListener = (cb: (state: { uid: string | null; ready: boolean }) => void) => {
  authListeners.add(cb);
  return () => {
    authListeners.delete(cb);
  };
};

// Demo Store State & Persistence
let demoCache: Record<string, any[]> | null = null;
const demoStoreListeners = new Set<() => void>();
const demoRoleListeners = new Set<(role: DemoRole | null) => void>();

const loadDemoCollections = (): Record<string, any[]> => {
  if (demoCache) return demoCache;
  try {
    const raw = localStorage.getItem(DEMO_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
        demoCache = parsed;
        return demoCache!;
      }
    }
  } catch {
    // Fallback to initial dataset
  }
  demoCache = createInitialDemoCollections();
  try {
    localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(demoCache));
  } catch {
    // Ignore storage quota errors
  }
  return demoCache;
};

const saveDemoCollections = (next: Record<string, any[]>) => {
  demoCache = next;
  try {
    localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  demoStoreListeners.forEach((cb) => cb());
};

export const getDemoRole = (): DemoRole | null => {
  const val = localStorage.getItem(DEMO_ROLE_KEY);
  return val === 'owner' || val === 'cashier' ? val : null;
};

export const isDemoMode = (): boolean => getDemoRole() !== null;

export const getDemoUser = (): SystemUser | null => {
  const role = getDemoRole();
  return role ? DEMO_USERS[role] : null;
};

export const enterDemoMode = (role: DemoRole = 'owner') => {
  loadDemoCollections();
  localStorage.setItem(DEMO_ROLE_KEY, role);
  setGlobalStoreId(DEMO_STORE_ID);
  demoRoleListeners.forEach((cb) => cb(role));
};

export const exitDemoMode = () => {
  localStorage.removeItem(DEMO_ROLE_KEY);
  setGlobalStoreId(null);
  demoRoleListeners.forEach((cb) => cb(null));
};

export const resetDemoData = () => {
  const fresh = createInitialDemoCollections();
  saveDemoCollections(fresh);
};

export const addDemoRoleListener = (cb: (role: DemoRole | null) => void) => {
  demoRoleListeners.add(cb);
  return () => {
    demoRoleListeners.delete(cb);
  };
};

const normalizeDemoValue = (val: any): any => {
  if (val && typeof val === 'object' && val._methodName === 'serverTimestamp') {
    return new Date().toISOString();
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  return val;
};

const normalizeDemoPayload = (obj: Record<string, any>) => {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = normalizeDemoValue(v);
  }
  return out;
};

const sortDemoCollection = (collectionPath: string, items: any[]) => {
  const copy = [...items];
  if (collectionPath === 'sales' || collectionPath === 'audit_log' || collectionPath === 'purchases') {
    copy.sort((a, b) => toDateValue(b.timestamp).getTime() - toDateValue(a.timestamp).getTime());
  } else if (
    collectionPath === 'products' ||
    collectionPath === 'suppliers' ||
    collectionPath === 'users' ||
    collectionPath === 'customers'
  ) {
    copy.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  }
  return copy;
};

export const getGlobalStoreId = () => activeStoreId;

export const setGlobalStoreId = (storeId: string | null) => {
  activeStoreId = storeId;
  listeners.forEach((cb) => cb(storeId));
};

export const addGlobalStoreIdListener = (cb: (storeId: string | null) => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

const getScopedDocId = (collectionPath: string, docId: string, storeId: string | null) => {
  if (collectionPath === 'settings' && storeId) {
    return `${docId}_${storeId}`;
  }
  return docId;
};

export function useCollection<T>(collectionPath: string, ...queryConstraints: QueryConstraint[]) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storeId, setStoreId] = useState(getGlobalStoreId());
  const [authState, setAuthState] = useState(currentAuthState);
  const [demoRole, setDemoRole] = useState<DemoRole | null>(getDemoRole());

  useEffect(() => {
    const unsub = addGlobalStoreIdListener((id) => {
      setStoreId(id);
    });
    return unsub;
  }, []);

  useEffect(() => {
    setAuthState(currentAuthState);
    const unsub = addAuthListener((state) => {
      setAuthState(state);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = addDemoRoleListener((role) => {
      setDemoRole(role);
    });
    return unsub;
  }, []);

  useEffect(() => {
    // Demo Mode: serve immediately from local reactive demo store
    if (demoRole) {
      const readDemo = () => {
        const all = loadDemoCollections();
        const items = sortDemoCollection(collectionPath, all[collectionPath] || []);
        setData(items as T[]);
        setError(null);
        setLoading(false);
      };
      readDemo();
      demoStoreListeners.add(readDemo);
      return () => {
        demoStoreListeners.delete(readDemo);
      };
    }

    if (!authState.ready || !authState.uid) {
      setData([]);
      setError(null);
      setLoading(!authState.ready);
      return;
    }

    setLoading(true);
    setError(null);
    // Avoid compound queries with multiple fields that trigger Firestore index errors
    const q = query(collection(db, collectionPath), ...queryConstraints);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const result: T[] = [];
        snapshot.forEach((doc) => {
          let id = doc.id;
          const docData = doc.data() as any;

          // Perform multi-tenant scoping on the client side
          if (TENANT_COLLECTIONS.includes(collectionPath) && storeId) {
            if (docData && docData.storeId !== storeId) {
              return; // Skip records from other stores
            }
          }

          if (collectionPath === 'settings' && storeId && id.endsWith(`_${storeId}`)) {
            id = id.replace(`_${storeId}`, '');
          }
          result.push({ id, ...docData } as T);
        });
        setData(result);
        setLoading(false);
      },
      (err) => {
        if (!auth.currentUser) {
          setData([]);
          setLoading(false);
          return;
        }
        console.error(`Collection error [${collectionPath}]:`, err);
        handleFirestoreError(err, OperationType.LIST, collectionPath);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionPath, storeId, authState.ready, authState.uid, demoRole]);

  return { data, loading, error };
}

export const dbService = {
  async list(collectionPath: string) {
    if (isDemoMode()) {
      const all = loadDemoCollections();
      return sortDemoCollection(collectionPath, all[collectionPath] || []);
    }
    try {
      const currentStoreId = getGlobalStoreId();
      const q = collection(db, collectionPath);
      const snap = await getDocs(q);

      return snap.docs
        .filter((doc) => {
          if (TENANT_COLLECTIONS.includes(collectionPath) && currentStoreId) {
            return doc.data().storeId === currentStoreId;
          }
          return true;
        })
        .map((doc) => {
          let id = doc.id;
          if (collectionPath === 'settings' && currentStoreId && id.endsWith(`_${currentStoreId}`)) {
            id = id.replace(`_${currentStoreId}`, '');
          }
          return { id, ...doc.data() };
        });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
      return [];
    }
  },

  async add(collectionPath: string, data: any) {
    if (isDemoMode()) {
      const all = loadDemoCollections();
      const id = `${collectionPath.slice(0, 4)}-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const normalized = normalizeDemoPayload(data);
      const newItem = {
        id,
        ...normalized,
        storeId: DEMO_STORE_ID,
        updatedAt: new Date().toISOString(),
      };
      const next = {
        ...all,
        [collectionPath]: [...(all[collectionPath] || []), newItem],
      };
      saveDemoCollections(next);
      return { id } as any;
    }
    try {
      const currentStoreId = getGlobalStoreId();
      const payload = { ...data };
      if (TENANT_COLLECTIONS.includes(collectionPath) && currentStoreId) {
        payload.storeId = currentStoreId;
      }
      return await addDoc(collection(db, collectionPath), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
    }
  },

  async update(collectionPath: string, id: string, data: any) {
    if (isDemoMode()) {
      const all = loadDemoCollections();
      const normalized = normalizeDemoPayload(data);
      const list = (all[collectionPath] || []).map((item) =>
        item.id === id
          ? { ...item, ...normalized, updatedAt: new Date().toISOString() }
          : item
      );
      saveDemoCollections({ ...all, [collectionPath]: list });
      return;
    }
    try {
      const currentStoreId = getGlobalStoreId();
      const payload = { ...data };
      if (TENANT_COLLECTIONS.includes(collectionPath) && currentStoreId) {
        payload.storeId = currentStoreId;
      }
      const actualDocId = getScopedDocId(collectionPath, id, currentStoreId);
      const docRef = doc(db, collectionPath, actualDocId);
      return await updateDoc(docRef, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${collectionPath}/${id}`);
    }
  },

  async remove(collectionPath: string, id: string) {
    if (isDemoMode()) {
      const all = loadDemoCollections();
      const list = (all[collectionPath] || []).filter((item) => item.id !== id);
      saveDemoCollections({ ...all, [collectionPath]: list });
      return;
    }
    try {
      const currentStoreId = getGlobalStoreId();
      const actualDocId = getScopedDocId(collectionPath, id, currentStoreId);
      return await deleteDoc(doc(db, collectionPath, actualDocId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${collectionPath}/${id}`);
    }
  },

  async set(collectionPath: string, id: string, data: any) {
    if (isDemoMode()) {
      const all = loadDemoCollections();
      const normalized = normalizeDemoPayload(data);
      const existingList = all[collectionPath] || [];
      const exists = existingList.some((item) => item.id === id);
      const nextList = exists
        ? existingList.map((item) =>
            item.id === id
              ? { ...item, ...normalized, updatedAt: new Date().toISOString() }
              : item
          )
        : [
            ...existingList,
            { id, ...normalized, storeId: DEMO_STORE_ID, updatedAt: new Date().toISOString() },
          ];
      saveDemoCollections({ ...all, [collectionPath]: nextList });
      return;
    }
    try {
      const currentStoreId = getGlobalStoreId();
      const payload = { ...data };
      if (TENANT_COLLECTIONS.includes(collectionPath) && currentStoreId) {
        payload.storeId = currentStoreId;
      }
      const actualDocId = getScopedDocId(collectionPath, id, currentStoreId);
      const docRef = doc(db, collectionPath, actualDocId);
      return await setDoc(
        docRef,
        {
          ...payload,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${collectionPath}/${id}`);
    }
  },
};
