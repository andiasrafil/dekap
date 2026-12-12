# Design System — Dekap (Full-Bleed Storybook)

> **Locked Theme:** *Full-Bleed Storybook (Daylight → Twilight Wind-Down)*
> 60–70% layar adalah panggung ilustrasi cerita penuh yang berubah mengikuti fase anak dan waktu hari, dipadu kontrol lembut yang minim teks dan bebas overstimulasi.

---

## 1. Color Tokens

### Daylight / Sore (Default)
| Role | Token | Hex |
|---|---|---|
| Canvas | `bg.canvas` | `#FAF5EC` |
| Sheet / Surface | `bg.surface` | `#FFFDF8` |
| Soft Pill | `bg.soft` | `#F2EAE0` |
| Sky Warm Top | `sky.day.top` | `#F9D6A5` |
| Sky Warm Mid | `sky.day.mid` | `#F3B584` |
| Sky Warm Bottom | `sky.day.bottom` | `#E68D6B` |
| Primary Accent (Forest Sage) | `accent.primary` | `#4E7861` |
| Secondary Accent (Warm Terracotta) | `accent.warm` | `#D97757` |
| Highlight (Honey Sun) | `accent.sun` | `#F2C14E` |
| Text Primary | `text.primary` | `#2D231E` |
| Text Secondary | `text.secondary` | `#7A6E65` |
| Border | `border.subtle` | `#EFE7DA` |

### Wind-Down / Mode Tidur (Low-Stimulation Night)
| Role | Token | Hex |
|---|---|---|
| Night Canvas | `night.canvas` | `#151929` |
| Night Sidebar | `night.sidebar` | `#111524` |
| Night Card | `night.surface` | `#1D2338` |
| Night Sky Top | `sky.night.top` | `#0F1324` |
| Night Sky Mid | `sky.night.mid` | `#1B2340` |
| Night Sky Bottom | `sky.night.bottom` | `#2A3558` |
| Warm Moon Amber (Zero Blue Glare) | `night.accent` | `#E8B87D` |
| Night Text Primary | `night.text` | `#F7F1E5` |
| Night Text Secondary | `night.muted` | `#A9B3CE` |

---

## 2. Typography

- **Storybook Display (Judul Momen & Bab):** `Playfair Display` (Bold 700) — puitis, hangat, khas buku cerita anak klasik modern.
- **UI Headings & CTA:** `Poppins` (SemiBold/Bold 600–700).
- **Body & Controls:** `Nunito Sans` (di Expo: menghormati Dynamic Type / `fontScale`).

---

## 3. Adaptive Layouts (iPhone & iPad)

- **iPhone (`390×844`):** Full-bleed storybook scene di 55–60% atas + rounded bottom sheet (`radius 32px`) + 4-tab bar native (`Hari Ini · Main · Tumbuh · Jurnal`).
- **iPad Landscape (`1180×820`):** Left Navigation Sidebar (`236px` — 4 tab + daftar anak) + 2-column Split Stage (kiri: panggung ilustrasi/foto/nightlight lega; kanan: kontrol ritme, checklist MPASI, skrip dongeng, atau jurnal).

---

## 4. ArtCraft Creative Suite Pipeline

| Tool | Role for Dekap | Output Folder |
|---|---|---|
| **FigCraft** | Master UI layouts (iPhone + iPad, 4 tabs, all phases) | `design/dekap-full-storybook.figcraft` |
| **VectorCraft** | Storybook scenes, phase badges, 100 First Foods stickers | `design/assets/*.svg` |
| **AniCraft** | Ultra-slow anti-overstimulation animations (drifting clouds, breathing lantern, gentle sprout) | `design/animations/` |
| **EffectCraft** | Soft raindrop shimmer & twilight glow overlays | `design/effects/` |
| **SoundCraft** | Custom calm sleep soundscapes (Hujan, Ombak, Lullaby lembut) | `assets/audio/` |
