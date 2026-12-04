// Creates / refreshes the Android project from the web files. Safe to run repeatedly.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const run = (cmd) => { console.log('> ' + cmd); execSync(cmd, { stdio: 'inherit' }); };

run('node build-web.mjs');
if (!existsSync('android')) run('npx cap add android');

// Icon + splash: generated only if you have put your artwork in assets/
if (existsSync('assets/icon-only.png') || existsSync('assets/icon-foreground.png')) {
  run('npx capacitor-assets generate --android');
}

run('npx cap sync android');

// Version: package.json "version" -> versionName; versionCode from it (or APP_VERSION_CODE, e.g. CI run number)
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const [maj, min, pat] = version.split('.').map((n) => parseInt(n, 10) || 0);
const code = process.env.APP_VERSION_CODE || String(maj * 10000 + min * 100 + pat);
const gradle = 'android/app/build.gradle';
let g = readFileSync(gradle, 'utf8');
g = g.replace(/versionCode\s+\d+/, `versionCode ${code}`).replace(/versionName\s+"[^"]*"/, `versionName "${version}"`);
writeFileSync(gradle, g);
console.log(`Android project ready (version ${version}, code ${code})`);
