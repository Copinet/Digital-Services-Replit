# Copinet Serviços Digitais

## Overview

Copinet Serviços Digitais is a Brazilian digital services mobile application for a copy/print shop business ("Copinet") located in Cubatão, Brazil. The app allows customers to browse services (document printing, copies, graphic design, document issuance), place orders, scan documents (RG/CNH), chat with support, find store locations, and manage their profile. It's built as an Expo React Native app with a Node.js/Express backend server, using a PostgreSQL database with Drizzle ORM.

The app is primarily in Portuguese (pt-BR) and targets Brazilian customers needing print shop and document services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Mobile/Web App)
- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture (`newArchEnabled: true`)
- **Routing**: Expo Router v6 with file-based routing. Tab navigation with 4 main tabs: Home (index), Services, Orders, Profile. Additional screens: service-detail, category-services, scanner, chat, stores, quick-print, order-detail
- **State Management**: React Query (`@tanstack/react-query`) for server state, local React state (`useState`) for UI state
- **Local Storage**: AsyncStorage (`@react-native-async-storage/async-storage`) for persisting user profiles, orders, scanned documents, and chat messages client-side (see `lib/storage.ts`)
- **Fonts**: Nunito font family via `@expo-google-fonts/nunito` (Regular, Medium, SemiBold, Bold, ExtraBold)
- **UI/UX**: Custom components with a gold/silver/charcoal color scheme (see `constants/colors.ts`). Uses expo-haptics for tactile feedback, expo-linear-gradient, expo-blur, expo-glass-effect for visual effects
- **Camera/Document Scanning**: expo-camera with CameraView for document scanning (RG/CNH). Simulated OCR (no real OCR integration yet)
- **File Handling**: expo-document-picker and expo-image-picker for the quick-print feature. expo-file-system for file operations
- **Error Handling**: Custom ErrorBoundary class component with ErrorFallback UI

### Backend (API Server)
- **Framework**: Express.js v5 running on Node.js
- **Location**: `server/` directory with `index.ts` (entry), `routes.ts` (API routes), `storage.ts` (data access layer)
- **Current State**: Minimal — routes file creates an HTTP server but has no application routes yet. Storage uses in-memory `MemStorage` class (Map-based), not yet connected to PostgreSQL
- **CORS**: Dynamic CORS configuration supporting Replit dev/deployment domains and localhost origins
- **Static Serving**: In production, serves static web build from `dist/` directory. In development, proxies to Metro bundler via `http-proxy-middleware`
- **Build**: Server is bundled with esbuild for production (`server:build` script)

### Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` — currently only has a `users` table with `id` (UUID), `username`, and `password` fields
- **Validation**: Uses `drizzle-zod` for generating Zod schemas from Drizzle table definitions
- **Migrations**: Output to `./migrations` directory, managed via `drizzle-kit push`
- **Connection**: Expects `DATABASE_URL` environment variable for PostgreSQL connection
- **Note**: The storage layer (`server/storage.ts`) currently uses in-memory storage and is NOT connected to the Drizzle/PostgreSQL database. This needs to be wired up.

### Shared Code
- `shared/schema.ts` contains database schema and types shared between frontend and backend
- Path aliases: `@/*` maps to project root, `@shared/*` maps to `./shared/*`

### Build & Deployment
- **Development**: Two processes — `expo:dev` for the Expo/Metro bundler, `server:dev` for the Express server (using tsx)
- **Production**: Static web build via custom `scripts/build.js`, server bundled with esbuild
- **Platform Support**: iOS, Android, and Web. iPad support is disabled. Portrait orientation only
- **Replit Integration**: Configured for Replit deployment with environment variables (`REPLIT_DEV_DOMAIN`, `REPLIT_DOMAINS`, `REPLIT_INTERNAL_APP_DOMAIN`)

### Key Design Decisions
1. **Client-side storage as primary data store**: Orders, profiles, and chat messages are stored in AsyncStorage on the device, not in the backend database. The backend is scaffolded but not yet fully utilized for data persistence.
2. **Simulated features**: The chat has auto-reply logic (not real-time), and document scanning uses simulated OCR (manual data entry after photo capture).
3. **Monorepo structure**: Frontend and backend share the same repository with a shared schema directory, enabling type safety across the stack.

## External Dependencies

### Core Services
- **PostgreSQL**: Database (configured via `DATABASE_URL` env var, provisioned by Replit)
- **Expo**: Build and development platform for React Native

### Key npm Packages
- `expo-router` — File-based navigation
- `@tanstack/react-query` — Server state management
- `drizzle-orm` + `drizzle-kit` — Database ORM and migrations
- `drizzle-zod` + `zod` — Schema validation
- `express` v5 — Backend HTTP server
- `pg` — PostgreSQL client
- `@react-native-async-storage/async-storage` — Client-side persistence
- `expo-camera` — Document scanning camera
- `expo-document-picker` / `expo-image-picker` — File selection for printing
- `expo-file-system` — File operations
- `expo-haptics` — Haptic feedback
- `expo-linear-gradient` / `expo-blur` / `expo-glass-effect` — Visual effects
- `http-proxy-middleware` — Dev server proxy to Metro bundler
- `patch-package` — Applies patches to dependencies on postinstall

### Environment Variables
- `DATABASE_URL` — PostgreSQL connection string
- `EXPO_PUBLIC_DOMAIN` — Public domain for API requests from the client
- `REPLIT_DEV_DOMAIN` — Replit development domain
- `REPLIT_DOMAINS` — Comma-separated list of Replit domains for CORS
- `REPLIT_INTERNAL_APP_DOMAIN` — Replit deployment domain