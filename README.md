# Pastebin Lite

A simple, lightweight pastebin service built with Next.js and Prisma, where users can quickly store and share text content by generating a shareable link.

## Features

- Create and share text pastes with shareable URLs
- Optional time-based expiration (TTL in seconds)
- Optional view-count limits
- Clean, simple UI
- RESTful API
- Safe HTML rendering (XSS protection)
- TEST_MODE support for deterministic testing

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL database (for production, use Neon or similar)
- For local development, you can use SQLite by changing the datasource in `prisma/schema.prisma`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pastebin-lite
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set your `DATABASE_URL`. For production with Neon Postgres:
```
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
```

For local development with SQLite (update `prisma/schema.prisma` to use `provider = "sqlite"`):
```
DATABASE_URL="file:./dev.db"
```

4. Set up the database:
```bash
npm run db:generate
npm run db:push
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

### `GET /api/healthz`

Health check endpoint. Returns HTTP 200 with JSON response indicating if the application can access its persistence layer.

**Response:**
```json
{
  "ok": true
}
```

### `POST /api/pastes`

Create a new paste.

**Request Body:**
```json
{
  "content": "Your paste content here",
  "ttl_seconds": 3600,  // Optional: time-to-live in seconds (integer >= 1)
  "max_views": 5        // Optional: maximum number of views (integer >= 1)
}
```

**Rules:**
- `content`: Required, must be a non-empty string
- `ttl_seconds`: Optional, must be an integer >= 1 if provided
- `max_views`: Optional, must be an integer >= 1 if provided

**Response (201):**
```json
{
  "id": "clx...",
  "url": "https://your-app.vercel.app/p/clx..."
}
```

**Error Responses (4xx):**
- Invalid input returns appropriate 4xx status with JSON error body

### `GET /api/pastes/:id`

Retrieve a paste by ID. Each successful API fetch counts as one view.

**Response (200):**
```json
{
  "content": "Your paste content here",
  "remaining_views": 4,  // null if unlimited
  "expires_at": "2026-01-01T00:00:00.000Z"  // null if no TTL
}
```

**Unavailable Cases (404):**
- Paste not found
- Paste has expired (TTL reached)
- View limit exceeded

All unavailable cases return HTTP 404 with JSON error body.

### `GET /p/:id`

View a paste in the browser (HTML). Each view counts toward the view limit.

**Response (200):**
- Returns HTML page containing the paste content (safely rendered)

**Unavailable Cases (404):**
- Paste not found
- Paste has expired
- View limit exceeded

## Persistence Layer

This application uses **PostgreSQL** (via Prisma) as the persistence layer. For production deployment on Vercel, use Neon Postgres or a similar managed PostgreSQL service.

The database schema includes:
- `Paste` model with:
  - `id` (CUID)
  - `content` (text)
  - `createdAt` (timestamp)
  - `expiresAt` (timestamp, nullable)
  - `viewCount` (integer, default 0)
  - `maxViews` (integer, nullable)

## TEST_MODE Support

For deterministic testing, the application supports TEST_MODE:

1. Set environment variable: `TEST_MODE=1`
2. Send requests with header: `x-test-now-ms: <milliseconds since epoch>`

When TEST_MODE is enabled, the `x-test-now-ms` header is used as the current time for expiry logic only. If the header is absent, the real system time is used.

## Design Decisions

1. **PostgreSQL over SQLite**: Chosen for production deployment on serverless platforms (Vercel), where in-memory storage is insufficient. PostgreSQL provides reliable persistence across requests.

2. **View counting on both API and HTML endpoints**: Both `/api/pastes/:id` and `/p/:id` increment the view count to ensure consistent behavior regardless of access method.

3. **Atomic view counting**: View count is incremented in a single database transaction to prevent race conditions under concurrent load.

4. **Safe HTML rendering**: Paste content is HTML-escaped when rendered in the browser to prevent XSS attacks.

5. **Constraint enforcement**: Pastes become unavailable as soon as either constraint (TTL or max_views) is triggered, whichever comes first.

6. **TEST_MODE for deterministic testing**: Allows automated tests to control time for expiry testing without waiting for real time to pass.

## Pages

- `/` - Home page with paste creation form
- `/p/[id]` - View a paste by ID

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and apply migrations
- `npm run db:studio` - Open Prisma Studio

## Deployment

### Vercel (Recommended)

1. Push your code to a Git repository
2. Import the project in Vercel
3. Set up environment variables:
   - `DATABASE_URL` - Your Neon Postgres connection string
   - `TEST_MODE` - Set to `1` if you want to enable test mode (optional)
4. Deploy

The application will automatically build and deploy.

## License

MIT
