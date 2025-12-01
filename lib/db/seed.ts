// Seed script to populate default connectors
import { db } from "./index";
import { connectors } from "./schema";
import { defaultConnectors } from "@/lib/connectors";

export async function seedConnectors() {
  for (const connector of defaultConnectors) {
    try {
      await db.insert(connectors).values(connector).onConflictDoNothing();
    } catch (error) {
      console.error(`Error seeding connector ${connector.slug}:`, error);
    }
  }
  console.log("Connectors seeded successfully");
}

