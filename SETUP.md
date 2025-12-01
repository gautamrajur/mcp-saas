# Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

3. **Set up database:**
   ```bash
   # Make sure PostgreSQL is running
   # Update DATABASE_URL in .env.local
   
   # Generate migrations
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   ```

4. **Generate NextAuth secret:**
   ```bash
   openssl rand -base64 32
   # Add to NEXTAUTH_SECRET in .env.local
   ```

5. **Generate encryption key:**
   ```bash
   openssl rand -hex 32
   # Add to ENCRYPTION_KEY in .env.local
   ```

6. **Run development server:**
   ```bash
   npm run dev
   ```

## Database Setup

### Using Supabase (Recommended for Development)

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy the connection string from Settings > Database
3. Add to `DATABASE_URL` in `.env.local`

### Using Local PostgreSQL

1. Install PostgreSQL
2. Create database:
   ```sql
   CREATE DATABASE mcpbuilder;
   ```
3. Update `DATABASE_URL`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/mcpbuilder"
   ```

## OAuth Setup (Optional)

### GitHub

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create new OAuth App
3. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Secret to `.env.local`

### Google

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Secret to `.env.local`

## Next Steps

After setup, you can:
- Sign up at `/auth/signup`
- Create your first server at `/dashboard/servers/new`
- Explore the dashboard at `/dashboard`

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running
- Check `DATABASE_URL` format
- Ensure database exists

### NextAuth Issues

- Verify `NEXTAUTH_SECRET` is set
- Check `NEXTAUTH_URL` matches your domain
- For OAuth, verify callback URLs match

### TypeScript Errors

- Run `npm install` to ensure all packages are installed
- Some errors may resolve after installing dependencies

