import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { headers } from "next/headers";

export async function createContext() {
  const session = await getServerSession(authOptions);

  return {
    db,
    session,
    userId: session?.user?.id as string | undefined,
    orgId: session?.user?.orgId as string | undefined,
    headers: await headers(),
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

