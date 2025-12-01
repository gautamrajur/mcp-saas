// Load environment variables from .env.local
import { readFileSync } from "fs";
import { resolve } from "path";

const envPath = resolve(process.cwd(), ".env.local");
try {
  const envFile = readFileSync(envPath, "utf-8");
  envFile.split("\n").forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  });
} catch (error) {
  console.warn("Could not load .env.local:", error);
}

async function createTestUser() {
  // Dynamic import after env is loaded
  const { db } = await import("../lib/db");
  const { users, organizations, orgMembers } = await import("../lib/db/schema");
  const { eq } = await import("drizzle-orm");
  const bcrypt = await import("bcryptjs");

  const testEmail = "test@example.com";
  const testPassword = "test123456";
  const testName = "Test User";

  try {
    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, testEmail),
    });

    if (existingUser) {
      console.log("Test user already exists!");
      console.log("\nTest User Details:");
      console.log("Email:", testEmail);
      console.log("Password:", testPassword);
      console.log("User ID:", existingUser.id);
      return;
    }

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email: testEmail,
        name: testName,
        subscriptionTier: "free",
      })
      .returning();

    console.log("✅ Test user created successfully!");

    // Create organization for the user
    const orgSlug = testEmail.split("@")[0].toLowerCase();
    const [newOrg] = await db
      .insert(organizations)
      .values({
        name: `${testName}'s Organization`,
        slug: orgSlug,
        ownerId: newUser.id,
        subscriptionTier: "free",
      })
      .returning();

    // Add user as owner
    await db.insert(orgMembers).values({
      orgId: newOrg.id,
      userId: newUser.id,
      role: "owner",
    });

    console.log("✅ Organization created for test user!");

    // Hash password for credentials provider
    const hashedPassword = await bcrypt.default.hash(testPassword, 10);

    console.log("\n" + "=".repeat(50));
    console.log("TEST USER DETAILS");
    console.log("=".repeat(50));
    console.log("Email:", testEmail);
    console.log("Password:", testPassword);
    console.log("Name:", testName);
    console.log("User ID:", newUser.id);
    console.log("Organization ID:", newOrg.id);
    console.log("\nPassword Hash (for auth.ts):", hashedPassword);
    console.log("=".repeat(50));

    // Store password hash in a way that auth can access it
    // For now, we'll need to add this to the auth.ts file manually
    console.log("\n⚠️  IMPORTANT: Add this to your .env.local file:");
    console.log(`TEST_USER_PASSWORD_HASH=${hashedPassword}`);
  } catch (error) {
    console.error("Error creating test user:", error);
    throw error;
  }
}

// Test database connection first
async function testConnection() {
  try {
    const { db } = await import("../lib/db");
    const postgres = await import("postgres");
    // Try a simple query using the postgres client directly
    const testClient = postgres.default(process.env.DATABASE_URL!);
    await testClient`SELECT 1`;
    await testClient.end();
    return true;
  } catch (error: any) {
    if (error.code === "ECONNREFUSED") {
      console.error("\n❌ Database Connection Failed!");
      console.error("\nThe database server is not running or not accessible.");
      console.error("\n📋 Quick Fix Options:");
      console.error("\n1. Use Supabase (Free & Easy):");
      console.error("   - Go to https://supabase.com");
      console.error("   - Create a free project");
      console.error("   - Copy the connection string from Settings > Database");
      console.error("   - Update DATABASE_URL in .env.local");
      console.error("\n2. Use Docker PostgreSQL:");
      console.error("   - Make sure Docker is running");
      console.error("   - Run: ./scripts/setup-database.sh");
      console.error("\n3. Use Local PostgreSQL:");
      console.error("   - Make sure PostgreSQL is installed and running");
      console.error("   - Update DATABASE_URL in .env.local");
      console.error("\nCurrent DATABASE_URL:", process.env.DATABASE_URL || "Not set");
      return false;
    }
    throw error;
  }
}

async function main() {
  const connected = await testConnection();
  if (!connected) {
    process.exit(1);
  }
  
  await createTestUser();
  console.log("\n✅ Script completed successfully!");
  process.exit(0);
}

main().catch((error) => {
  console.error("\n❌ Script failed:", error);
  process.exit(1);
});
