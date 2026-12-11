# Healthians Clone - Women's Health Diagnostic Platform

A comprehensive diagnostic platform with women's health focus, featuring cycle-aware booking, personalized packages, and provider-mediated clinical orders.

## Quick Start

### Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL 16+
- Redis 7+

### Installation

```bash
# Clone and install
git clone <repo>
cd healthians-clone
pnpm install

# Set up environment
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# Start database
docker-compose -f docker/docker-compose.yml up -d postgres redis

# Run migrations & seed
pnpm db:migrate
pnpm db:seed

# Start development
pnpm dev
```

### Access Points
- **Web App**: http://localhost:3000
- **API**: http://localhost:3001/api/v1
- **Health Check**: http://localhost:3001/api/v1/health
- **Swagger Docs**: http://localhost:3001/api/docs
- **Storybook**: http://localhost:6006

### Seeded Demo Accounts (after `pnpm db:seed`)
- **Patient**: `patient@healthians.dev` / `Patient@123`
- **Provider**: `provider@healthians.dev` / `Provider@123`

## Project Structure

```
healthians-clone/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js 14 frontend
├── packages/
│   ├── ui/           # Shared React component library
│   └── shared-types/ # Shared TypeScript types
├── prisma/           # Database schema & seeds
├── docker/           # Docker configuration
└── docs/             # Documentation
```

## Key Features

### Women's Health Focus
- **Life Stage Wizard**: 4-step onboarding → personalized package recommendations
- **Cycle-Aware Booking**: LMP input → optimal biomarker timing → slot selection
- **Core Packages**: PCOS, Fertility, Thyroid, Pregnancy (3 trimesters), Menopause
- **Discreet Packaging**: No branding for sensitive tests (fertility, STI, pregnancy)
- **Private Results**: PIN-protected sensitive reports

### Technical Highlights
- **Monorepo**: Turborepo + pnpm workspaces
- **Shared UI**: shadcn/ui + Radix + Tailwind (light/dark mode)
- **Type Safety**: Shared types across frontend/backend
- **Lab Integration**: Structured webhook with HMAC verification
- **Provider Portal**: Clinical orders with organ-based eligibility

## Development Commands

```bash
# Run all dev servers
pnpm dev

# Build all packages
pnpm build

# Database
pnpm db:generate    # Generate Prisma client
pnpm db:push        # Push schema changes
pnpm db:migrate     # Run migrations
pnpm db:seed        # Seed test packages

# Linting & Testing
pnpm lint
pnpm test

# Storybook
pnpm storybook
```

## Environment Variables

### API (apps/api/.env)
```env
DATABASE_URL="postgresql://healthians:healthians_dev_password@localhost:5432/healthians?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
LAB_WEBHOOK_SECRET="your-lab-webhook-secret-change-in-production"
LAB_API_KEY="lab-dev-key-change-in-production"
PORT=3001
FRONTEND_URL="http://localhost:3000"
REDIS_URL="redis://localhost:6379"
```

### Web (apps/web/.env)
```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api/v1"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## API Documentation

See [Lab Integration API Spec](docs/lab-integration-api.md) and [Architecture Overview](docs/architecture.md).

## Testing

```bash
# Unit tests
pnpm test

# E2E tests (when configured)
pnpm test:e2e
```

## Deployment

### Docker
```bash
docker-compose -f docker/docker-compose.yml up --build -d
```

### Manual
```bash
pnpm build
# Deploy apps/api/dist and apps/web/.next to your hosting
```

## License

MIT