# Nurse Station Shift Handoff Screen — Auto-Refresh Dashboard

Nurse Station Shift Handoff Screen — connects to HIS for physician orders, examination appointments, and billing/arrears data, displaying the current shift's to-do list in real-time on the nurse station's large screen, with TTS voice announcements for critical items and CLI for querying historical records. Supports manual refresh, mute mode, and historical queries.

## Features

- **Real-time Data Aggregation**: Integrates with HIS physician orders, examination appointments, and billing/arrears data from three sources
- **TTS Voice Announcements**: Critical high-priority items automatically announced via voice
- **Three-Column Kanban Display**: Orders / Appointments / Arrears clearly categorized
- **Auto-Refresh**: Data automatically refreshed every minute by default
- **Mute Mode**: Silenced during meetings or rounds
- **Historical Queries**: CLI queries for historical shift records
- **Mock Data**: Built-in sample data for 3 patients, 5 orders, 3 appointments, and 2 arrears records

## Tech Stack

- **Language**: TypeScript
- **Runtime**: Node.js
- **Database**: SQLite (better-sqlite3)
- **CLI Framework**: Commander.js
- **Server**: Native http module

## Directory Structure

```
shift-handoff-screen/
├── src/
│   ├── adapters/      # Data adapters (HIS Orders, Appointments, Billing)
│   ├── db/            # SQLite cache layer
│   ├── display/      # TTS playback module
│   ├── engine/       # Data aggregation engine
│   ├── utils/        # Utility functions
│   ├── cli.ts        # CLI entry point
│   ├── server.ts     # HTTP server
│   ├── main.ts       # Main entry
│   └── types.ts      # Type definitions
├── web/
│   ├── index.html    # Dashboard HTML
│   ├── style.css     # Styles
│   └── app.js        # Frontend logic
├── data/
│   ├── sample_orders.json      # Mock order data
│   ├── sample_appointments.json # Mock appointment data
│   ├── sample_billing.json     # Mock billing data
│   └── config.json            # Sample configuration
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

```bash
npm install
npm run build
```

## Usage

### Start Dashboard Server

```bash
node dist/cli.js start --port 3000 --shift day --dept 内科 --mock --tts
```

### Query Historical Records

```bash
node dist/cli.js query --shift day --dept 内科 --format table
node dist/cli.js query --format json
```

### Test TTS

```bash
node dist/cli.js tts-test
```

### Import Data

```bash
node dist/cli.js import --file data/sample_orders.json --type orders
```

### View Help

```bash
node dist/cli.js --help
node dist/cli.js start --help
```

## API Endpoints

- `GET /` — Dashboard homepage
- `GET /api/handoff-items` — Get handoff to-do list
- `GET /api/shift-history` — Get historical shifts
- `POST /api/mark-read` — Mark item as read
- `GET /api/stats` — Get statistics
- `GET /api/tts-status` — Get TTS status
- `POST /api/tts-toggle` — Toggle TTS status

## Mock Data

Mock data covers 3 patients, 5 orders, 3 examination appointments, and 2 arrears records. Use the `--mock` parameter when starting to load mock data, no need to connect to real HIS/appointment/billing systems.

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
