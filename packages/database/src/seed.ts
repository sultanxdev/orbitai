import { createDatabaseClient } from "./client.js";
import { SYNTHETIC_DEMO_PROPERTIES } from "./index.js";
import { deployments, phoneNumbers, properties, tenants } from "./schema.js";

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to seed PostgreSQL");
  }

  const { db, pool } = createDatabaseClient(databaseUrl);
  try {
    await db
      .insert(tenants)
      .values({
        id: "tenant_demo_ggn",
        name: "OrbitAI Gurgaon Synthetic Demo",
        status: "active",
        timezone: "Asia/Kolkata",
        plan: "launch"
      })
      .onConflictDoNothing();

    await db
      .insert(deployments)
      .values({
        id: "dep_demo_01",
        tenantId: "tenant_demo_ggn",
        environment: "staging",
        runtimeMode: "livekit_cloud",
        status: "active"
      })
      .onConflictDoNothing();

    await db
      .insert(phoneNumbers)
      .values({
        id: "did_demo_01",
        tenantId: "tenant_demo_ggn",
        deploymentId: "dep_demo_01",
        e164Number: "+911240000001",
        provider: "demo_sip",
        active: true
      })
      .onConflictDoNothing();

    for (const prop of SYNTHETIC_DEMO_PROPERTIES) {
      await db
        .insert(properties)
        .values({
          id: prop.id,
          tenantId: prop.tenantId,
          title: prop.title,
          city: prop.city,
          area: prop.area,
          propertyType: prop.propertyType,
          intent: prop.intent,
          bhk: prop.bhk,
          priceInr: prop.priceInr,
          currency: prop.currency,
          areaSqFt: prop.areaSqFt,
          readiness: prop.readiness,
          availabilityStatus: prop.availabilityStatus,
          source: prop.source,
          lastVerifiedAt: new Date(prop.lastVerifiedAt)
        })
        .onConflictDoNothing();
    }

    console.log(JSON.stringify({ level: "info", event: "seed_complete", count: SYNTHETIC_DEMO_PROPERTIES.length }));
  } finally {
    await pool.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seed().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
