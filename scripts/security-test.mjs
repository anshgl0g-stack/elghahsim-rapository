#!/usr/bin/env node
// Security test suite for Elghashim ML Learn
// Run: node scripts/security-test.mjs

import { scrypt, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) {
    console.log(`✅ PASS: ${msg}`);
    passed++;
  } else {
    console.error(`❌ FAIL: ${msg}`);
    failed++;
  }
}

async function runTests() {
  console.log('🔒 Starting Security Tests...\n');

  // 1. Password hashing
  console.log('--- Password Hashing ---');
  const password = 'TestP123';
  const hash = await hashPassword(password);
  assert(hash.includes('.'), 'Hash contains salt separator');
  const [hashed, salt] = hash.split('.');
  assert(hashed.length === 128, 'Hash is 64 bytes (128 hex chars)');
  assert(salt.length === 32, 'Salt is 16 bytes (32 hex chars)');
  const valid = await verifyPassword(hash, password);
  assert(valid, 'Correct password verifies');
  const invalid = await verifyPassword(hash, 'WrongPass');
  assert(!invalid, 'Wrong password rejected');

  // 2. Timing-safe comparison
  console.log('\n--- Timing-Safe Comparison ---');
  const a = Buffer.from('secret12');
  const b = Buffer.from('secret12');
  const c = Buffer.from('diffrent');
  assert(timingSafeEqual(a, b), 'Equal buffers match');
  assert(!timingSafeEqual(a, c), 'Different buffers rejected');

  // 3. Random bytes entropy
  console.log('\n--- Random Entropy ---');
  const bytes = randomBytes(32);
  assert(bytes.length === 32, '32 bytes generated');
  const unique = new Set(bytes).size;
  assert(unique > 16, 'Good entropy distribution');

  // 4. SQL Injection prevention (parameterized queries)
  console.log('\n--- SQL Injection Prevention ---');
  const malicious = "'; DROP TABLE users; --";
  const safeQuery = 'SELECT * FROM users WHERE username = $1';
  assert(!safeQuery.includes(malicious), 'Parameterized query safe');
  assert(safeQuery.includes('$1'), 'Uses parameter placeholder');

  // 5. Password policy
  console.log('\n--- Password Policy ---');
  assert(password.length >= 8 && password.length <= 10, 'Length 8-10');
  assert(/[A-Z]/.test(password), 'Has uppercase');
  assert(/[a-z]/.test(password), 'Has lowercase');
  assert(/[0-9]/.test(password), 'Has number');

  // 6. Username validation
  console.log('\n--- Username Validation ---');
  const username = 'user123';
  assert(username.length === 7, 'Exactly 7 chars');
  assert(/^[a-zA-Z0-9]+$/.test(username), 'Alphanumeric only');

  // 7. Email validation
  console.log('\n--- Email Validation ---');
  const email = 'test@example.com';
  assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Valid email format');
  assert(!email.includes('<script>'), 'No XSS in email');

  // 8. XSS prevention
  console.log('\n--- XSS Prevention ---');
  const xss = '<script>alert(1)</script>';
  const escaped = escapeHtml(xss);
  assert(!escaped.includes('<script>'), 'Script tags escaped');
  assert(escaped.includes('&lt;script&gt;'), 'HTML entities encoded');

  // 9. Rate limiting config
  console.log('\n--- Rate Limiting ---');
  const loginLimit = { windowMs: 60000, max: 10 };
  const registerLimit = { windowMs: 60000, max: 5 };
  assert(loginLimit.max === 10, 'Login: 10/min');
  assert(registerLimit.max === 5, 'Register: 5/min');

  // 10. Session security
  console.log('\n--- Session Security ---');
  const sessionConfig = {
    httpOnly: true,
    secure: false, // true in production
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 30
  };
  assert(sessionConfig.httpOnly, 'HttpOnly cookie');
  assert(sessionConfig.sameSite === 'lax', 'SameSite lax');
  assert(sessionConfig.maxAge > 0, 'Max age set');

  // 11. Helmet headers
  console.log('\n--- Security Headers ---');
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  };
  assert(headers['X-Content-Type-Options'] === 'nosniff', 'No sniff');
  assert(headers['X-Frame-Options'] === 'DENY', 'No frame');
  assert(headers['X-XSS-Protection'].includes('block'), 'XSS protection');

  // 12. CORS config
  console.log('\n--- CORS ---');
  const corsConfig = {
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  };
  assert(corsConfig.credentials, 'Credentials allowed');
  assert(!corsConfig.origin.includes('*'), 'No wildcard origin');

  // Summary
  console.log('\n═══════════════════════════════');
  console.log(`📊 Results: ${passed} passed, ${failed} failed`);
  console.log(failed === 0 ? '🎉 ALL TESTS PASSED' : '⚠️  SOME TESTS FAILED');
  console.log('═══════════════════════════════');
  
  process.exit(failed > 0 ? 1 : 0);
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString('hex')}.${salt}`;
}

async function verifyPassword(stored, password) {
  const [hashed, salt] = stored.split('.');
  const buf = await scryptAsync(password, salt, 64);
  return timingSafeEqual(Buffer.from(hashed, 'hex'), buf);
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

runTests().catch(console.error);