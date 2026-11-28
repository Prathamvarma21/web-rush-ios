/**
 * Generates iOS AppIcon (1024x1024 strictly opaque, zero transparency),
 * LaunchScreen splash assets (2732x2732 centered 9:16 portrait pixel art),
 * and PWA icons directly from public/assets/icons/app_icon.png and splash_screen.png.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PixelCanvas, hex } from './lib/pixel';

const ROOT = resolve(import.meta.dirname, '..');
const ICON_SRC = resolve(ROOT, 'public/assets/icons/app_icon.png');
const SPLASH_SRC = resolve(ROOT, 'public/assets/icons/splash_screen.png');

const appIcon = PixelCanvas.load(ICON_SRC);
const splash = PixelCanvas.load(SPLASH_SRC);

// Force 100% opaque alpha on every pixel (App Store validation rejects transparency in AppIcon)
const opaqueIcon = new PixelCanvas(appIcon.w, appIcon.h, hex('#82ced6'));
opaqueIcon.blit(appIcon, 0, 0);
for (let i = 0; i < opaqueIcon.data.length; i++) {
  opaqueIcon.data[i] = (opaqueIcon.data[i] | 0xff) >>> 0;
}

// 1. PWA icons inside public/assets/icons/
opaqueIcon.resize(192, 192).save(resolve(ROOT, 'public/assets/icons/pwa-192.png'));
opaqueIcon.resize(512, 512).save(resolve(ROOT, 'public/assets/icons/pwa-512.png'));

const maskable = new PixelCanvas(512, 512, hex('#82ced6'));
maskable.blit(opaqueIcon.resize(416, 416), 48, 48);
maskable.save(resolve(ROOT, 'public/assets/icons/pwa-maskable-512.png'));

// 2. Native iOS Xcode asset catalog
const appIconSetDir = resolve(ROOT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset');
if (existsSync(appIconSetDir)) {
  opaqueIcon.resize(1024, 1024).save(resolve(appIconSetDir, 'AppIcon-512@2x.png'));
}

const splashSetDir = resolve(ROOT, 'ios/App/App/Assets.xcassets/Splash.imageset');
if (existsSync(splashSetDir)) {
  // Center 9:16 splash (1536x2732) inside 2732x2732 sky-filled square so
  // LaunchScreen.storyboard scaleAspectFill frames the hero on all iPhones
  const square = new PixelCanvas(2732, 2732, hex('#96dbdc'));
  const scaled = splash.resize(1536, 2732);
  square.blit(scaled, Math.floor((2732 - 1536) / 2), 0);

  square.save(resolve(splashSetDir, 'splash-2732x2732.png'));
  square.save(resolve(splashSetDir, 'splash-2732x2732-1.png'));
  square.save(resolve(splashSetDir, 'splash-2732x2732-2.png'));
}

console.log('Generated opaque 1024x1024 iOS AppIcon, iOS Splash imageset, and PWA icons.');
