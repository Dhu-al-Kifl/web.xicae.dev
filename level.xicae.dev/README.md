# level.xicae.dev 🎯
**High-Precision Online Bubble Level, 360° Spirit Level & Digital Inclinometer**
*An official sovereign utility of the Xicae Ecosystem (XC-03)*

---

## ⚡ Overview
`level.xicae.dev` is a zero-maintenance, client-side utility engineered for smartphones, tablets, and desktop browsers. It transforms any mobile device into a precision digital spirit level capable of sub-0.1° tilt measurements.

### Key Capabilities
- **4 Visualizer Modes**:
  1. *360° Circular Bullseye Level* (concentric degree rings, crosshairs, center magnetic snap).
  2. *Dual Tubular Level* (simultaneous Horizontal pitch & Vertical roll vials).
  3. *Single Horizontal Spirit Vial* (extra-wide for shelves and framing).
  4. *Single Vertical Plumb Clinometer* (tall for posts, doors, and walls).
- **MEMS Sensor Telemetry & Physics**:
  - `DeviceOrientationEvent` (`beta` pitch, `gamma` roll) with fallback to `DeviceMotionEvent`.
  - Exponential Moving Average (EMA) low-pass filter eliminates raw gyroscope jitter while retaining snappy 60fps liquid response.
  - Interactive desktop pointer/touch drag tilt simulator + test angle presets (`0.0° Level`, `1.5° Run`, `45.0° Mitre`, `90.0° Plumb`).
- **Tactile & Audio Feedback**:
  - Web Audio API real-time harmonic chime when surface enters true level (≤ ±0.25°).
  - Haptic vibration pulse (`navigator.vibrate([35])`).
- **Practical Field Controls**:
  - **Set Zero / Calibrate**: Eliminates phone camera bump angle, stored in `localStorage`.
  - **Hold / Freeze**: Locks reading on screen for viewing in tight spaces.
  - **Screen Wake Lock API**: Keeps phone display awake while working with both hands.
  - **Unit Switching**: Degrees (°), Slope Grade (%), Roof Pitch (in/ft), Fall Rate (mm/m).
- **International SEO Architecture (11 Languages)**:
  - Subpath routing: English (`/`), Spanish (`/es`), Portuguese (`/pt`), German (`/de`), French (`/fr`), Italian (`/it`), Indonesian (`/id`), Turkish (`/tr`), Russian (`/ru`), Arabic (`/ar`, RTL), Hindi (`/hi`).
  - Reciprocal `hreflang` tags + `x-default` canonicals.
  - Rich JSON-LD Schemas: `WebApplication`, `FAQPage`, `HowTo`, `BreadcrumbList`.
- **Monetization & Compliance Suite**:
  - Cloudflare `_headers` prevents duplicate indexation on `*.pages.dev`.
  - Google AdSense verified (`pub-8158361860551643`, `ads.txt`, `MonetizationSlot.astro`).
  - 4 legal pages: `/about`, `/privacy`, `/terms`, `/contact`.

---

## 🛠️ Development & Build

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Compile production static build (exit code 0 required)
npm run build

# Preview build locally
npm run preview
```

---

## 🚀 Cloudflare Pages Deployment
1. Connect GitHub repository to **Cloudflare Pages**.
2. Framework preset: **Astro**.
3. Build command: `npm run build`.
4. Build output directory: `dist`.
5. Custom domain: `level.xicae.dev`.
