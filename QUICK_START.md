# Quick Start Guide - How to Check Everything Works

## Step 1: Install Dependencies

```bash
npm install --legacy-peer-deps
```

This will install all required packages. The `--legacy-peer-deps` flag handles the React Query version compatibility.

## Step 2: Set Up Environment Variables

Create `.env.local` file:

```bash
cp .env.example .env.local
```

**Minimum required variables:**

```env
# Database (REQUIRED)
DATABASE_URL="postgresql://user:password@localhost:5432/mcpbuilder"

# NextAuth (REQUIRED)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"

# Encryption (REQUIRED)
ENCRYPTION_KEY="generate-with: openssl rand -hex 32"
```

**Optional (for full functionality):**

```env
# OAuth Providers
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Email
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASSWORD=""
EMAIL_FROM="noreply@example.com"

# Stripe (for billing)
STRIPE_SECRET_KEY=""
STRIPE_PUBLISHABLE_KEY=""
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""

# Redis (for queues)
REDIS_URL="redis://localhost:6379"
```

## Step 3: Set Up Database

### Option A: Using Supabase (Easiest)

1. Go to [supabase.com](https://supabase.com) and create a free project
2. Go to Settings > Database
3. Copy the connection string (format: `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`)
4. Add to `.env.local` as `DATABASE_URL`

### Option B: Local PostgreSQL

1. Install PostgreSQL
2. Create database:
   ```sql
   CREATE DATABASE mcpbuilder;
   ```
3. Update `DATABASE_URL` in `.env.local`

### Generate and Run Migrations

```bash
# Generate migrations from schema
npm run db:generate

# Apply migrations to database
npm run db:migrate
```

## Step 4: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 5: Check Everything Works

### ✅ Check 1: Homepage Loads
- Visit `http://localhost:3000`
- Should see landing page with "Build MCP Servers Without Code"

### ✅ Check 2: Authentication
- Click "Get Started" or go to `/auth/signup`
- Try signing up with:
  - Email (if SMTP configured)
  - GitHub (if OAuth configured)
  - Google (if OAuth configured)

### ✅ Check 3: Onboarding
- After signup, should redirect to `/onboarding`
- Create an organization
- Should redirect to `/dashboard`

### ✅ Check 4: Dashboard
- Should see dashboard with:
  - Stats cards (Active Servers, API Calls, etc.)
  - Recent servers section
  - Quick actions

### ✅ Check 5: Create Server
- Click "Create Server" or go to `/dashboard/servers/new`
- Fill in name and description
- Click "Create Server"
- Should redirect to edit page

### ✅ Check 6: Visual Builder
- On server edit page, click "Open Visual Builder"
- Should see:
  - Left sidebar with components
  - Canvas in the middle
  - Right panel (when component selected)

### ✅ Check 7: Add Tool
- In builder, click "Custom Tool" from sidebar
- Right panel should show tool configurator
- Fill in name, description, JSON schema
- Click "Save"

### ✅ Check 8: Connectors
- Go to `/dashboard/connectors`
- Should see connector library (may be empty if not seeded)
- To seed connectors, run the seed script

### ✅ Check 9: Analytics
- Go to `/dashboard/analytics`
- Should see charts and metrics
- Go to a server's analytics: `/dashboard/servers/[id]/analytics`

### ✅ Check 10: Testing
- Go to `/dashboard/servers/[id]/test`
- Select a tool
- Enter parameters
- Click "Run Test"

## Common Issues & Fixes

### Issue: "Cannot find module" errors
**Fix:** Run `npm install --legacy-peer-deps`

### Issue: Database connection error
**Fix:** 
- Check `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Verify database exists

### Issue: NextAuth errors
**Fix:**
- Ensure `NEXTAUTH_SECRET` is set
- Check `NEXTAUTH_URL` matches your domain
- For OAuth, verify callback URLs match

### Issue: TypeScript errors
**Fix:**
- Run `npm install` again
- Check all imports are correct
- Some errors may resolve after installing dependencies

### Issue: tRPC errors
**Fix:**
- Ensure database migrations are run
- Check server is running
- Verify environment variables

## Testing Checklist

- [ ] Homepage loads
- [ ] Can sign up
- [ ] Can sign in
- [ ] Onboarding works
- [ ] Dashboard displays
- [ ] Can create server
- [ ] Can edit server
- [ ] Visual builder opens
- [ ] Can add tool
- [ ] Can add resource
- [ ] Can add prompt
- [ ] Connectors page loads
- [ ] Analytics page loads
- [ ] Test page works
- [ ] Logs page loads
- [ ] Team management works
- [ ] Billing page loads
- [ ] Docs page loads

## Next Steps After Verification

1. **Seed Default Connectors:**
   ```bash
   # Create a script to seed connectors
   node -e "require('./lib/db/seed').seedConnectors()"
   ```

2. **Configure OAuth Providers:**
   - Set up GitHub/Google OAuth apps
   - Add credentials to `.env.local`

3. **Set Up Stripe (for billing):**
   - Create Stripe account
   - Get API keys
   - Add to `.env.local`

4. **Deploy to Production:**
   - Set up production database
   - Configure environment variables
   - Deploy to Vercel/Railway

## Need Help?

- Check `README.md` for detailed setup
- Check `SETUP.md` for environment setup
- Check `FINAL_SUMMARY.md` for feature overview

