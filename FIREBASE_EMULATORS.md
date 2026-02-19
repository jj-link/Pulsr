# Firebase Emulators Setup

This project uses Firebase Emulators for local development to avoid Firebase charges.

## Quick Start

### One Command (Recommended)

From the project root:
```bash
npm run dev
```

This single command:
1. Starts all Firebase emulators (Auth, Functions, Firestore, Realtime DB)
2. Starts the Vite web development server
3. Opens the Emulator UI at http://localhost:4000

The web app will automatically connect to local emulators instead of the live Firebase project.

### Manual Mode (Two Terminals)

If you prefer separate terminals:

**Terminal 1:**
```bash
cd functions
npm run emulators
```

**Terminal 2:**
```bash
cd web
npm run dev
```

## Available Scripts

From the project root, you can run:

| Command | Description |
|---------|-------------|
| `npm run dev` | Start emulators + web dev server (recommended) |
| `npm run emulators` | Start Firebase emulators only |
| `npm run dev:web` | Start web dev server only (assumes emulators are running) |
| `npm run build` | Build the web app for production |
| `npm run test` | Run web app tests |
| `npm run deploy:hosting` | Deploy web app to Firebase Hosting |
| `npm run deploy:functions` | Deploy Cloud Functions to Firebase |
| `npm run postinstall` | Install all dependencies (runs automatically) |

## How It Works

When `VITE_USE_FIREBASE_EMULATORS=true` in your `.env` file, the Firebase initialization code (`web/src/features/core/firebase/config.ts`) connects to local emulators instead of the production Firebase services.

This means:
- ✅ **Zero Firebase charges** - everything runs locally
- ✅ **Fast iteration** - no network latency
- ✅ **Test Cloud Functions** - `createClaim` and `redeemClaim` work locally
- ✅ **Reset data easily** - emulators start fresh each time

## Emulator Ports

| Service | Port | Emulator UI |
|---------|------|-------------|
| Auth | 9099 | http://localhost:9099 |
| Firestore | 8080 | http://localhost:4000/firestore |
| Realtime DB | 9000 | http://localhost:4000/database |
| Functions | 5001 | http://localhost:5001 |
| Emulator UI | 4000 | http://localhost:4000 |

## Testing Cloud Functions

Your Cloud Functions (`createClaim`, `redeemClaim`) run locally and are accessible at:
- `http://localhost:5001/pulsr-73f51/us-central1/createClaim`
- `http://localhost:5001/pulsr-73f51/us-central1/redeemClaim`

You can test them directly via the web app or using curl/Postman.

## Switching Back to Production

To use the live Firebase project:

1. Set `VITE_USE_FIREBASE_EMULATORS=false` in `web/.env`
2. Restart the web app

**Warning:** Live Firebase usage will incur charges if you exceed free tier limits.

## Troubleshooting

### Emulators won't start
- Make sure ports 4000, 5001, 8080, 9000, 9099 are not in use
- Check that you have Firebase CLI installed: `npm install -g firebase-tools`

### Web app connects to live Firebase instead of emulators
- Verify `VITE_USE_FIREBASE_EMULATORS=true` in `web/.env`
- Check browser console for "Connecting to Firebase Emulators..." message
- Restart the web dev server

### Functions not working
- Ensure emulators are running before starting the web app
- Check Functions emulator logs in the Emulator UI (http://localhost:4000)

## Deployment

When ready to deploy to production:

1. Test with emulators first
2. Deploy functions: `cd functions && npm run deploy`
3. Deploy hosting: `firebase deploy --only hosting`

Remember: Deploying functions requires the Blaze plan (paid). Stay on Spark plan for development using emulators.
