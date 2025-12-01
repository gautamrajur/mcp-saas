#!/bin/bash

echo "🔧 Setting up environment variables..."
echo ""

# Check if .env.local already exists
if [ -f ".env.local" ]; then
    echo "⚠️  .env.local already exists!"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Keeping existing .env.local"
        exit 0
    fi
fi

# Generate secrets
echo "Generating secrets..."
NEXTAUTH_SECRET=$(openssl rand -base64 32)
ENCRYPTION_KEY=$(openssl rand -hex 32)

# Create .env.local from template
if [ -f "env.template" ]; then
    cp env.template .env.local
    
    # Replace secrets
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s|your-secret-key-here-generate-with-openssl-rand-base64-32|$NEXTAUTH_SECRET|g" .env.local
        sed -i '' "s|your-32-byte-hex-key-generate-with-openssl-rand-hex-32|$ENCRYPTION_KEY|g" .env.local
    else
        # Linux
        sed -i "s|your-secret-key-here-generate-with-openssl-rand-base64-32|$NEXTAUTH_SECRET|g" .env.local
        sed -i "s|your-32-byte-hex-key-generate-with-openssl-rand-hex-32|$ENCRYPTION_KEY|g" .env.local
    fi
    
    echo "✅ Created .env.local with generated secrets"
    echo ""
    echo "📝 Next steps:"
    echo "1. Edit .env.local and set DATABASE_URL"
    echo "   - Option A: Use Supabase (free): https://supabase.com"
    echo "   - Option B: Use local PostgreSQL"
    echo ""
    echo "2. (Optional) Add OAuth credentials for GitHub/Google login"
    echo ""
    echo "3. Run: npm run db:generate"
    echo "   Then: npm run db:migrate"
    echo ""
    echo "4. Start server: npm run dev"
    echo ""
else
    echo "❌ env.template not found!"
    exit 1
fi

