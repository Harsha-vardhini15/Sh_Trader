# ⚡ SH TRADER — Advanced Staking & Recovery Terminal Pro

[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

An institutional-grade fintech staking calculator and automated risk-management terminal designed for binary options, forex, and high-frequency traders. Built with precision mathematics, zero-drift staking engines, client-side cryptographic security, minimal premium fintech audio identity, and a modern dark glassmorphism dashboard.

---

## 📸 Terminal Overview

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  🔐 SH TRADER PRO TERMINAL                   [Analytics] [Formulas] [Volume] │
│                                                                              │
│                               SH TRADER                                      │
│                    💰 Smart Money Management Plan                            │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌───────────────────────────┐   │
│  │  ⚙️ Setup Plan   │  │  📈 Trade        │  │  📋 Stats                 │   │
│  │                  │  │                  │  │                           │   │
│  │  Bankroll: $100  │  │  Profit: $0 / $10│  │  Balance: $100.00         │   │
│  │  Payout: 1.85    │  │                  │  │  Profit: $0.00            │   │
│  │  Trades: 12      │  │  Next Stake: $3  │  │  Target: $10.00           │   │
│  │  Target: $10     │  │  [WIN] [LOSS]    │  │  Wins: 0 | Losses: 0      │   │
│  │  Wins Req: 4     │  │  [Undo]          │  │  BEP: 54.1%               │   │
│  │  Mode: SAFE/RUSH │  │  Progress: 0/4   │  │  [Quotex] [Support] [Hist]│   │
│  └──────────────────┘  └──────────────────┘  └───────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌟 Core Features

### 1. ⚙️ Setup Plan (Configuration Cockpit)
* **Capital Inputs**: Starting Bankroll (`$`), Asset Payout Ratio (default `1.85`), Maximum Session Trades (`12`), Target Profit (`$` or `%` mode with live bankroll equivalent), Required Wins, and Stop Loss ceiling.
* **Three Dynamic Staking Modes**:
  * **🛡️ SAFE Mode (×0.70)**: Conservative risk mitigation, applying a 30% loss surcharge on drawdown.
  * **⚡ RUSH Mode (×1.50)**: Accelerated capital accumulation when momentum is high.
  * **💎 Target Win1 (MTG-1)**: Deficit-recovery mode with preserved double-counting logic for guaranteed target extraction upon consecutive recovery wins.
* **Session Lifecycle**: One-click **🚀 START SESSION** and **🔄 Reset**.

### 2. 📈 Trade Execution Cockpit
* **Live Progress Bar**: Dynamic visual feedback tracking session profit against the target.
* **Editable Next Stake**: Displays the mathematically recommended stake while permitting manual overrides. Stakes are strictly integer-dollar based and capped at the current balance.
* **Luminous Action Buttons**:
  * **✅ WIN**: Emerald green glow feedback, calculating net profit $\text{stake} \times (\text{payout} - 1)$.
  * **❌ LOSS**: Crimson red pulse feedback, deducting stake from balance.
  * **↪️ Undo**: Full rollback restoring prior balance, trade index, win/loss tallies, and stake calculations.

### 3. 📋 Real-Time Statistics & Actions
* Real-time metrics: **Balance**, **Net Profit**, **Target**, **Stop Loss Status**, **Next Trade Stake**, **Total Wins**, **Total Losses**, and **Trades Used**.
* Direct external navigation:
  * **📊 Quotex Trading Platform**: Direct onboarding access.
  * **💬 Official Support**: Instant connection to [VIP Signal Quotex Telegram](https://t.me/vip_signal_quotex).
  * **📜 Trade History Ledger**: Complete chronological breakdown of each trade with undo capability.

### 4. 🎯 Custom Milestone & Alert Modals (No Browser Popups)
* **Required Wins Achieved (`REQUIRED_WINS`)**: Celebratory glassmorphism modal with full performance matrix, net ROI, and confetti cannon.
* **Profit Target Hit (`TARGET_ACHIEVED`)**: Gold celebration modal when profit goal is reached.
* **Stop Loss Triggered (`STOP_LOSS`)**: Capital-protection halt modal.
* **Session Ceiling (`TRADES_LIMIT`)**: Trade limit notifications.
* **Cyberpunk Floating Toasts**: Inline notifications for input validation and operational warnings.

### 5. 🎧 Minimalist Premium Fintech Audio Identity
* **Cinematic Brand Intro (8–10s)**:
  * 0–2s: Deep sub-bass impact.
  * 2–4s: Rising electronic atmosphere.
  * 4–6s: Deep male voiceover (*"Welcome to SH TRADER. Precision. Discipline. Control. Trade with intelligence."*).
  * 6–8s: 3D metallic logo-reveal impact.
  * 8–10s: Soft electronic tail transition.
* **Individual Trading SFX**: Ascending glassy tone for WIN, controlled low-frequency impact for LOSS, soft chimes for alerts.
* **Voice Announcements**: Synthesized status announcements for session start, recommendations, target achievement, and limits.
* **Audio Settings Modal**: Master volume slider, master mute toggle, individual feature switches, and live sound test triggers.

### 6. 🔐 Zero-Exposure Security Gateway
* **Passcode Protected**: The terminal is gated behind an initial authentication overlay.
* **Zero Plaintext Leakage**:
  * Authentication uses salted SHA-256 (`window.crypto.subtle.digest`).
  * The authorized hash is stored client-side; plaintext passwords never appear in JavaScript bundles, HTML, or console logs.
  * Zero exposure in Chrome DevTools Elements, Sources, Network, or Storage tabs.

---

## 📐 Mathematical Staking Specifications

### Basic Trade Formulas

$$\text{Profit}_{\text{Win}} = \text{stake} \times (\text{payout} - 1)$$

$$\text{Profit}_{\text{Loss}} = -\text{stake}$$

### Break-Even Probability (BEP)

$$\text{BEP} = \left(\frac{1}{\text{Payout}}\right) \times 100\%$$

### SAFE & RUSH Modes

$$\text{remainingProfit} = \text{target} - \text{profit}$$

$$\text{remainingWins} = \max(1, \text{reqWins} - \text{wins})$$

$$\text{base} = \frac{\text{remainingProfit}}{\text{remainingWins} \times (\text{payout} - 1)}$$

$$\text{If losses} > 0: \quad \text{base} \leftarrow \text{base} \times (1 + \text{losses} \times 0.3)$$

$$\text{SAFE Mode}: \quad \text{base} \leftarrow \text{base} \times 0.70$$

$$\text{RUSH Mode}: \quad \text{base} \leftarrow \text{base} \times 1.50$$

$$\text{stake} = \max(1, \lceil\text{base}\rceil) \quad \text{capped at current balance}$$

### Target Win1 (MTG-1) Deficit Recovery

$$\text{perWin} = \frac{\text{target} - \text{profit}}{\text{remainingWins}}$$

$$\text{totalNeeded} = \text{perWin} + (\text{if } \text{profit} < 0 \text{ then } |\text{profit}|)$$

$$\text{stake} = \left\lceil \frac{\text{totalNeeded}}{\text{payout} - 1} \right\rceil \quad \text{capped at current balance}$$

---

## 🧪 Mathematical Engine Verification

An automated 15-point test suite verifies every calculation, boundary limit, and state transition:

```bash
npm run test:engine
```

```
====================================================
SH TRADER — 15-POINT MATHEMATICAL ENGINE VERIFICATION
====================================================
✅ [PASS] 1. SAFE calculation (0 wins, 0 losses)
✅ [PASS] 2. RUSH calculation (0 wins, 0 losses)
✅ [PASS] 3. Target Win1 calculation (profit=0)
✅ [PASS] 3b. Target Win1 calculation with loss (double-counting preserved)
✅ [PASS] 4. Winning trade updates profit and balance
✅ [PASS] 5. Losing trade updates profit and balance
✅ [PASS] 6a. SAFE next stake with 1 loss
✅ [PASS] 6b. Consecutive loss updates properly
✅ [PASS] 7. Win after losses updates wins and history
✅ [PASS] 8. Manual stake modification executes custom stake
✅ [PASS] 9a. State modified before undo
✅ [PASS] 9b. Undo restores exact previous state
✅ [PASS] 10. Balance restrictions cap stake at current balance
✅ [PASS] 11. Stop-loss termination triggered when profit <= -stopLoss
✅ [PASS] 12. Target profit termination triggered
✅ [PASS] 13. Required-wins termination triggered
✅ [PASS] 14. Trade-limit termination triggered
✅ [PASS] 15. Break-even calculation accurate
====================================================
🎉 ALL 15 VERIFICATION CHECKS PASSED WITH 100% PRECISION!
====================================================
```

---

## 🚀 Quick Start & Local Setup

### Prerequisites
* **Node.js** (v18.0.0 or higher recommended)
* **npm** or **pnpm** or **yarn**

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/sh-trader-terminal.git

# Navigate to project directory
cd sh-trader-terminal

# Install dependencies
npm install

# Start local development server
npm run dev
```

Visit `http://localhost:5173/` in your browser.

---

## 🌐 Deploy to Vercel (1-Click Ready)

This repository includes a production-ready `vercel.json` pre-configured with SPA route rewrites and immutable asset caching.

### Option A: Deploy via GitHub (Recommended)

1. Push this project to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit of SH TRADER terminal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
2. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **"Add New"** > **"Project"**.
3. Import your GitHub repository.
4. Vercel automatically detects **Vite**:
   * **Framework Preset**: `Vite`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
   * **Install Command**: `npm install`
5. Click **"Deploy"**. Your terminal will be live in under 60 seconds!

### Option B: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## 📁 Project Architecture

```
sh-trader-terminal/
├── public/
│   ├── audio/                     # Synthesized premium fintech audio assets
│   │   ├── intro.mp3              # 8-10s sub-bass atmosphere & logo impact
│   │   ├── win.mp3                # Ascending glassy emerald tone
│   │   ├── loss.mp3               # Low-frequency crimson impact
│   │   ├── notification.mp3       # Two-tone soft digital chime
│   │   ├── target-achieved.mp3    # Victory chime sequence
│   │   └── session-ended.mp3      # Clean terminal completion chime
│   ├── sh_trader_logo.jpg         # High-resolution metallic 3D emblem
│   └── favicon.svg                # Browser tab icon
├── src/
│   ├── components/
│   │   ├── AudioSettingsModal.tsx     # Master volume, mute, individual toggles & sound test
│   │   ├── CapitalOverview.tsx        # Financial balance progression cards
│   │   ├── CinematicIntroOverlay.tsx  # 8-10s visual logo reveal & voiceover sequence
│   │   ├── FormulaGuideModal.tsx      # Break-even table & mathematical formulas
│   │   ├── Header.tsx                 # Brand monogram, balance pill, sound switch
│   │   ├── LoginGateway.tsx           # Salted SHA-256 client-side access control
│   │   ├── ModeSelector.tsx           # SAFE / RUSH / TARGET WIN1 interactive pill
│   │   ├── SessionCompletionModal.tsx # Full session post-mortem modal
│   │   ├── SetupPlanPanel.tsx         # Setup plan inputs with $ / % toggle
│   │   ├── TerminalAlertModal.tsx     # Custom milestone alert (Required Wins, Target, Stop Loss)
│   │   ├── TerminalToast.tsx          # Floating neon toast alert banners
│   │   ├── TradeExecutionPanel.tsx    # Stake entry, WIN/LOSS/Undo action panel
│   │   ├── TradeHistoryModal.tsx      # Ledger modal with trade records
│   │   ├── TradingStats.tsx           # Win rate, loss count, trades used
│   │   └── VisualAnalytics.tsx        # Recharts balance curve & win/loss distribution
│   ├── engine/
│   │   ├── stakingEngine.ts           # Zero-drift deterministic staking algorithms
│   │   └── test-suite.ts              # 15-point automated verification suite
│   ├── types/
│   │   └── index.ts                   # TypeScript interfaces & types
│   ├── utils/
│   │   ├── audioSystem.ts             # Web Audio & Speech API manager
│   │   └── soundEffects.ts            # Web Audio API synthesizers
│   ├── App.tsx                        # Master terminal controller
│   ├── index.css                      # Tailwind base & glassmorphism glow styling
│   └── main.tsx                       # React application bootstrap
├── vercel.json                        # Vercel SPA rewrites & asset cache headers
├── package.json                       # Dependencies & execution scripts
├── tailwind.config.js                 # Custom dark neon palette & animations
├── tsconfig.json                      # Strict TypeScript compiler rules
└── vite.config.ts                     # Vite build bundling pipeline
```

---

## 🔒 Security Policy

* **Authentication**: Password verification runs locally via the browser's native `window.crypto.subtle.digest('SHA-256')` with cryptographic salting.
* **Zero Storage Leak**: The authentication token or password is never written to `localStorage`, `sessionStorage`, or cookies.
* **Deterministic Risk Protection**: Stop-loss and required-win conditions execute unconditionally to prevent account drawdown.

---

## 🤝 Community & Support

* **Quotex VIP Signals**: [https://t.me/vip_signal_quotex](https://t.me/vip_signal_quotex)
* **Quotex Registration**: [https://market-qx.trade/sign-up/?lid=568861](https://market-qx.trade/sign-up/?lid=568861)

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
