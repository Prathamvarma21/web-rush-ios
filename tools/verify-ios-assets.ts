/**
 * Verifies that all 41 primary PNG assets, 2 bitmap fonts, 12 WAV audio files,
 * and an opaque 1024x1024 AppIcon are staged in Capacitor iOS (and optionally
 * inside a compiled .app bundle via --app <path>).
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ASSET_MANIFEST, AUDIO_MANIFEST } from '../src/game/config/assetManifest';
import { decodePNG } from './lib/png';

const ROOT = resolve(import.meta.dirname, '..');

const expectedRelPaths = [
  ...ASSET_MANIFEST.map((a) => a.path),
  ...AUDIO_MANIFEST.map((a) => a.path),
  'assets/ui/font.png',
  'assets/ui/font.xml',
  'assets/ui/font_big.png',
  'assets/ui/font_big.xml',
];

function verifyDir(baseDir: string, label: string): void {
  const missing: string[] = [];
  for (const rel of expectedRelPaths) {
    if (!existsSync(resolve(baseDir, rel))) {
      missing.push(rel);
    }
  }
  if (missing.length > 0) {
    console.error(`Missing ${missing.length} assets in ${label}:\n` + missing.join('\n'));
    process.exit(1);
  }
  console.log(
    `Verified ${ASSET_MANIFEST.length} primary PNG assets, 2 bitmap fonts, and ${AUDIO_MANIFEST.length} audio files in ${label}.`,
  );
}

// 1. Verify synced ios/App/App/public
verifyDir(resolve(ROOT, 'ios/App/App/public'), 'ios/App/App/public');

// 2. Verify iOS AppIcon is 1024x1024 with ZERO transparent pixels
const iconPath = resolve(ROOT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
if (!existsSync(iconPath)) {
  console.error(`Missing iOS AppIcon at ${iconPath}`);
  process.exit(1);
}
const decodedIcon = decodePNG(readFileSync(iconPath));
if (decodedIcon.width !== 1024 || decodedIcon.height !== 1024) {
  console.error(`Expected 1024x1024 AppIcon, got ${decodedIcon.width}x${decodedIcon.height}`);
  process.exit(1);
}
for (let i = 3; i < decodedIcon.rgba.length; i += 4) {
  if (decodedIcon.rgba[i] !== 255) {
    console.error('iOS AppIcon contains transparency; App Store icons must be strictly opaque.');
    process.exit(1);
  }
}
console.log('Verified opaque 1024x1024 iOS AppIcon (zero transparency).');

// 3. Optionally verify compiled .app bundle
const appFlag = process.argv.indexOf('--app');
if (appFlag !== -1 && process.argv[appFlag + 1]) {
  const appPublic = resolve(ROOT, process.argv[appFlag + 1], 'public');
  verifyDir(appPublic, appPublic);
}
