#!/bin/bash

echo "🔧 Database Setup Helper"
echo "========================"
echo ""
echo "Choose your database option:"
echo "1. Use Supabase (Recommended - Free & Easy)"
echo "2. Use Local PostgreSQL"
echo "3. Use Docker PostgreSQL"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
  1)
    echo ""
    echo "📝 Supabase Setup Instructions:"
    echo "1. Go to https://supabase.com and sign up (free)"
    echo "2. Create a new project"
    echo "3. Go to Settings > Database"
    echo "4. Copy the Connection string (URI format)"
    echo "5. Paste it below"
    echo ""
    read -p "Enter your Supabase DATABASE_URL: " db_url
    if [ ! -z "$db_url" ]; then
      # Update .env.local
      if [ -f .env.local ]; then
        # Remove old DATABASE_URL line
        sed -i.bak '/^DATABASE_URL=/d' .env.local
        # Add new DATABASE_URL at the top after comments
        echo "DATABASE_URL=\"$db_url\"" >> .env.local
        echo "✅ Updated DATABASE_URL in .env.local"
      fi
    fi
    ;;
  2)
    echo ""
    echo "📝 Local PostgreSQL Setup:"
    echo "Make sure PostgreSQL is installed and running"
    read -p "Enter DATABASE_URL (e.g., postgresql://user:password@localhost:5432/mcpbuilder): " db_url
    if [ ! -z "$db_url" ]; then
      if [ -f .env.local ]; then
        sed -i.bak '/^DATABASE_URL=/d' .env.local
        echo "DATABASE_URL=\"$db_url\"" >> .env.local
        echo "✅ Updated DATABASE_URL in .env.local"
      fi
    fi
    ;;
  3)
    echo ""
    echo "🐳 Starting PostgreSQL in Docker..."
    docker run --name mcp-postgres \
      -e POSTGRES_PASSWORD=postgres \
      -e POSTGRES_DB=mcpbuilder \
      -p 5432:5432 \
      -d postgres:15
    
    if [ $? -eq 0 ]; then
      echo "✅ PostgreSQL container started"
      db_url="postgresql://postgres:postgres@localhost:5432/mcpbuilder"
      if [ -f .env.local ]; then
        sed -i.bak '/^DATABASE_URL=/d' .env.local
        echo "DATABASE_URL=\"$db_url\"" >> .env.local
        echo "✅ Updated DATABASE_URL in .env.local"
      fi
      echo "⏳ Waiting for database to be ready..."
      sleep 5
    else
      echo "❌ Failed to start Docker container. Make sure Docker is running."
      exit 1
    fi
    ;;
  *)
    echo "Invalid choice"
    exit 1
    ;;
esac

echo ""
echo "📦 Running database migrations..."
npm run db:generate
npm run db:migrate

echo ""
echo "✅ Database setup complete!"
echo ""
echo "You can now run: npx tsx scripts/create-test-user.ts"

