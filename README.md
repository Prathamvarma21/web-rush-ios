# WEB RUSH — City Swing (iOS Edition)

Native iOS Capacitor build of **WEB RUSH — City Swing**, preserving all 41 original pixel-art assets, Matter.js web-swinging physics, procedural city generation, Story Mode (10 levels), Endless City, Time Attack, unlockable skins, chiptune audio, and offline gameplay.

## Project Structure

- `public/assets/` — 41 PNG pixel-art assets, bitmap fonts, and 12 WAV chiptune audio files
- `src/` — Phaser 3 + Matter.js game engine, iOS-hardened `WKWebView` gesture/audio handling (`index.html`, `src/main.ts`, `src/game/systems/AudioManager.ts`), safe-area responsive viewport (`src/game/config/viewport.ts`), and Capacitor bridge (`src/platform/capacitorBridge.ts`)
- `ios/` — Native Capacitor 8 Xcode project (`com.webrush.game`, portrait-locked, `arm64`, Swift Package Manager via `CapApp-SPM`)
- `tools/` — Asset generators, pixel-art verifiers, iOS icon/splash generator (`tools/generate-ios-resources.ts`), and iOS bundle verifier (`tools/verify-ios-assets.ts`)
- `.github/workflows/ios-build.yml` — Automated macOS GitHub Actions workflow compiling an unsigned `arm64` `Web-Rush-iOS.ipa`

## Automated GitHub Actions IPA Build (No Paid Apple Developer Account Required)

Every push to `main` (and manual **Run workflow** dispatch) runs `.github/workflows/ios-build.yml` on `macos-latest`:
1. Installs dependencies (`npm ci`), runs `npm run typecheck` and `npm test`.
2. Builds `dist/`, runs `npx cap sync ios`, and verifies all 41 assets + opaque `1024×1024` `AppIcon` (`npm run ios:verify`).
3. Resolves Swift Package dependencies and builds an unsigned physical-iPhone `arm64` `App.app` bundle (`-sdk iphoneos`).
4. Packages `Payload/App.app` into **`Web-Rush-iOS.ipa`** and uploads it as the **`Web-Rush-iOS-ipa`** GitHub Actions artifact.

## Installing `Web-Rush-iOS.ipa` on Your iPhone

> **Note:** Apple iOS does not allow tapping a downloaded `.ipa` directly in Safari like an Android `.apk`. Use one of the personal installation methods below.

### Option A: Sideload via Sideloadly (Mac or Windows, Free Apple ID)
1. Download **`Web-Rush-iOS.ipa`** from the **Artifacts** section of the GitHub Actions run and unzip it.
2. Install **Sideloadly** on your Mac or Windows PC and connect your iPhone via USB (trust the computer on your iPhone).
3. Drag `Web-Rush-iOS.ipa` into Sideloadly, enter your Apple ID, and click **Start**.
4. On your iPhone, open **Settings -> General -> VPN & Device Management**, tap your Apple ID profile, and tap **Trust**.
5. Launch **Web Rush** from your Home Screen (free Apple ID sideloaded apps remain valid for 7 days before refreshing).

### Option B: Sideload via AltStore (Free Apple ID)
1. Install **AltServer** on your Mac/PC and **AltStore** on your iPhone.
2. Open `Web-Rush-iOS.ipa` inside AltStore on your iPhone (on the same Wi-Fi network as AltServer) to sign and install automatically, with wireless 7-day refreshes.

### Option C: Direct USB Install from Xcode (Mac)
1. Ensure full **Xcode** is installed from the Mac App Store (`sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`).
2. Run `npm run cap:sync && npm run ios:open` to open `ios/App/App.xcodeproj`.
3. Select the **App** target -> **Signing & Capabilities** -> pick your Personal Team (Apple ID).
4. Connect your iPhone via USB, select your device as the run target, and press **Cmd + R** (`Run`).

## Optional Future TestFlight / App Store Distribution (Paid Apple Developer Account)

Do **not** commit certificates, `.p12`, `.mobileprovision`, `.p8` keys, or passwords to Git (all excluded by `.gitignore`). For automated signed TestFlight uploads later:
1. Store your Distribution Certificate (`.p12`), App Store Provisioning Profile (`.mobileprovision`), and App Store Connect API Key (`.p8`) in **GitHub Repository Secrets**.
2. Add an Xcode archive + `xcodebuild -exportArchive` step with a generated `ExportOptions.plist` (`method: app-store-connect`) and `xcrun altool` / `appstoreconnect` upload step in a separate release workflow.

## Verification Scope

- **Automated locally**: TypeScript check (`npm run typecheck`), Vitest unit tests (`npm test`), Vite production build (`npm run build`), Playwright headless Chrome E2E mobile viewport tests (`npm run test:e2e`), and `ios/` asset + opaque AppIcon verification (`npm run ios:verify`).
- **Automated in CI (`macos-latest`)**: Swift Package resolution, `arm64` `iphoneos` Xcode compilation, binary architecture check, and `.ipa` packaging.
- **Physical iPhone testing**: Requires installing the compiled `.ipa` or running from Xcode on a physical iPhone device (browser tests do not substitute for physical `WKWebView` / hardware silent-switch / haptic testing).
