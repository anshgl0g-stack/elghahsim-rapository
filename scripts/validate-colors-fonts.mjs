#!/usr/bin/env node
// Strict Color & Font Validation for Elghashim ML Learn

import fs from 'fs';
import path from 'path';

const scriptDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const css = fs.readFileSync(path.join(scriptDir, '..', 'src', 'styles', 'index.css'), 'utf-8');

console.log('═══════════════════════════════════');
console.log('🔍 STRICT COLOR & FONT VALIDATION');
console.log('═══════════════════════════════════\n');

// --- Colors ---
console.log('\n🎨 Validating Color Scheme...\n');

const bgPrimaryMatch = css.match(/--bg-primary:\s*#([0-9a-fA-F]{6})/);
if (bgPrimaryMatch) {
  const color = bgPrimaryMatch[1].toLowerCase();
  if (color === '000000') console.log('✅ PASS: Primary background is pure black (#000000)');
  else console.error('❌ ERROR: Primary background is NOT black: #' + color + ' (expected #000000)');
} else console.error('❌ ERROR: Missing --bg-primary variable');

const bgVars = css.match(/--bg-\w+:\s*#([0-9a-fA-F]{6})/g) || [];
bgVars.forEach(v => {
  const color = v.match(/#([0-9a-fA-F]{6})/)[1].toLowerCase();
  const r = parseInt(color.substr(0,2), 16);
  const g = parseInt(color.substr(2,2), 16);
  const b = parseInt(color.substr(4,2), 16);
  const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
  if (luminance > 0.15) console.warn('⚠️  WARNING: Background may be too light: ' + v + ' (luminance: ' + luminance.toFixed(2) + ')');
  else console.log('✅ PASS: Dark background OK: ' + v);
});

const textVars = css.match(/--text-\w+:\s*#([0-9a-fA-F]{6})/g) || [];
textVars.forEach(v => {
  const color = v.match(/#([0-9a-fA-F]{6})/)[1].toLowerCase();
  const r = parseInt(color.substr(0,2), 16);
  const g = parseInt(color.substr(2,2), 16);
  const b = parseInt(color.substr(4,2), 16);
  const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
  if (luminance < 0.7) console.warn('⚠️  WARNING: Text may be too dark: ' + v + ' (luminance: ' + luminance.toFixed(2) + ')');
  else console.log('✅ PASS: Light text OK: ' + v);
});

const accentMatch = css.match(/--accent:\s*#([0-9a-fA-F]{6})/);
if (accentMatch) {
  const color = accentMatch[1].toLowerCase();
  const r = parseInt(color.substr(0,2), 16);
  const g = parseInt(color.substr(2,2), 16);
  const b = parseInt(color.substr(4,2), 16);
  const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
  if (luminance > 0.3 && luminance < 0.8) console.log('✅ PASS: Accent has good contrast on black: #' + color);
  else console.warn('⚠️  WARNING: Accent contrast issue on black: #' + color + ' (luminance: ' + luminance.toFixed(2) + ')');
}

const lightLeaks = css.match(/#[0-9a-fA-F]{6}/g) || [];
const lightColors = ['ffffff', 'f5f5f5', 'f0f0f0', 'e8e8e8', 'e0e0e0'];
lightLeaks.forEach(color => {
  const hex = color.replace('#', '').toLowerCase();
  if (lightColors.includes(hex)) {
    const idx = css.indexOf(color);
    const beforeLight = css.lastIndexOf('[data-theme="light"]', idx);
    const afterLight = css.indexOf('}', idx);
    if (beforeLight === -1 || (afterLight !== -1 && beforeLight > afterLight)) {
      console.warn('⚠️  WARNING: Potential light color leak in dark mode: ' + color);
    }
  }
});

// --- Fonts ---
console.log('\n🔤 Validating Fonts...\n');

const fontArMatch = css.match(/--font-ar:\s*['"]([^'"]+)['"]/);
const fontEnMatch = css.match(/--font-en:\s*['"]([^'"]+)['"]/);
if (fontArMatch) console.log('✅ PASS: Arabic font defined: ' + fontArMatch[1]); else console.error('❌ ERROR: Missing --font-ar variable');
if (fontEnMatch) console.log('✅ PASS: English font defined: ' + fontEnMatch[1]); else console.error('❌ ERROR: Missing --font-en variable');

if (css.includes('font-family: var(--font-ar)')) console.log('✅ PASS: Arabic font applied to body'); else console.warn('⚠️  WARNING: Arabic font not on body');
if (css.includes('font-family: var(--font-en)')) console.log('✅ PASS: English font applied for LTR'); else console.warn('⚠️  WARNING: English font not for LTR');

const hardcodedFonts = css.match(/font-family:\s*[^;var]+/g) || [];
hardcodedFonts.forEach(f => { if (!f.includes('var(')) console.warn('⚠️  WARNING: Hardcoded font-family: ' + f.trim()); });

// --- Contrast ---
console.log('\n📊 Validating Contrast Ratios...\n');

function getLum(hex) {
  const r = parseInt(hex.substr(0,2), 16) / 255;
  const g = parseInt(hex.substr(2,2), 16) / 255;
  const b = parseInt(hex.substr(4,2), 16) / 255;
  const srgb = [r, g, b].map(c => c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4));
  return 0.2126*srgb[0] + 0.7152*srgb[1] + 0.0722*srgb[2];
}
function getContrast(bg, fg) {
  const L1 = getLum(bg), L2 = getLum(fg);
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
}

const contrasts = [
  { bg: '000000', fg: 'ffffff', name: 'White on Black' },
  { bg: '000000', fg: 'b3b3b3', name: 'Secondary Text on Black' },
  { bg: '000000', fg: '808080', name: 'Muted Text on Black' },
  { bg: '0d0d0d', fg: 'ffffff', name: 'White on Card' },
  { bg: '1a1a1a', fg: 'b3b3b3', name: 'Secondary on Hover' },
];

console.log('\n📊 Validating Contrast Ratios...\n');
contrasts.forEach(c => {
  const ratio = getContrast(c.bg, c.fg);
  if (ratio >= 4.5) console.log('✅ PASS: ' + c.name + ': ' + ratio.toFixed(2) + ':1 (WCAG AA ✅)');
  else if (ratio >= 3) console.warn('⚠️  WARNING: ' + c.name + ': ' + ratio.toFixed(2) + ':1 (WCAG AA Large only ⚠️)');
  else console.error('❌ ERROR: ' + c.name + ': ' + ratio.toFixed(2) + ':1 (FAILS WCAG AA ❌)');
});

console.log('\n═══════════════════════════════════');
console.log('📊 Validation Complete');
console.log('═══════════════════════════════════\n');