import { db } from "../db";
import { schools, teachers, dataMigrations } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface SeedDefinition {
  version: string;
  description: string;
  run: () => Promise<void>;
}

export const seeds: SeedDefinition[] = [
  {
    version: "001_initial_teachers",
    description: "Add initial teacher: Miss. Shazia Faisal",
    run: async () => {
      const [school] = await db
        .insert(schools)
        .values({ name: "Default School" })
        .onConflictDoNothing()
        .returning();

      if (!school) {
        const [existingSchool] = await db
          .select()
          .from(schools)
          .where(eq(schools.name, "Default School"));
        
        if (existingSchool) {
          await db
            .insert(teachers)
            .values({
              name: "Miss. Shazia Faisal",
              schoolId: existingSchool.id,
            })
            .onConflictDoNothing();
        }
      } else {
        await db
          .insert(teachers)
          .values({
            name: "Miss. Shazia Faisal",
            schoolId: school.id,
          })
          .onConflictDoNothing();
      }

      console.log("✓ Added teacher: Miss. Shazia Faisal");
    },
  },
];

export async function runSeeds() {
  console.log("Starting seed process...\n");

  for (const seed of seeds) {
    const [existing] = await db
      .select()
      .from(dataMigrations)
      .where(eq(dataMigrations.version, seed.version));

    if (existing) {
      console.log(`⊘ Skipping ${seed.version}: ${seed.description} (already applied)`);
      continue;
    }

    console.log(`→ Running ${seed.version}: ${seed.description}`);
    await seed.run();

    await db.insert(dataMigrations).values({
      version: seed.version,
    });

    console.log(`✓ Completed ${seed.version}\n`);
  }

  console.log("Seed process completed successfully!");
}
