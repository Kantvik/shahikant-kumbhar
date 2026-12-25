"use client";

import type { LocalHistoryEntry } from "./types";

const DB_NAME = "gate_cbt_mock_platform";
const DB_VERSION = 1;
const STORE_HISTORY = "attempt_history";
const STORE_DRAFTS = "attempt_drafts";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        const store = db.createObjectStore(STORE_HISTORY, { keyPath: "attemptId" });
        store.createIndex("by_date", "submittedAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, { keyPath: "attemptId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
  });
}

export async function saveHistoryEntry(entry: LocalHistoryEntry): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, "readwrite");
      tx.objectStore(STORE_HISTORY).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (err) {
    console.warn("Could not save history to IndexedDB:", err);
  }
}

export async function getAllHistoryEntries(): Promise<LocalHistoryEntry[]> {
  try {
    const db = await openDB();
    const items = await new Promise<LocalHistoryEntry[]>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, "readonly");
      const req = tx.objectStore(STORE_HISTORY).getAll();
      req.onsuccess = () => resolve((req.result as LocalHistoryEntry[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return items.sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function getHistoryEntry(attemptId: string): Promise<LocalHistoryEntry | null> {
  try {
    const db = await openDB();
    const item = await new Promise<LocalHistoryEntry | null>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, "readonly");
      const req = tx.objectStore(STORE_HISTORY).get(attemptId);
      req.onsuccess = () => resolve((req.result as LocalHistoryEntry) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return item;
  } catch {
    return null;
  }
}

export async function deleteHistoryEntry(attemptId: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_HISTORY, "readwrite");
    tx.objectStore(STORE_HISTORY).delete(attemptId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function clearAllHistory(): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_HISTORY, "readwrite");
    tx.objectStore(STORE_HISTORY).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export interface AttemptDraftBackup {
  attemptId: string;
  testId: string;
  expiresAt: string;
  currentQuestion: number;
  responses: Record<string, unknown>;
  updatedAt: string;
}

export async function saveAttemptDraft(draft: AttemptDraftBackup): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, "readwrite");
      tx.objectStore(STORE_DRAFTS).put(draft);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB draft backup failures silently
  }
}

export async function getAttemptDraft(attemptId: string): Promise<AttemptDraftBackup | null> {
  try {
    const db = await openDB();
    const item = await new Promise<AttemptDraftBackup | null>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, "readonly");
      const req = tx.objectStore(STORE_DRAFTS).get(attemptId);
      req.onsuccess = () => resolve((req.result as AttemptDraftBackup) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return item;
  } catch {
    return null;
  }
}

export async function deleteAttemptDraft(attemptId: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, "readwrite");
      tx.objectStore(STORE_DRAFTS).delete(attemptId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}
