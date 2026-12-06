// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// IndexedDB wrapper for offline lesson storage and attempt syncing.

const DB_NAME = 'ml-learn-offline';
const DB_VERSION = 1;
const LESSONS_STORE = 'lessons';
const ATTEMPTS_STORE = 'attempts';

let dbInstance = null;

export function openDB() {
  if (dbInstance) return Promise.resolve(dbInstance);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => { dbInstance = request.result; resolve(dbInstance); };
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(LESSONS_STORE)) {
        const lessonStore = db.createObjectStore(LESSONS_STORE, { keyPath: 'id' });
        lessonStore.createIndex('downloadedAt', 'downloadedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(ATTEMPTS_STORE)) {
        const attemptStore = db.createObjectStore(ATTEMPTS_STORE, { keyPath: 'id', autoIncrement: true });
        attemptStore.createIndex('lessonId', 'lessonId', { unique: false });
        attemptStore.createIndex('synced', 'synced', { unique: false });
      }
    };
  });
}

export async function saveLesson(lesson) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LESSONS_STORE, 'readwrite');
    const store = tx.objectStore(LESSONS_STORE);
    const record = { ...lesson, downloadedAt: new Date().toISOString(), version: lesson.version || 1 };
    const request = store.put(record);
    request.onsuccess = () => resolve(record);
    request.onerror = () => reject(request.error);
  });
}

export async function getLesson(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LESSONS_STORE, 'readonly');
    const store = tx.objectStore(LESSONS_STORE);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteLesson(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LESSONS_STORE, 'readwrite');
    const store = tx.objectStore(LESSONS_STORE);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getAllLessons() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LESSONS_STORE, 'readonly');
    const store = tx.objectStore(LESSONS_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAttempt(attempt) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTEMPTS_STORE, 'readwrite');
    const store = tx.objectStore(ATTEMPTS_STORE);
    const record = { ...attempt, timestamp: new Date().toISOString(), synced: false };
    const request = store.add(record);
    request.onsuccess = () => resolve(record);
    request.onerror = () => reject(request.error);
  });
}

export async function getUnsyncedAttempts() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTEMPTS_STORE, 'readonly');
    const store = tx.objectStore(ATTEMPTS_STORE);
    const index = store.index('synced');
    const request = index.getAll(false);
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function markAttemptsSynced(ids) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTEMPTS_STORE, 'readwrite');
    const store = tx.objectStore(ATTEMPTS_STORE);
    ids.forEach((id) => {
      const request = store.get(id);
      request.onsuccess = () => {
        const record = request.result;
        if (record) { record.synced = true; store.put(record); }
      };
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function isOnline() { return navigator.onLine; }

export function onOnlineChange(callback) {
  const onlineHandler = () => callback(true);
  const offlineHandler = () => callback(false);
  window.addEventListener('online', onlineHandler);
  window.addEventListener('offline', offlineHandler);
  return () => {
    window.removeEventListener('online', onlineHandler);
    window.removeEventListener('offline', offlineHandler);
  };
}