/* Which backend the site talks to. These values are public: every visitor's browser gets them, and firestore.rules decides who may do what.
   A build made with NEXT_PUBLIC_EMU=1 talks to the test backend on this computer instead (sh tests/backend.sh). */
export const EMU = process.env.NEXT_PUBLIC_EMU === "1";
export const CONFIG = EMU
  ? { apiKey: "test", authDomain: "demo-lifafa.firebaseapp.com", projectId: "demo-lifafa", appId: "test" }
  : { apiKey: "AIzaSyCGTum9B2xBeu3S8N3JWZvoKbKR-38CFFg", authDomain: "shubh-lifafa.firebaseapp.com", projectId: "shubh-lifafa", appId: "1:57922646426:web:0c36acfda7d6cb0c79ca23" };
/** The database's plain web address, for guests: they send one gift, so their phone doesn't have to load the whole library. */
export const DOCS = `projects/${CONFIG.projectId}/databases/(default)/documents`;
export const REST = `${EMU ? "http://127.0.0.1:8180" : "https://firestore.googleapis.com"}/v1/${DOCS}`;
