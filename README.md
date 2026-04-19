# TrackFlow

A collaboration and release workspace for AI-native indie artists and small music teams. TrackFlow is the system of record after creation and before release.

## Features

### Core Functionality
- **Authentication**: Email/password signup and login with secure session management
- **Workspaces**: Multi-user workspace support with role-based permissions (Owner, Admin, Contributor, Viewer)
- **Projects & Tracks**: Organize music into projects containing multiple tracks with status workflows
- **File Management**: Upload and version audio, lyrics, artwork, and documents with version history
- **Collaborators**: Add and manage collaborators with roles (Artist, Producer, Songwriter, Engineer, etc.)
- **Split Sheets**: Manage master and composition splits with 100% validation and approval workflows
- **Comments & Approvals**: Comment on projects/tracks with @mentions, submit approvals or request changes
- **Release Metadata**: Track release information with readiness checklists
- **Export**: Export complete release packets with metadata, credits, and splits (JSON and PDF)
- **Dashboard**: Overview of projects, tracks by status, pending approvals, and upcoming releases

### Tech Stack
- **Framework**: Next.js 14 with App Router
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: TanStack Query
- **Storage**: S3-compatible object storage
- **Validation**: Zod schemas
- **Testing**: Vitest

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database
- (Optional) MinIO or S3-compatible storage for file uploads

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd trackflow
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/trackflow?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-change-in-production"

# S3-compatible Storage (optional for dev)
S3_ENDPOINT="http://localhost:9000"
S3_REGION="us-east-1"
S3_BUCKET="trackflow"
S3_ACCESS_KEY_ID="minioadmin"
S3_SECRET_ACCESS_KEY="minioadmin"
```

4. Set up the database:
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed demo data
npm run db:seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

### Demo Accounts

After seeding, you can log in with these demo accounts:

| Email | Password | Role |
|-------|----------|------|
| nova@example.com | password123 | Indie Artist (Owner) |
| label@example.com | password123 | Label Owner |
| alex@example.com | password123 | Producer (Contributor) |
| anr@example.com | password123 | A&R (Admin) |

## Project Structure

```
trackflow/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Demo data seeding
├── src/
│   ├── app/             # Next.js App Router pages
│   │   ├── (auth)/      # Authentication pages
│   │   ├── (dashboard)/ # Protected dashboard pages
│   │   └── api/         # API routes
│   ├── components/      # React components
│   │   ├── ui/          # Base UI components
│   │   ├── layout/      # Layout components
│   │   ├── projects/    # Project-related components
│   │   ├── tracks/      # Track-related components
│   │   └── team/        # Team management components
│   ├── lib/             # Utility functions
│   │   ├── auth.ts      # Authentication config
│   │   ├── prisma.ts    # Database client
│   │   ├── permissions.ts # Role-based permissions
│   │   ├── storage.ts   # S3 storage utilities
│   │   ├── utils.ts     # General utilities
│   │   └── validations.ts # Zod schemas
│   └── types/           # TypeScript types
└── ...
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test -- --watch

# Run tests once
npm run test:run
```

## Database Management

```bash
# View database in Prisma Studio
npm run db:studio

# Create a migration
npm run db:migrate

# Reset database and re-seed
npm run db:push --force-reset && npm run db:seed
```

## API Routes

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/[...nextauth]` - NextAuth endpoints

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create project
- `GET /api/projects/[projectId]` - Get project details
- `PATCH /api/projects/[projectId]` - Update project
- `DELETE /api/projects/[projectId]` - Delete project

### Tracks
- `GET /api/projects/[projectId]/tracks` - List tracks
- `POST /api/projects/[projectId]/tracks` - Create track
- `GET /api/projects/[projectId]/tracks/[trackId]` - Get track details
- `PATCH /api/projects/[projectId]/tracks/[trackId]` - Update track
- `DELETE /api/projects/[projectId]/tracks/[trackId]` - Delete track

### Files
- `POST /api/projects/[projectId]/tracks/[trackId]/files` - Upload file
- `PATCH /api/projects/[projectId]/tracks/[trackId]/files/[fileId]` - Update file
- `DELETE /api/projects/[projectId]/tracks/[trackId]/files/[fileId]` - Delete file
- `GET /api/projects/[projectId]/tracks/[trackId]/files/[fileId]/download` - Get download URL

### Collaborators
- `POST /api/projects/[projectId]/tracks/[trackId]/collaborators` - Add collaborator
- `PATCH /api/projects/[projectId]/tracks/[trackId]/collaborators/[id]` - Update
- `DELETE /api/projects/[projectId]/tracks/[trackId]/collaborators/[id]` - Remove

### Splits
- `PUT /api/projects/[projectId]/tracks/[trackId]/splits` - Update all splits
- `GET /api/projects/[projectId]/tracks/[trackId]/splits/export` - Export as PDF

### Comments & Approvals
- `POST /api/projects/[projectId]/tracks/[trackId]/comments` - Add comment
- `POST /api/projects/[projectId]/tracks/[trackId]/approvals` - Submit approval

### Release Metadata
- `PATCH /api/projects/[projectId]/tracks/[trackId]/release` - Update metadata

### Export
- `GET /api/projects/[projectId]/tracks/[trackId]/export` - Export release packet

## V2 Extensions

Future features to consider:

### Distribution Integration
- Connect to DistroKid, TuneCore, CD Baby APIs
- Automated delivery of release packets
- Status sync from distributors

### Advanced Analytics
- Track performance metrics
- Revenue tracking per split
- Streaming data aggregation

### Payments & Royalties
- Split-based payment distribution
- Payment history and reporting
- Integration with payment processors

### Enhanced Collaboration
- Real-time collaboration features
- In-app audio player with waveform visualization
- Timestamped comments on audio files
- Version comparison tools

### AI Features
- AI-generated metadata suggestions
- Automatic genre/mood detection
- Smart release date recommendations

### Mobile App
- React Native mobile app
- Push notifications for approvals
- Quick file uploads from mobile

### Legal & Compliance
- Contract template generation
- Digital signature integration
- Rights management automation

## Deployment (Vercel + Supabase)

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Go to **Settings → Database** and copy connection strings

### 2. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

### 3. Deploy to Vercel
1. Import your repo at [vercel.com](https://vercel.com)
2. Add environment variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | `postgresql://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | `postgresql://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:5432/postgres` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` |
| `NEXTAUTH_SECRET` | Generate with `openssl rand -base64 32` |

3. Deploy

### 4. Initialize Database
After first deploy, run migrations via Vercel CLI or locally:
```bash
npx prisma db push
npx prisma db seed
```

### Using Supabase Storage (Optional)
To use Supabase Storage instead of S3, update `src/lib/storage.ts` to use the Supabase JS client.

## License

MIT
