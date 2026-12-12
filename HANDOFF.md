# Dekap — Project Handoff & Alignment Guide

> Read [PRODUCT.md](./PRODUCT.md) and [DESIGN.md](./DESIGN.md) alongside this file when starting a new session.

## 1. Current Architecture (Expo SDK 58 · Offline-First)

- **Entry & Adaptive Shell:** `App.tsx`
  - Phone (`<768px`): Bottom Tab Bar (4 tabs: `Hari Ini`, `Main`, `Tumbuh`, `Jurnal`).
  - Tablet / Landscape (`>=768px`, iPad & Xiaomi Pad 6): Left Sidebar (`236px`) + 2-column split views + `Mode Siang / Mode Tidur` toggle.
- **State & Local Persistence:** `src/store/DekapContext.tsx` (AsyncStorage key `dekap_offline_v1`).
- **Audio Engine:** `src/hooks/useDekapAudio.ts` (`expo-audio` v58 — NOT legacy `expo-av`).
  - Sleep loops: `assets/audio/sleep-rain.mp3`, `sleep-waves.mp3`, `sleep-lullaby.mp3`.
  - Tactile SFX: `assets/audio/sfx-wood-tap.mp3`, `sfx-chime.mp3`, `sfx-soft-pop.mp3`.
- **Storybook Gouache Artworks:** `assets/storybook/` (`morning`, `sunset`, `night`, `pregnancy`).
- **Design Source Files (ArtCraft Suite):**
  - FigCraft layouts: `design/dekap-full-storybook.figcraft`, `design/dekap-storybook-illustrated.figcraft`, `design/dekap-4-worlds-gouache.figcraft`.
  - VectorCraft SVGs: `design/assets/*.svg` (including `dekap-emblem.svg`).
  - `figcraft-cli` is installed at `~/.local/bin/figcraft-cli` and registered in `~/.gemini/config/mcp_config.json`.

## 2. Device Build & Install Reference

- **Andi's iPhone 15 (Physical):** UDID `00008120-00166CA92E84201E`, Bundle ID `com.andiasrafil.dekap`, Team `3TWGFL8TCV`.
  ```bash
  xcodebuild -workspace ios/Dekap.xcworkspace -scheme Dekap -configuration Release \
    -destination "id=00008120-00166CA92E84201E" -allowProvisioningUpdates build
  xcrun devicectl device install app --device 00008120-00166CA92E84201E ios/Build/Products/Release-iphoneos/Dekap.app
  xcrun devicectl device process launch --device 00008120-00166CA92E84201E com.andiasrafil.dekap
  ```
- **Xiaomi Pad 6 (Physical Android):** Serial `16a3350c`, Package `com.dekap.app`.
  - ADB path: `$HOME/Library/Android/sdk/platform-tools/adb`
  - Standalone Release APK:
    ```bash
    export ANDROID_HOME="$HOME/Library/Android/sdk"
    export PATH="$ANDROID_HOME/platform-tools:$PATH"
    npx expo run:android --device 16a3350c --variant release
    ```

## 3. Feature Status (v1 Built vs Next Improvements)

### Already Working in v1
- Multi-child profiles (jump straight into Pregnancy OR Born phase) + quick switcher + Add Child modal.
- 4 Full-Bleed Gouache Storybook worlds (Morning Active, Sunset Focus, Night Wind-Down, Pregnancy) + custom emblem & animated splash (`SplashOverlay.tsx`).
- Real looping sleep soundscapes (Rain, Waves, Lullaby) with auto-off timer + tactile wooden/kalimba SFX.
- Sensory & Montessori catalog with filters (`Fokus`, `Aktif`, `Tidur`, `Kakak-Adik`), Gentle Countdown Timer, overstimulation signs, High-Contrast Baby Cards, and Bedtime Story reader.
- Growth log (BB/TB), visual MPASI food reaction grid (16 starter foods), phase-based Milestones, Kick Counter & Hospital Bag checklist.
- Private photo journal (`expo-image-picker`) with Family vs Child filter.

### High-Value Next Improvements
1. **Edit & Delete CRUD:** Edit/delete child profiles (currently seeded with 3 sample profiles: Kala, Nara, Calon Adik), edit/delete journal & growth entries.
2. **Real WHO Growth Chart:** Line chart plotting historical BB/TB/LK entries against WHO percentile bands.
3. **Full MPASI & Health Module:** Expand from 16 starter foods to full 100 First Foods + search/filter, daily meal/GTM log, texture guide by age, and immunization tracker.
4. **Richer Play Experience:** Expand Sensory/Montessori catalog, "Sudah Dicoba" button that saves a photo directly to Journal, custom user-added play ideas, and more High-Contrast cards & Bedtime Stories.
5. **ArtCraft Polish:** Replace synthesized MP3s with custom **SoundCraft** audio, add ultra-slow **AniCraft** animations (drifting clouds, breathing lantern), and embed VectorCraft food stickers into the MPASI grid.
6. **Standalone Release APK** for Xiaomi Pad 6 (currently Debug build).
