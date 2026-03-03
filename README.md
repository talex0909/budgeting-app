# BudgetFlow - Personal Finance Manager

A modern full-stack budgeting application built with Next.js, TypeScript, TailwindCSS, Prisma, and NextAuth.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, TailwindCSS
- **Backend**: Next.js API Routes, Prisma ORM v7
- **Database**: PostgreSQL
- **Auth**: NextAuth v5 (email/password, Google, GitHub)
- **Charts**: Recharts
- **UI**: Custom components with Lucide icons

## Features

- 🔐 **Authentication** - Email/password, Google, GitHub sign-in
- 💰 **Accounts** - Manage multiple financial accounts (cash, bank, credit, savings)
- 📊 **Dashboard** - Visual overview with charts and summary cards
- 💸 **Transactions** - Full CRUD with filtering, search, and pagination
- 🎯 **Budgets** - Monthly budgets with progress tracking
- 🏷️ **Categories** - Custom income/expense categories with colors
- 💱 **Multi-currency** - USD, EUR, GBP, RON and more
- 🔄 **Transfers** - Transfer funds between accounts
- 🌓 **Theme** - Light/dark mode support

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and auth secrets

# Generate Prisma client
npx prisma generate

# Run database migrations
npm run db:push

# Seed with demo data (optional)
npm run db:seed

# Start development server
npm run dev
```

### Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/budgeting_app"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_ID="your-github-app-id"
GITHUB_SECRET="your-github-app-secret"
```

### Demo Account

After seeding, you can log in with:
- **Email**: demo@example.com
- **Password**: password123

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login & signup pages
│   ├── (dashboard)/     # Protected dashboard pages
│   ├── api/             # API routes
│   └── page.tsx         # Landing page
├── components/
│   ├── charts/          # Recharts components
│   ├── layout/          # Sidebar, Topbar, DashboardLayout
│   └── ui/              # Reusable UI components
├── context/             # React context (Currency)
├── lib/                 # Prisma, Auth, Currency utilities
└── types/               # TypeScript types
prisma/
├── schema.prisma        # Database schema
└── seed.ts              # Seed data
```
