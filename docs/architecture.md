# Healthians Platform Architecture

## System Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js Web   │────▶│   NestJS API    │────▶│  PostgreSQL     │
│   (Port 3000)   │     │   (Port 3001)   │     │  (Port 5432)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Redis         │
                       │  (Port 6379)    │
                       └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Lab Partner   │
                       │   Webhooks      │
                       └─────────────────┘
```

## Monorepo Structure

```
healthians-clone/
├── apps/
│   ├── api/                 # NestJS backend
│   └── web/                 # Next.js 14 frontend
├── packages/
│   ├── ui/                  # Shared React component library
│   └── shared-types/        # TypeScript types shared across apps
├── prisma/                  # Database schema & migrations
├── docker/                  # Docker configuration
└── docs/                    # Documentation
```

## Technology Stack

### Frontend (apps/web)
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **State**: TanStack Query + Zustand
- **Forms**: React Hook Form + Zod
- **Auth**: Clerk
- **Charts**: Recharts

### Backend (apps/api)
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT + Passport
- **Validation**: class-validator + class-transformer
- **Docs**: Swagger/OpenAPI
- **Caching**: Redis

### Shared UI (packages/ui)
- **Components**: shadcn/ui + Radix UI primitives
- **Icons**: Lucide React
- **Build**: Vite + TypeScript
- **Storybook**: Component documentation

## Key Domain Models

### User & Health Profile
- Users can have health profiles with life stage, menstrual status, conditions
- Privacy flags for discreet packaging, private results
- Family member management

### Test Packages
- Categorized: GENERAL, WOMENS_HEALTH, PREGNANCY, FERTILITY, MENOPAUSE
- Cycle-day guidance for optimal testing windows
- Pregnancy trimester-specific packages
- Sensitivity flags for discreet handling

### Booking Flow
- Cycle-aware scheduling with optimal biomarker timing
- Real-time phlebotomist tracking (future)
- Family booking support

### Lab Integration
- Structured webhook for interpretations
- Pregnancy-trimester-aware reference ranges
- Cycle-day-aware flagging
- Trend data for longitudinal views

### Clinical Orders (Provider Portal)
- Provider-mediated access for trans/non-binary users
- Organ-based eligibility
- Clinical notes and organ inventory

## API Endpoints

### Health Profile
- `GET /health-profile` - Get user profile
- `POST /health-profile` - Create/update profile
- `POST /health-profile/wizard` - Life-stage wizard
- `GET /health-profile/recommendations` - Personalized packages
- `POST /health-profile/calculate-cycle-day` - Cycle calculation

### Packages
- `GET /packages` - List with filters
- `GET /packages/womens-health` - Women's health category
- `GET /packages/recommended` - Personalized recommendations
- `GET /packages/:code` - Package details

### Bookings
- `POST /bookings` - Create booking
- `GET /bookings` - User's bookings
- `GET /bookings/:id` - Booking details
- `POST /bookings/calculate-cycle-day` - Cycle calculation
- `GET /bookings/optimal-slots/:packageCode` - Optimal timing slots
- `DELETE /bookings/:id` - Cancel booking
- `PATCH /bookings/:id/reschedule` - Reschedule

### Lab Integration
- `POST /lab/interpretation` - Receive lab webhook
- `GET /reports/:bookingId/interpretation` - Get interpretation

### Clinical Orders (Provider)
- `POST /clinical-orders` - Create clinical order
- `GET /clinical-orders` - Provider's orders
- `GET /clinical-orders/patient/:patientId` - Patient orders
- `PATCH /clinical-orders/:id/status` - Update status

### Auth
- `POST /auth/register` - Register
- `POST /auth/login` - Login
- `POST /auth/refresh` - Refresh token
- `GET /auth/me` - Current user

## Data Flow Examples

### Booking with Cycle Awareness
1. User enters LMP → API calculates cycle day
2. API returns optimal/suboptimal biomarkers for that day
3. User selects slot tagged with biomarker suitability
4. Booking stored with cycleDayAtBooking and optimalWindow flag

### Lab Interpretation Flow
1. Lab processes sample → Generates structured JSON
2. Lab POSTs to `/lab/interpretation` with HMAC signature
3. API validates → Stores interpretation → Updates booking status
4. User views report → Frontend renders structured interpretation cards

### Provider Clinical Order
1. Provider logs into `/provider` portal
2. Searches patient → Selects package → Enters clinical notes + organ inventory
3. Creates clinical order → Routed to lab with clinical context
4. Patient sees "Doctor-recommended panel" in their dashboard

## Security Considerations

- JWT access tokens (15min) + refresh tokens (7d)
- Bcrypt password hashing (12 rounds)
- Helmet.js for HTTP headers
- CORS restricted to frontend origin
- Lab webhook HMAC verification
- Role-based access control (USER, PROVIDER, ADMIN)
- Privacy flags for sensitive data handling

## Deployment

### Development
```bash
docker-compose -f docker/docker-compose.yml up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

### Production
- Build Docker images for API and Web
- Use managed PostgreSQL (RDS/Cloud SQL)
- Use managed Redis (ElastiCache/Cloud Memorystore)
- Configure Clerk for production
- Set up CI/CD with GitHub Actions
- Configure monitoring (Sentry, PostHog)