#!/usr/bin/env node
// Inline build script - creates standalone HTML with embedded assets
// Run: node scripts/inline.mjs

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';
import { resolve, extname, join } from 'path';
import { build } from 'vite';

async function main() {
  console.log('📦 Building production bundle...');
  
  // Build with Vite
  await build({
    configFile: resolve('vite.config.js'),
    mode: 'production',
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      minify: 'esbuild',
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
          manualChunks: undefined
        }
      }
    }
  });

  console.log('✅ Vite build complete');

  // Read generated files
  const distDir = resolve('dist');
  const htmlPath = resolve(distDir, 'index.html');
  let html = readFileSync(htmlPath, 'utf-8');

  // Inline CSS
  const cssFiles = findFiles(distDir, '.css');
  let allCss = '';
  for (const cssFile of cssFiles) {
    const css = readFileSync(cssFile, 'utf-8');
    allCss += css + '\n';
  }

  // Inline JS
  const jsFiles = findFiles(distDir, '.js');
  let allJs = '';
  for (const jsFile of jsFiles) {
    const js = readFileSync(jsFile, 'utf-8');
    allJs += js + '\n';
  }

  // Inline offline lessons
  const offlinePath = resolve('public/offline-lessons.json');
  const offlineData = readFileSync(offlinePath, 'utf-8');

  // Replace links with inline content
  html = html
    .replace(/<link rel="stylesheet" href="[^"]*">/g, '')
    .replace(/<script type="module" src="[^"]*"><\/script>/g, '')
    .replace('</head>', `<style>${allCss}</style></head>`)
    .replace('</body>', `
      <script>
        window.__OFFLINE_DATA__ = ${offlineData};
        window.__OFFLINE_MODE__ = true;
      </script>
      <script>${allJs}</script>
    </body>`);

  // Write standalone HTML
  const outputDir = resolve('dist/standalone');
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  
  const outputPath = resolve(outputDir, 'index.html');
  writeFileSync(outputPath, html);
  
  const size = (html.length / 1024).toFixed(1);
  console.log(`✅ Standalone HTML created: ${outputPath} (${size} KB)`);
  console.log('\n📋 To run offline:');
  console.log('   1. Open dist/standalone/index.html in browser');
  console.log('   2. Works without server - uses localStorage for auth/data');
}

function findFiles(dir, ext) {
  const files = [];
  
  function scan(d) {
    for (const file of readdirSync(d)) {
      const full = join(d, file);
      if (statSync(full).isDirectory()) {
        scan(full);
      } else if (extname(file) === ext) {
        files.push(full);
      }
    }
  }
  
  scan(dir);
  return files;
}

main().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});