/**
 * Shivam Kumar Portfolio — Firebase Auth & Firestore Cloud Client (ES Module)
 *
 * Uses Firebase Web SDK v11 (zero build step, works directly on Render Static Site
 * and GitHub Pages).
 *  - Public visitors: read /portfolio/main (instant live updates across all devices)
 *    and submit validated messages to /messages (write-only dropbox).
 *  - Admin owner (Google Sign-In, verified email sk9934155716@gmail.com):
 *    edits auto-sync to /portfolio/main and Contact Inbox streams live via onSnapshot.
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const OWNER_EMAIL = 'sk9934155716@gmail.com';
const PORTFOLIO_DOC_PATH = 'portfolio/main';
const MESSAGES_COL = 'messages';

// Public Firebase Web SDK config (non-secret client identifiers; security is enforced by firestore.rules)
const FALLBACK_CONFIG = {
  apiKey: 'AIzaSyBuljVBphN9JlpCTQlYbzazAslNGcLJ8g4',
  appId: '1:99963922151:web:7c7638f245586fff42e442',
  authDomain: 'master-oasis-g3zd3.firebaseapp.com',
  messagingSenderId: '99963922151',
  projectId: 'master-oasis-g3zd3',
  projectNumber: '99963922151',
  storageBucket: 'master-oasis-g3zd3.firebasestorage.app',
  version: '2',
  firestoreDatabaseId: 'shivam-portfolio-db'
};

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

let app = null;
let auth = null;
let db = null;
let currentUser = null;
let messagesUnsub = null;
let saveTimer = null;
let cloudMessages = [];
let syncStatus = 'initializing'; // 'initializing' | 'ready' | 'saving' | 'saved' | 'error' | 'signed-out'
let lastSyncError = '';
let authResolved = false;

const authListeners = new Set();

function isVerifiedOwner(user) {
  return Boolean(
    user &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === OWNER_EMAIL &&
      user.emailVerified === true
  );
}

function handleFirestoreError(error, operationType, path) {
  const u = auth ? auth.currentUser : null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null,
      isAnonymous: u ? u.isAnonymous : null,
      tenantId: u ? u.tenantId : null,
      providerInfo:
        u && Array.isArray(u.providerData)
          ? u.providerData.map((p) => ({ providerId: p.providerId, email: p.email }))
          : []
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return new Error(JSON.stringify(errInfo));
}

function emitState() {
  const payload = {
    user: currentUser,
    isAdmin: isVerifiedOwner(currentUser),
    authResolved,
    syncStatus,
    lastSyncError,
    ownerEmail: OWNER_EMAIL
  };
  authListeners.forEach((fn) => {
    try {
      fn(payload);
    } catch {
      // ignore subscriber error
    }
  });
}

function sanitizeSettingsForFirestore(rawSettings) {
  const s = rawSettings || {};
  const theme = s.theme === 'light' ? 'light' : 'dark';
  const validAccents = ['copper', 'sage', 'cobalt', 'crimson'];
  const accent = validAccents.includes(s.accent) ? s.accent : 'copper';
  const vis = s.sectionVisibility || {};
  return {
    theme,
    accent,
    cursorEffects: s.cursorEffects !== false,
    resumePdfUrl: String(s.resumePdfUrl || '').slice(0, 2048),
    sectionVisibility: {
      projects: vis.projects !== false,
      experience: vis.experience !== false,
      education: vis.education !== false,
      dsa: vis.dsa !== false,
      skills: vis.skills !== false,
      contact: vis.contact !== false
    }
  };
}

function buildPortfolioPayload(state, uid) {
  return {
    settings: sanitizeSettingsForFirestore(state.settings),
    profile: state.profile,
    projects: Array.isArray(state.projects) ? state.projects : [],
    experience: Array.isArray(state.experience) ? state.experience : [],
    education: Array.isArray(state.education) ? state.education : [],
    competitiveProgramming: state.competitiveProgramming || {},
    skills: Array.isArray(state.skills) ? state.skills : [],
    updatedAt: serverTimestamp(),
    updatedBy: uid
  };
}

async function loadConfig() {
  try {
    const res = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json && json.projectId && json.apiKey) return json;
    }
  } catch {
    // use fallback config
  }
  return FALLBACK_CONFIG;
}

async function loadPublicPortfolio() {
  if (!db) return;
  try {
    const snap = await getDoc(doc(db, 'portfolio', 'main'));
    if (snap.exists() && window.PortfolioStore) {
      const cloud = snap.data();
      // Keep public visitor's local theme choice intact if already toggled locally
      let localTheme = null;
      try {
        localTheme = window.localStorage.getItem('shivam_visitor_theme');
      } catch {
        // ignore storage restrictions
      }
      window.PortfolioStore.applyCloudPortfolio(cloud, localTheme);
    }
  } catch (err) {
    // Log structured error without blocking the static default portfolio
    handleFirestoreError(err, OperationType.GET, PORTFOLIO_DOC_PATH);
  }
}

function detachMessagesListener() {
  if (messagesUnsub) {
    messagesUnsub();
    messagesUnsub = null;
  }
}

function attachMessagesListener() {
  detachMessagesListener();
  if (!db || !isVerifiedOwner(currentUser)) return;

  const q = query(
    collection(db, MESSAGES_COL),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  messagesUnsub = onSnapshot(
    q,
    (snap) => {
      cloudMessages = snap.docs.map((d) => {
        const data = d.data();
        const createdIso =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString();
        return {
          id: d.id,
          name: data.name || '',
          email: data.email || '',
          subject: data.subject || '',
          body: data.body || '',
          read: Boolean(data.read),
          createdAt: createdIso
        };
      });
      if (window.PortfolioStore) {
        window.PortfolioStore.setCloudMessages(cloudMessages);
      }
    },
    (err) => {
      const wrapped = handleFirestoreError(err, OperationType.LIST, MESSAGES_COL);
      lastSyncError = wrapped.message;
      syncStatus = 'error';
      emitState();
    }
  );
}

async function ensureSeededForOwner() {
  if (!db || !isVerifiedOwner(currentUser) || !window.PortfolioStore) return;
  try {
    const ref = doc(db, 'portfolio', 'main');
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await savePortfolioNow();
    } else {
      window.PortfolioStore.applyCloudPortfolio(snap.data(), null);
      syncStatus = 'saved';
      lastSyncError = '';
      emitState();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, PORTFOLIO_DOC_PATH);
    syncStatus = 'error';
    lastSyncError = err instanceof Error ? err.message : String(err);
    emitState();
  }
}

async function savePortfolioNow() {
  if (!db || !isVerifiedOwner(currentUser) || !window.PortfolioStore) return false;
  syncStatus = 'saving';
  lastSyncError = '';
  emitState();
  try {
    const payload = buildPortfolioPayload(window.PortfolioStore.get(), currentUser.uid);
    await setDoc(doc(db, 'portfolio', 'main'), payload);
    syncStatus = 'saved';
    lastSyncError = '';
    emitState();
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    handleFirestoreError(err, OperationType.WRITE, PORTFOLIO_DOC_PATH);
    syncStatus = 'error';
    lastSyncError = msg.includes('exceeds the maximum allowed size')
      ? 'Document too large (use asset URLs instead of huge uploaded images).'
      : 'Could not save to Firestore — check rules or connection.';
    emitState();
    return false;
  }
}

function scheduleSave() {
  if (!isVerifiedOwner(currentUser)) return;
  syncStatus = 'saving';
  emitState();
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    savePortfolioNow();
  }, 550);
}

async function submitContactMessage({ name, email, subject, body }) {
  if (!db) throw new Error('Cloud database is still initializing. Please try again.');
  const cleanName = String(name || '').trim().slice(0, 120);
  const cleanEmail = String(email || '').trim().slice(0, 254);
  const cleanSubject = String(subject || '').trim().slice(0, 200);
  const cleanBody = String(body || '').trim().slice(0, 5000);
  const emailRegex = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

  if (!cleanName || !cleanEmail || !cleanSubject || !cleanBody) {
    throw new Error('Please fill in all fields.');
  }
  if (!emailRegex.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  try {
    await addDoc(collection(db, MESSAGES_COL), {
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      body: cleanBody,
      read: false,
      createdAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    throw handleFirestoreError(err, OperationType.CREATE, MESSAGES_COL);
  }
}

async function toggleMessageRead(id, nextRead) {
  if (!db || !isVerifiedOwner(currentUser)) return false;
  try {
    await updateDoc(doc(db, MESSAGES_COL, id), { read: Boolean(nextRead) });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${MESSAGES_COL}/${id}`);
    return false;
  }
}

async function deleteMessage(id) {
  if (!db || !isVerifiedOwner(currentUser)) return false;
  try {
    await deleteDoc(doc(db, MESSAGES_COL, id));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${MESSAGES_COL}/${id}`);
    return false;
  }
}

function getStandaloneUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') url.hostname = 'localhost';
  return url.toString();
}

function isEmbeddedFrame() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function signInAdmin() {
  // Normalize 127.0.0.1 -> localhost (Firebase Auth pre-authorizes localhost, not numeric IPv4)
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { redirected: true };
  }
  if (!auth) return { ok: false, code: 'not-ready', message: 'Auth is still initializing.' };
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const res = await signInWithPopup(auth, provider);
    return { ok: true, user: res.user };
  } catch (err) {
    const code = err && err.code ? err.code : 'unknown';
    return {
      ok: false,
      code,
      standaloneUrl: getStandaloneUrl(),
      message: err instanceof Error ? err.message : String(err)
    };
  }
}

async function signOutAdmin() {
  detachMessagesListener();
  if (auth) await signOut(auth);
  currentUser = null;
  cloudMessages = [];
  syncStatus = 'signed-out';
  if (window.PortfolioStore) {
    window.PortfolioStore.setCloudMessages([]);
  }
  emitState();
}

async function init() {
  const config = await loadConfig();
  app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app, config.firestoreDatabaseId || 'shivam-portfolio-db');

  // Load latest public portfolio immediately for all visitors
  await loadPublicPortfolio();

  onAuthStateChanged(auth, async (user) => {
    currentUser = user || null;
    authResolved = true;
    detachMessagesListener();

    if (isVerifiedOwner(user)) {
      syncStatus = 'ready';
      emitState();
      await ensureSeededForOwner();
      attachMessagesListener();
    } else {
      syncStatus = 'signed-out';
      if (window.PortfolioStore) {
        window.PortfolioStore.setCloudMessages([]);
      }
      emitState();
    }
  });
}

window.FirebasePortfolio = {
  ownerEmail: OWNER_EMAIL,
  getState: () => ({
    user: currentUser,
    isAdmin: isVerifiedOwner(currentUser),
    authResolved,
    syncStatus,
    lastSyncError,
    ownerEmail: OWNER_EMAIL,
    isEmbedded: isEmbeddedFrame(),
    standaloneUrl: getStandaloneUrl()
  }),
  subscribe: (fn) => {
    authListeners.add(fn);
    return () => authListeners.delete(fn);
  },
  signInAdmin,
  signOutAdmin,
  scheduleSave,
  savePortfolioNow,
  submitContactMessage,
  toggleMessageRead,
  deleteMessage
};

init().catch((err) => {
  console.error('Firebase init failed:', err);
  authResolved = true;
  syncStatus = 'error';
  lastSyncError = err instanceof Error ? err.message : String(err);
  emitState();
});
