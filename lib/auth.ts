import { NextAuthOptions } from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import { db } from "@/lib/db";
import { organizations, orgMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// Build providers array conditionally
const providers = [];

// GitHub OAuth Provider
if (
  process.env.GITHUB_CLIENT_ID &&
  process.env.GITHUB_CLIENT_SECRET &&
  process.env.GITHUB_CLIENT_ID !== "" &&
  process.env.GITHUB_CLIENT_SECRET !== ""
) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    })
  );
}

// Google OAuth Provider
if (
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.GOOGLE_CLIENT_ID !== "" &&
  process.env.GOOGLE_CLIENT_SECRET !== ""
) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    })
  );
}

// Email Provider (optional)
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
  providers.push(
    EmailProvider({
      server: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM || "noreply@mcpbuilder.com",
    })
  );
}

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db),
  providers,
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        
        // Get user's primary organization
        const org = await db.query.organizations.findFirst({
          where: eq(organizations.ownerId, user.id),
        });
        
        if (org) {
          session.user.orgId = org.id;
        }
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      try {
        // After first sign in, create organization if it doesn't exist
        if (user.email) {
          const existingOrg = await db.query.organizations.findFirst({
            where: eq(organizations.ownerId, user.id),
          });

          if (!existingOrg) {
            // Create default organization
            const orgSlug = user.email.split("@")[0].toLowerCase().replace(/[^a-z0-9-]/g, "-");
            const [newOrg] = await db.insert(organizations).values({
              name: `${user.name || "My"} Organization`,
              slug: orgSlug,
              ownerId: user.id,
              subscriptionTier: "free",
            }).returning();

            // Add user as owner
            await db.insert(orgMembers).values({
              orgId: newOrg.id,
              userId: user.id,
              role: "owner",
            });
          }
        }
        return true;
      } catch (error) {
        console.error("Error in signIn callback:", error);
        // Don't block sign in if org creation fails
        return true;
      }
    },
  },
  debug: process.env.NODE_ENV === "development",
  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signout",
    error: "/auth/error",
  },
  session: {
    strategy: "database",
  },
};

