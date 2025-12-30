# Fiscana - Receipt Tracking App

A production-grade cross-platform B2C receipt tracking mobile app built with React Native/Expo and Supabase.

## Features (Phase 1)

- 📸 Receipt photo capture and storage
- 🔐 Email/password authentication
- 📊 Expense categorization
- 🏪 Merchant tracking
- ☁️ Cloud sync with Supabase

## Tech Stack

- **Mobile**: React Native with Expo SDK, TypeScript
- **Navigation**: Expo Router (file-based routing)
- **State Management**: TanStack Query (server), Zustand (local)
- **Forms**: React Hook Form + Zod
- **Backend**: Supabase (Auth, Database, Storage, Edge Functions)
- **Testing**: Jest + React Native Testing Library

## Prerequisites

- Node.js 20+
- npm 10+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Studio (for emulator)
- Supabase account

## Getting Started

### 1. Clone and Install

```bash
cd Fiscana
npm install
```

### 2. Configure Environment

Copy the example environment file and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Supabase project URL and anon key:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Setup Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the SQL migrations in order:
   ```bash
   # Or use Supabase CLI
   supabase db push
   ```
3. Deploy Edge Functions:
   ```bash
   supabase functions deploy process-receipt
   ```

### 4. Run the App

```bash
# Start Expo development server
npm start

# Or run directly on platform
npm run ios     # iOS Simulator
npm run android # Android Emulator
```

## Project Structure

```
Fiscana/
├── app/                    # Expo Router screens
│   ├── (auth)/            # Auth stack (public)
│   └── (tabs)/            # Tab navigator (protected)
├── src/
│   ├── components/        # Reusable UI components
│   ├── hooks/             # Custom hooks (including TanStack Query)
│   ├── lib/               # External service clients
│   ├── repositories/      # Data access layer
│   ├── stores/            # Zustand stores
│   ├── types/             # TypeScript types
│   ├── utils/             # Utility functions
│   └── validation/        # Zod schemas
├── supabase/
│   ├── migrations/        # SQL migrations
│   └── functions/         # Edge Functions
└── assets/                # Images, fonts
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run ios` | Run on iOS Simulator |
| `npm run android` | Run on Android Emulator |
| `npm run typecheck` | TypeScript type check |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm test` | Run tests |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `EXPO_PUBLIC_ENV` | Environment (development/staging/production) |

## Database Schema

- **profiles**: User profile data (synced with auth.users)
- **categories**: Expense categories (system + user-defined)
- **merchants**: Merchants/stores
- **receipts**: Receipt records with status tracking
- **receipt_items**: Individual line items from receipts

All tables have Row Level Security (RLS) enabled.

## Contributing

1. Create a feature branch
2. Make changes
3. Run `npm run typecheck && npm run lint && npm test`
4. Submit a pull request

## License

Private - All rights reserved
