// Paste your Firebase web app config here (Firebase console → Project settings →
// Your apps → Web app → SDK setup and configuration → Config).
// These web keys are not secrets; access is controlled by firestore.rules.
// While apiKey still says REPLACE_ME the app runs in local DEMO mode.
export const firebaseConfig = {
  apiKey: "AIzaSyARR04Dh-XfR4-PPLqqJrES-3eZYfM5UFA",
  authDomain: "chw-future.firebaseapp.com",
  projectId: "chw-future",
  storageBucket: "chw-future.firebasestorage.app",
  messagingSenderId: "196082294715",
  appId: "1:196082294715:web:f7449c5d264de5eb826e9e"
};

// Google accounts allowed into the facilitator console.
// Keep this list in sync with isAdmin() in firestore.rules.
export const ADMIN_EMAILS = ['john@drvoz.com', 'javoz@uic.edu', 'elitzsey@uic.edu', 'simjockey@gmail.com'];

export const isConfigured = () => !String(firebaseConfig.apiKey).includes('REPLACE');
