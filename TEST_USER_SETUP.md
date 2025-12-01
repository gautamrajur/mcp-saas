# Test User Setup Guide

## Test User Credentials

Once your database is set up, you can log in with:

- **Email:** `test@example.com`
- **Password:** `test123456`

## Quick Database Setup

### Option 1: Supabase (Recommended - 2 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Create a new project
3. Go to **Settings** → **Database**
4. Copy the **Connection string** (URI format)
5. Update `.env.local`:
   ```bash
   DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres"
   ```
6. Run migrations:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```
7. Create test user:
   ```bash
   npx tsx scripts/create-test-user.ts
   ```

### Option 2: Docker PostgreSQL

1. Make sure Docker Desktop is running
2. Run the setup script:
   ```bash
   ./scripts/setup-database.sh
   ```
   Choose option 3 when prompted
3. Create test user:
   ```bash
   npx tsx scripts/create-test-user.ts
   ```

### Option 3: Local PostgreSQL

1. Make sure PostgreSQL is installed and running
2. Create database:
   ```sql
   CREATE DATABASE mcpbuilder;
   ```
3. Update `.env.local` with your connection string:
   ```env
   DATABASE_URL="postgresql://your-username:your-password@localhost:5432/mcpbuilder"
   ```
4. Run migrations:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```
5. Create test user:
   ```bash
   npx tsx scripts/create-test-user.ts
   ```

## After Setup

Once the test user is created, you can:

1. Go to `http://localhost:3000/auth/signin`
2. Enter:
   - Email: `test@example.com`
   - Password: `test123456`
3. Click "Sign in with Credentials"

The Credentials provider has already been added to the auth system, so login will work immediately!

