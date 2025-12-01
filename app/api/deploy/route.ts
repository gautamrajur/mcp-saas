import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { mcpServers, mcpTools, mcpResources, mcpPrompts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { deployServer } from "@/lib/deployment/deployer";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { serverId, environment } = await req.json();

    // Get server with all related data
    const server = await db.query.mcpServers.findFirst({
      where: eq(mcpServers.id, serverId),
      with: {
        tools: true,
        resources: true,
        prompts: true,
      },
    });

    if (!server) {
      return NextResponse.json({ error: "Server not found" }, { status: 404 });
    }

    // Deploy server
    const result = await deployServer(
      {
        server,
        tools: server.tools || [],
        resources: server.resources || [],
        prompts: server.prompts || [],
      },
      {
        serverId,
        environment: environment || "development",
        platform: "fly",
      }
    );

    if (result.success) {
      // Update deployment record
      // TODO: Create deployment record in database
      return NextResponse.json({
        success: true,
        url: result.url,
        logs: result.logs,
      });
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Deployment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

