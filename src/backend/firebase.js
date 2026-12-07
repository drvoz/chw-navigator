import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, connectAuthEmulator,
} from 'firebase/auth';
import {
  getFirestore, doc, collection, setDoc, updateDoc, addDoc, onSnapshot, connectFirestoreEmulator,
} from 'firebase/firestore';
import { firebaseConfig, ADMIN_EMAILS } from '../config.js';

export function createFirebaseBackend({ emulator = false } = {}) {
  const app = initializeApp(emulator ? { apiKey: 'demo-key', projectId: 'demo-chw-ideas', authDomain: 'localhost' } : firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const K = (code) => doc(db, 'cohorts', code);
  const C = (code, name) => collection(db, 'cohorts', code, name);
  const D = (code, name, id) => doc(db, 'cohorts', code, name, id);
  const asList = (qs) => qs.docs.map((d) => ({ id: d.id, ...d.data() }));
  const asMap = (qs) => Object.fromEntries(qs.docs.map((d) => [d.id, d.data()]));
  const ready = new Promise((res) => { const un = onAuthStateChanged(auth, () => { un(); res(); }); });

  return {
    mode: emulator ? 'emulator' : 'firebase',
    ready,
    user: () => auth.currentUser,
    isAdmin: () => !!auth.currentUser?.email && ADMIN_EMAILS.includes(auth.currentUser.email.toLowerCase()),
    async signInStudent() { await ready; if (!auth.currentUser) await signInAnonymously(auth); return auth.currentUser; },
    async signInAdmin() { await ready; if (!auth.currentUser?.email) await signInWithPopup(auth, new GoogleAuthProvider()); return auth.currentUser; },
    signOut: () => signOut(auth),

    createCohort: (code, data) => setDoc(K(code), { ...data, open: true, createdAt: Date.now() }),
    updateCohort: (code, patch) => updateDoc(K(code), patch),
    watchCohort: (code, cb, err) => onSnapshot(K(code), (d) => cb(d.exists() ? d.data() : null), err),

    savePlay: (code, play) => setDoc(D(code, 'plays', auth.currentUser.uid), { ...play, at: Date.now() }),
    watchPlays: (code, cb) => onSnapshot(C(code, 'plays'), (qs) => cb(asMap(qs))),

    submitIdea: (code, idea) => addDoc(C(code, 'ideas'), { ...idea, at: Date.now() }).then((r) => r.id),
    watchIdeas: (code, cb) => onSnapshot(C(code, 'ideas'), (qs) => cb(asList(qs))),
    setIdeaHidden: (code, id, hidden) => updateDoc(D(code, 'ideas', id), { hidden }),

    saveVotes: (code, ideas) => setDoc(D(code, 'votes', auth.currentUser.uid), { ideas, at: Date.now() }),
    watchVotes: (code, cb) => onSnapshot(C(code, 'votes'), (qs) => cb(asMap(qs))),
  };
}
