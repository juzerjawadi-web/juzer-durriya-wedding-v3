import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function copyFile(srcRel, destRel) {
  const src = path.join(ROOT, srcRel);
  const dest = path.join(DIST, destRel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDir(srcRel, destRel, filter = () => true) {
  const srcDir = path.join(ROOT, srcRel);
  const destDir = path.join(DIST, destRel);
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const s = path.join(srcRel, entry.name);
    const d = path.join(destRel, entry.name);
    if (entry.isDirectory()) copyDir(s, d, filter);
    else if (filter(entry.name)) copyFile(s, d);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 1. Rewrite index.html paths from ./node_modules/ to ./vendor/
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html
  .replace('./node_modules/lenis/dist/lenis.css', './vendor/lenis/lenis.css')
  .replace('./node_modules/lenis/dist/lenis.min.js', './vendor/lenis/lenis.min.js')
  .replace('./node_modules/three/build/three.module.js', './vendor/three/three.module.js')
  .replace('./node_modules/gsap/index.js', './vendor/gsap/index.js')
  .replace('./node_modules/gsap/ScrollTrigger.js', './vendor/gsap/ScrollTrigger.js');
fs.writeFileSync(path.join(DIST, 'index.html'), html);

// 2. Copy CSS & JS modules
copyFile('styles.css', 'styles.css');
copyDir('js', 'js', (name) => name.endsWith('.js'));

// 3. Copy ONLY the exact runtime vendor files (no source maps, types, or unused plugins)
copyFile('node_modules/three/build/three.module.js', 'vendor/three/three.module.js');
copyFile('node_modules/three/build/three.core.js', 'vendor/three/three.core.js');
for (const f of ['index.js', 'gsap-core.js', 'CSSPlugin.js', 'ScrollTrigger.js', 'Observer.js']) {
  copyFile(`node_modules/gsap/${f}`, `vendor/gsap/${f}`);
}
copyFile('node_modules/lenis/dist/lenis.min.js', 'vendor/lenis/lenis.min.js');
copyFile('node_modules/lenis/dist/lenis.css', 'vendor/lenis/lenis.css');

// 4. Copy ONLY active media assets (excludes unused source MP4s & legacy cover/curtain JPGs)
for (const asset of ['open.mp4', 'open-poster.webp', 'invite.jpg', 'invite-bg.mp4', 'portrait.jpg', 'scratch.jpg', 'scratch-vid.mp4', 'memories-bg.jpg', 'details-bg.png', 'bgm.mp3']) {
  copyFile(`assets/${asset}`, `assets/${asset}`);
}
copyDir('assets/frames', 'assets/frames', (name) => name.endsWith('.webp'));
copyDir('assets/new-pic', 'assets/new-pic', (name) => name.endsWith('.webp') || name.endsWith('.mp4'));

// 5. Write Netlify _headers for fast immutable asset caching + security headers
const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/index.html
  Cache-Control: public, max-age=0, must-revalidate

/styles.css
  Cache-Control: public, max-age=0, must-revalidate

/js/*
  Cache-Control: public, max-age=0, must-revalidate

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/vendor/*
  Cache-Control: public, max-age=31536000, immutable
`;
fs.writeFileSync(path.join(DIST, '_headers'), headers);

console.log('Built Netlify Drop folder at dist/');
