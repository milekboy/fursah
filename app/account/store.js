import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { io } from "next/cache";
import { cookies } from "next/headers";

const derive = promisify(scrypt);
const cookieName = "fursah-session";
const lifetime = 60 * 60 * 24 * 14;
const hash = value => createHash("sha256").update(value).digest("hex");

function database() {
  const directory = process.env.FURSAH_DATA_DIR || path.join(process.cwd(), ".fursah-data");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path.join(directory, "store.sqlite"));
  db.exec(`
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      digest TEXT PRIMARY KEY, customer INTEGER NOT NULL REFERENCES customers(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (address TEXT PRIMARY KEY, start INTEGER, count INTEGER);
  `);
  // Customers created before the name fields were added can still sign in.
  if (db.prepare("PRAGMA user_version").get().user_version === 0) {
    try {
      db.exec("BEGIN IMMEDIATE");
      if (db.prepare("PRAGMA user_version").get().user_version === 0) {
        db.exec(`
          ALTER TABLE customers ADD COLUMN first_name TEXT;
          ALTER TABLE customers ADD COLUMN last_name TEXT;
          PRAGMA user_version = 1;
        `);
      }
      db.exec("COMMIT");
    } catch (error) {
      if (db.isTransaction) db.exec("ROLLBACK");
      db.close();
      throw error;
    }
  }
  return db;
}

export async function currentCustomer() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  await io();
  const db = database();
  try {
    return db.prepare("SELECT email, first_name AS firstName, last_name AS lastName FROM customers JOIN sessions ON customer = customers.id WHERE digest = ? AND expires > ?")
      .get(hash(token), Date.now()) ?? null;
  } finally {
    db.close();
  }
}

export async function authenticate(email, password, names) {
  const jar = await cookies();
  const db = database();
  try {
    const now = Date.now();
    db.prepare("DELETE FROM attempts WHERE start < ?").run(now - 600000);
    const { count } = db.prepare(`INSERT INTO attempts VALUES (?, ?, 1)
      ON CONFLICT(address) DO UPDATE SET count=count+1 RETURNING count`).get(hash(email), now);
    if (count > 8) return "Please try again in 10 minutes.";

    const record = db.prepare("SELECT * FROM customers WHERE email = ?").get(email);
    const salt = record?.salt ?? randomBytes(16).toString("hex");
    const key = await derive(password, salt, 64, { N: 32768, maxmem: 64 * 1024 * 1024 });
    let id;
    if (names) {
      const result = db.prepare(`
        INSERT OR IGNORE INTO customers (email, salt, password_hash, first_name, last_name)
        VALUES (?, ?, ?, ?, ?)
      `).run(email, salt, key, names.firstName, names.lastName);
      if (!result.changes) return "Unable to create this account. Try signing in.";
      id = result.lastInsertRowid;
    } else {
      if (!record || !timingSafeEqual(record.password_hash, key)) return "Check your email and password.";
      id = record.id;
    }
    const token = randomBytes(32).toString("hex");
    db.prepare("DELETE FROM attempts WHERE address = ?").run(hash(email));
    db.prepare("DELETE FROM sessions WHERE expires <= ? OR digest = ?").run(now, hash(jar.get(cookieName)?.value || ""));
    db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(hash(token), id, now + lifetime * 1000);
    jar.set(cookieName, token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
      maxAge: lifetime, path: "/",
    });
    return "";
  } finally {
    db.close();
  }
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) {
    const db = database();
    try { db.prepare("DELETE FROM sessions WHERE digest = ?").run(hash(token)); }
    finally { db.close(); }
  }
  jar.delete(cookieName);
}
