# TuruLab Design & Copy Specification

Status: Active design and copy direction for TuruLab.
Target thesis context: [*Penerapan Algoritma Random Forest pada Sistem Pendukung Keputusan untuk Peningkatan Kualitas Tidur Berbasis Web (Studi Kasus: Mahasiswa FIK UPNVJ)*](http://repository.upnvj.ac.id/41573/).

---

## 1. Identity & Product Positioning

- **Product:** **TuruLab**, a web-based sleep quality decision support and machine learning analytics application grounded in the Pittsburgh Sleep Quality Index (PSQI) and a Random Forest classifier, built for FIK UPNVJ students and technical Data/AI reviewers.
- **Visual Direction:** **Clinical Monograph**. Editorial clinical-research precision: dense with real telemetry yet calm and legible, using warm paper surfaces in light mode and deep slate-ink surfaces in dark mode.
- **Design Read & Dials:**
  `Reading this as: clinical ML analytics web app for university students and technical reviewers, in a Clinical Monograph style with Dusk & Dawn circadian chaptering, dial ENERGY 2 / RHYTHM 2 / MOTION 1.`
  - **ENERGY 2 (Balanced):** Purposeful visual contrast using Deep Twilight Navy anchors (`#0F1A2E`), Prussian Blue analytical accents, Warm Amber highlights, and Restorative Teal healthy indicators. Zero neon, zero glow stacks, zero glassmorphism overload.
  - **RHYTHM 2 (Balanced):** Structured analytical layouts with deliberate focal contrast between primary score/insight blocks, supporting hairline grids, and open whitespace.
  - **MOTION 1 (Restrained):** Crisp hover, active, focus, and stateful drawer/tab transitions only. No parallax, no endless loops, no bounce animations. All non-essential motion disabled under `prefers-reduced-motion: reduce`.
- **First-Class Modes:**
  - **Theme:** Light ("Clinical Paper") and Dark ("Nocturnal Monograph") toggle, both designed and verified to WCAG AA standards.
  - **Language:** Indonesian (`id`) and English (`en`) toggle, mapping identical numeric PSQI codes (`0-3`) across both languages.
  - **Disclosure:** Standard view (default for students) and `Advanced` view (progressive disclosure for Data/AI reviewers, lecturers, and technical users) sharing the exact same Clinical Monograph aesthetic.

---

## 2. Verified Color Palette & CSS Tokens

Every text/surface pair below is verified with the WCAG 2.x luminance formula (`>= 4.5:1` for normal text, `>= 3.0:1` for interactive control borders per WCAG 1.4.11).

### Light Mode: Clinical Paper (`:root`)

| Token | Hex | Role | Verified Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F7F6F2` | Page background (warm alabaster paper) | Base surface |
| `--bg-surface` | `#FFFFFF` | Primary cards, panels, modals, table body | Base elevated surface |
| `--bg-subtle` | `#EFEDE7` | Table headers, inset audit blocks, segmented control tracks | Structural secondary surface |
| `--text-primary` | `#151922` | Headings, body copy, table values | 16.26:1 on canvas, 17.59:1 on surface |
| `--text-muted` | `#525B6B` | Labels, metadata, timestamps, citations | 6.33:1 on canvas, 6.85:1 on surface |
| `--accent` | `#1D4ED8` | Primary CTA, active marker, links, focus ring (Deep Prussian Blue) | 6.70:1 on surface, 6.20:1 on canvas |
| `--accent-foreground` | `#FFFFFF` | Text and icons on `--accent` | 6.70:1 on accent |
| `--border-hairline` | `#E2DFD7` | Structural grid lines, card/table dividers | Non-text divider |
| `--border-control` | `#878D99` | Input, select, checkbox, radio borders | 3.33:1 on surface, 3.08:1 on canvas |
| `--destructive` | `#B91C1C` | Delete actions, error states | 6.47:1 with `#FFFFFF` text |
| `--destructive-foreground` | `#FFFFFF` | Text on `--destructive` | 6.47:1 on destructive |
| `--status-good-bg` | `#DCFCE7` | "Good / Baik" status tag background | Paired with `--status-good-text` |
| `--status-good-text` | `#14532D` | "Good / Baik" status tag text | 8.30:1 on `--status-good-bg` |
| `--status-poor-bg` | `#FEE2E2` | "Poor / Buruk" status tag background | Paired with `--status-poor-text` |
| `--status-poor-text` | `#7F1D1D` | "Poor / Buruk" status tag text | 8.20:1 on `--status-poor-bg` |

### Dark Mode: OLED Monograph (`.dark`)

| Token | Hex | Role | Verified Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#000000` | Page background (true OLED black) | Base surface |
| `--bg-surface` | `#0A0A0D` | Primary cards, panels, modals, table body | Base elevated surface |
| `--bg-subtle` | `#141418` | Table headers, inset audit blocks, segmented control tracks | Structural secondary surface |
| `--text-primary` | `#FFFFFF` | Headings, body copy, table values | 21.00:1 on canvas, 19.77:1 on surface |
| `--text-muted` | `#A1A1AA` | Labels, metadata, timestamps, citations | 8.19:1 on canvas, 7.71:1 on surface |
| `--accent` | `#5E94F5` | Primary CTA, active marker, links, focus ring (muted sky blue) | 6.62:1 on surface |
| `--accent-foreground` | `#000000` | Text and icons on `--accent` | 7.03:1 on accent |
| `--border-hairline` | `#1E1E24` | Structural grid lines, card/table dividers | Non-text divider |
| `--border-control` | `#63636E` | Input, select, checkbox, radio borders | 3.33:1 on surface |
| `--destructive` | `#C53030` | Delete actions, error states | 5.47:1 with `#FFFFFF` text |
| `--destructive-foreground` | `#FFFFFF` | Text on `--destructive` | 5.47:1 on destructive |
| `--status-good-bg` | `#071A14` | "Good / Baik" status tag background | Paired with `--status-good-text` |
| `--status-good-text` | `#63C7A6` | "Good / Baik" status tag text | 8.78:1 on `--status-good-bg` |
| `--status-poor-bg` | `#1F0A0C` | "Poor / Buruk" status tag background | Paired with `--status-poor-text` |
| `--status-poor-text` | `#E28B8B` | "Poor / Buruk" status tag text | 7.50:1 on `--status-poor-bg` |

### Dusk & Dawn Extension Tokens (ENERGY 2 Circadian Accents)

All extension tokens below are WCAG 2.x verified:

| Token | Light Hex | Dark Hex | Role | Verified Contrast |
| :--- | :--- | :--- | :--- | :--- |
| `--twilight-bg` | `#0F1A2E` | `#050507` | Landing hero, bottom CTA, and Model Card anchor banner | Light 16.62:1, Dark 20.36:1 |
| `--twilight-surface` | `#172540` | `#121216` | Secondary CTA and inset controls inside Twilight bands | Light 13.67:1, Dark 18.69:1 |
| `--twilight-border` | `#263859` | `#24242B` | Structural borders inside Twilight bands | Non-text divider |
| `--twilight-text` | `#F8FAFC` | `#FFFFFF` | Primary text on Twilight bands | Light 16.62:1, Dark 20.36:1 |
| `--twilight-muted` | `#CBD5E1` | `#A1A1AA` | Secondary text on Twilight bands | Light 11.71:1, Dark 7.95:1 |
| `--twilight-amber` | `#FBBF24` | `#D49B38` | Primary Dawn Amber CTA button and key Twilight accents | Light 10.42:1 (`#0F1A2E`), Dark 8.55:1 (`#000000`) |
| `--warm` | `#B45309` | `#D49B38` | Moderate severity (score 2/3), active Advanced accent | Light 5.02:1 on white, Dark 8.05:1 on surface |
| `--warm-bg` | `#FEF3C7` | `#1C1407` | Warm amber tint badge and priority header strip | Paired with `--warm-text` |
| `--warm-text` | `#92400E` | `#E2B35A` | Text on `--warm-bg` | 6.37:1 Light, 9.40:1 Dark |
| `--teal` | `#0F766E` | `#34A89A` | Restorative sleep healthy zone (score 0/3, PSQI 0-5) | 5.47:1 Light, 6.79:1 Dark |

### Tailwind v4 Integration Notes

- Map tokens directly inside `@theme inline` and `:root` / `.dark` custom properties in `frontend/src/styles/globals.css` using `@import "tailwindcss";`.
- **Circadian accent hierarchy:** Deep Prussian Blue (`--accent`) handles primary analytical interactions, Restorative Teal (`--teal`) marks healthy sleep metrics, Warm Amber (`--warm`) marks moderate severity, priority recommendations, and active `Advanced` mode, and Terracotta Red (`--destructive`) marks severe disruption.
- **Focus indicator:** `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`. Never apply `outline: none` without a visible replacement.

### One-Line Rationale (R-31)

- Warm alabaster (`#F7F6F2`) and slate-ink (`#0E1117`) keep dense tables calm, while Deep Twilight Navy anchors and Dawn Amber highlights prevent monochrome fatigue and reflect the sleep-wake circadian theme.
- Four-tier clinical chart encoding (`0 = Teal`, `1 = Prussian Blue`, `2 = Warm Amber`, `3 = Terracotta`) lets readers scan component severity immediately without memorizing legends.

---

## 3. Typography System

- **UI & Prose Font:** `IBM Plex Sans` (weights 400, 500, 600, 700). Chosen for technical legibility at dense table sizes, clean diacritics, and balanced proportions in both Indonesian and English.
- **Data & Telemetry Font:** `IBM Plex Mono` (weights 400, 500, 600) with `font-variant-numeric: tabular-nums`.
  - **Restricted usage:** PSQI global scores (`0-21`), component codes (`C1` to `C7`) and raw scores (`0-3`), time values (`23:30`, `7.5 h`), percentages (`85.7%`), model evaluation metrics (`0.9677`), NIM, and ISO/formatted timestamps.
  - **Forbidden usage:** Large monospace marketing headlines or fake terminal aesthetics.
- **Fluid Scale & Mobile Floor:**
  - Use fluid sizing (`clamp()`) for page titles (`h1`) and section headings (`h2`).
  - Keep a minimum font size of `16px` (`1rem`) on `<input>`, `<select>`, and `<textarea>` at mobile viewports to prevent forced iOS Safari auto-zoom.
  - Enforce one `<h1>` per page with no skipped heading levels (`h1` -> `h2` -> `h3`).

---

## 4. Layout, Density & Structural Discipline

- **Hairline Separation Over Nested Boxes:** Group related metrics and sections using `1px solid var(--border-hairline)` dividers and deliberate whitespace instead of stacking bordered, shadowed cards inside cards.
- **Zero Decorative Stripes:** Do not place colored vertical bars (`border-l-4`) on headings, section labels, or KPI cards. State and hierarchy come from type weight, placement, and hairline rules.
- **Shadows:** Flat surfaces by default. Reserve subtle elevation shadow strictly for overlays (modals, popovers, dropdown menus, mobile drawer).
- **Radius Scale:**
  - Controls (buttons, inputs, selects): `6px` (`rounded-[6px]`)
  - Structural panels and cards: `8px` (`rounded-[8px]`)
  - Inline status tags, component codes, tabular badges: `4px` (`rounded-[4px]`)
  - No universal pill shapes (`rounded-full` reserved strictly for circular radio buttons, avatar frames, or a single gauge indicator dot that represents real state).
- **3-State Responsive Grid:**
  - **Mobile (`< 640px`):** Single-column flow, compact mobile top bar with labeled drawer trigger, `min-height: 44px` and `min-width: 44px` on interactive controls, data tables reflow into clean scroll-contained wrappers with visible scroll cues.
  - **Tablet (`640px - 1024px`):** Two-column analytical grids, collapsible sidebar trigger accessible, balanced padding.
  - **Desktop (`>= 1024px`):** Dense workstation layout with collapsible left navigation rail (marking active route with weight, shape, and accent indicator plus accessible labels when collapsed), generous data density, and zero horizontal overflow.

---

## 5. Progressive Disclosure Contract (`Standard` vs `Advanced`)

Both views share identical Clinical Monograph tokens, typography, and hairline geometry. Toggling `Advanced` reveals the analytical and ML layer inline without jarring visual jumps.

### A. User Results & Dashboard

- **Standard View (Default):**
  - Plain-language copy suited for non-technical users: keep ML terminology (`predict_proba`, Saabas, Random Forest labels) hidden on the landing page, demo banner, and standard result summary.
  - Clinical PSQI Global Score gauge (`0-21`) with plain explanation that scores above `5` need improvement.
  - Single sleep quality status label (`Good` / `Baik` or `Poor` / `Buruk`) paired with icon + text (never color alone).
  - 7-component breakdown (`C1-C7`, scale `0-3`) rendered cleanly as an ECharts horizontal bar with plain-language component names.
  - Actionable, citation-backed recommendations displayed in **full-width single-column priority panels**, with each component's 3 recommendations arranged **horizontally in a 3-column grid** on desktop and high-contrast upright source boxes (`>= 12px` / `text-xs`) pinned to the bottom of each column. All 7 components remain browsable in the accordion below using the same horizontal 3-column layout.
  - Personal sleep history trend line chart (for authenticated users with 2+ records) and simplified history table (Date, Global PSQI, Sleep Quality, Main Factor, Actions).
- **Advanced View (`Advanced` Toggle ON):**
  - Model confidence breakdown (`predict_proba` probabilities for `Good` and `Poor`).
  - Clinical-vs-ML agreement note (explicitly states when Random Forest matches or diverges from the clinical `PSQI > 5` threshold).
  - Per-prediction feature contribution chart (ECharts horizontal diverging/contribution bar showing which components pushed the model toward the predicted class).
  - **PSQI Formula Audit Table:** Transparent row-by-row transformation from raw inputs (`P1-P9`) to derived clinical metrics (*Time in Bed*, *Sleep Efficiency %*, *Latency subscore*, *Disturbance sum*, *Daytime dysfunction sum*) and final `C1-C7` component scores.
  - FIK UPNVJ cohort comparison overlay (`n=101` reference mean for each component `C1-C7`).

### B. Admin Dashboard

- **Standard View (Default):**
  - Cohort summary KPIs (Total Students, Total Assessments, Poor Sleep Rate %, Mean Global PSQI Score) filtered by Academic Year/Semester or Calendar period.
  - Core cohort distributions: Good vs Poor count, breakdown by Program Studi (`S1 Sistem Informasi`, `S1 Informatika`, `S1 Sains Data`, `D3 Sistem Informasi`), Angkatan, and Gender.
  - Paginated, sortable, searchable Prediction History and User Management tables powered by **TanStack Table** and SQL-aggregated endpoints, with CSV export sanitized against formula injection (`=`, `+`, `-`, `@`).
- **Advanced View (`Advanced` Toggle ON):**
  - Component Correlation Heatmap (`C1-C7`, ECharts heatmap with annotated numeric cells).
  - Sleep Duration (`P4`) vs Sleep Efficiency (%) scatter plot segmented by classification.
  - Cohort per-component average (`C1-C7`) with spread/distribution summary.
  - Global PSQI score percentile distribution (`P25`, `P50`, `P75`, min, max).

### C. Public Portfolio Routes (No Login Required)

- **`/demo` (Interactive PSQI Simulator):** Allows reviewers to run the real questionnaire wizard or select preset student sleep profiles (e.g., *Consistent Good Sleeper*, *High Sleep Latency*, *Chronic Short Duration*) to immediately inspect both Standard and `Advanced` results without creating an account.
- **`/model` (Model Card & Evaluation):** Public evaluation page built directly from verified thesis notebook outputs:
  - Interactive split/stage switcher (`60:40`, `70:30`, `80:20`; Default vs Tuned) rendering the **Confusion Matrix** in ECharts.
  - Evaluation comparison table (Accuracy, Precision, Recall, F1-Score, best hyperparameters from `GridSearchCV` 5-fold stratified CV).
  - Random Forest Feature Importance chart (`C1-C7`).
  - Correlation Matrix Heatmap (`C1-C7`).
  - Honest dataset summary (`n=101` FIK UPNVJ respondents) and explicit methodology notes, including train (`0.9143`) vs test (`0.9677`) accuracy on the selected `70:30` tuned split and the relationship between the deterministic clinical cutoff (`PSQI > 5`) and the Random Forest model.

---

## 6. Iconography & Data Visualization Standards

### Iconography
- Library: **`@phosphor-icons/react`**.
- Weight convention: `regular` for standard UI and inactive navigation; `fill` or `duotone` for active navigation items and semantic status badges.
- **Hard ban:** Zero decorative emojis anywhere in headings, navigation, buttons, table headers, toast notifications, radio labels, or empty states.
- Icon-only buttons must always provide `aria-label` (localized in EN/ID) and set `aria-hidden="true"` on the icon element.

### Data Visualization
- Library: **Apache ECharts** wrapped in theme-aware React components that read CSS custom properties (switching seamlessly between Light and Dark palettes on toggle).
- Every chart card states the analytical question or finding it answers (e.g., *"How does sleep quality vary across FIK UPNVJ study programs?"*, not *"Overview"* or *"Chart"*).
- Maintain at least `3:1` contrast between adjacent chart series and against the chart background.
- Avoid redundant dual pie charts; use clean stacked/grouped bars, horizontal bars, heatmaps, scatter plots, gauges, and trend lines.
- Always render accessible text summaries or tabular fallbacks for key metrics so information is never trapped solely in canvas pixels.

---

## 7. Component & Interaction Standards

- **Core Stack:** React 19 + Vite + TypeScript + Tailwind CSS v4 + **shadcn/ui (Base UI primitives)** + `@phosphor-icons/react` + **Apache ECharts** + **TanStack Query** + **TanStack Table** + **React Hook Form + Zod** + **`react-i18next`**.
- **Semantic HTML & Affordances:**
  - Native `<button>` for actions, `<a href>` / router `<Link>` for navigation (no clickable `<div>` or `<span>`).
  - Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`, plus `<html lang="id">` / `<html lang="en">` synced dynamically with the language toggle and unique document `<title>` per route.
  - Base-layer CSS sets `cursor: pointer` on enabled interactive elements (`button`, `a[href]`, `select`, `summary`, `label[for]`, checkboxes, radios) and `cursor: not-allowed` on disabled controls.
  - Every form field has a visible `<label htmlFor="...">` paired with appropriate `type`, `inputmode`, and `autocomplete` attributes.
- **Dialogs, Drawers & Menus:** Escape key closes overlays, focus is trapped while open, and focus returns to the triggering control on close (handled via Base UI primitives).
- **Mandatory 3 Data States:** Every data view defines:
  - **Loading state:** Clear skeleton or text indicator naming what is loading.
  - **Empty state:** Explains why it is empty (first run vs filtered to zero) and offers one clear next action.
  - **Error state:** States what failed and provides a recovery action (e.g., retry button).
- **No Dead Controls:** No `href="#"` placeholders, no unimplemented social/legal links, and no placebo filter/export buttons.

---

## 8. Bilingual Copywriting Guide (EN / ID)

### Voice & Register
- **Indonesian (`id`):** Polite, direct, clinical yet approachable. Consistent pronoun: **"Anda"** everywhere (never mix "Anda", "kamu", and slang like "banget").
- **English (`en`):** Concise, clear, clinical-technical. Consistent pronoun: **"you"**.
- **No mixed-language chrome:** Never mix English and Indonesian inside the same navigation cluster or pagination bar (use `Sebelumnya / Selanjutnya` in `id`, `Previous / Next` in `en`).

### Anti-Slop Copy Rules
- **Forbidden punctuation:** Zero em dashes in any UI string, heading, tooltip, README, or documentation. Use commas, periods, colons, or parentheses.
- **Forbidden buzzwords:** Avoid *"cerdas"*, *"teknologi cerdas"*, *"wawasan mendalam"*, *"kekuatan kecerdasan buatan"*, *"seamless"*, *"revolutionary"*, *"AI-powered"*, *"next-generation"*, *"robust"*, and *"effortless"*. State concrete mechanisms instead (e.g., *"Random Forest classifier trained on 101 PSQI assessments"*).
- **Specific CTAs:** Never use *"Mulai Sekarang"* or *"Get Started"*. Use action-specific labels:
  - ID: `Coba Simulasi PSQI`, `Lihat Metodologi Model`, `Isi Kuesioner PSQI`, `Simpan Perubahan`, `Ekspor CSV`
  - EN: `Try PSQI Simulator`, `View Model Methodology`, `Start PSQI Assessment`, `Save Changes`, `Export CSV`
- **No exclamation stacking:** Neutral UI messages, confirmations, and error alerts use periods, not exclamation marks.

### Questionnaire Clinical Validity (PSQI)
- Wording follows **Buysse et al. (1989)** in English and its standard clinical Indonesian adaptation in Indonesian.
- Options use exact clinical frequency phrasing mapped identically to integers `0-3`:
  - `0`: `Not during the past month` / `Tidak pernah dalam sebulan terakhir`
  - `1`: `Less than once a week` / `Kurang dari sekali seminggu`
  - `2`: `Once or twice a week` / `Sekali atau dua kali seminggu`
  - `3`: `Three or more times a week` / `Tiga kali atau lebih seminggu`
- Subjective quality (`P6`) uses `Very good` / `Sangat baik` (`0`), `Fairly good` / `Cukup baik` (`1`), `Fairly bad` / `Cukup buruk` (`2`), `Very bad` / `Sangat buruk` (`3`).
- Daytime enthusiasm (`P9`) uses `No problem at all` / `Tidak ada masalah sama sekali` (`0`), `Only a very slight problem` / `Hanya sedikit masalah` (`1`), `Somewhat of a problem` / `Cukup menjadi masalah` (`2`), `A very big problem` / `Menjadi masalah besar` (`3`).

### Evidence Honesty
- Cite only verified project metrics from the thesis notebook:
  - Dataset: `101` FIK UPNVJ student respondents.
  - Splits evaluated: `60:40` (default `85.37%`, tuned `90.24%`), `70:30` (default `93.55%`, tuned `96.77%`), `80:20` (default `95.24%`, tuned `95.24%`).
  - Selected model (`70:30` tuned): `max_depth=3`, `min_samples_leaf=5`, `min_samples_split=10`, `n_estimators=100`; test accuracy `96.77%`, train accuracy `91.43%` (gap `-0.0534`).
  - Validation: `GridSearchCV` with 5-fold stratified cross-validation.
- Whenever citing accuracy, attach the dataset context (`n=101`, `70:30` stratified test split).

---

## 9. Visual Assets & Branding

- **Wordmark & Logo:** Clean typographic wordmark `TuruLab` in `IBM Plex Sans` (weight 700, tight tracking) paired with a minimal geometric crescent/waveform SVG mark (`<= 28px`) unless the owner supplies a custom brand asset.
- **No External Hotlinked Stock Images:** Remove all external Unsplash, Freepik, and Webflow image URLs. The landing page hero visual is an interactive, real-product PSQI Score & Component Preview built with the actual ECharts component and tokens, demonstrating the Standard vs `Advanced` switch immediately above the fold.
- **Visual Assets:** Visual assets use the minimal SVG mark in `frontend/public/turulab.svg` and live ECharts previews without static screenshot assets.
