// CARGA VARIABLES .env ANTES DE TODO
import "dotenv/config";
import admin from "firebase-admin";
import { readFileSync } from "fs";
import { resolve } from "path";

// URL de tu RTDB (del .env)
const dbURL = process.env.FIREBASE_DB_URL;
if (!dbURL) throw new Error("FIREBASE_DB_URL no seteado");

// Credenciales: usa FIREBASE_CREDENTIALS (si lo pones en .env) o el archivo serviceAccountKey.json
let creds;
if (process.env.FIREBASE_CREDENTIALS && process.env.FIREBASE_CREDENTIALS.trim() !== "") {
  creds = JSON.parse(process.env.FIREBASE_CREDENTIALS);
} else {
  const keyPath = resolve(process.cwd(), "serviceAccountKey.json");
  creds = JSON.parse(readFileSync(keyPath, "utf8"));
}

// Inicializa una sola vez
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(creds),
    databaseURL: dbURL,
  });
}

// Exportá la RTDB ya lista
export const db = admin.database();
export default db;
