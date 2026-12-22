/**
 * Seed Prisma Postgres from the deterministic demo seed.
 * Usage: DATABASE_URL=... bun run db:seed
 * Writes app_state + records (the tables the Go API reads/writes).
 */
import { PrismaClient } from '@prisma/client';
import seed from '../internal/store/seed.json';

const prisma = new PrismaClient();

async function main() {
  const envelope = seed as unknown as {
    entities: Record<string, Record<string, unknown>>;
  };
  await prisma.appState.upsert({
    where: { id: 1 },
    create: { id: 1, data: envelope as never },
    update: { data: envelope as never },
  });
  for (const [collection, records] of Object.entries(envelope.entities)) {
    for (const [id, data] of Object.entries(records)) {
      await prisma.record.upsert({
        where: { collection_id: { collection, id } },
        create: { collection, id, data: data as never },
        update: { data: data as never },
      });
    }
  }
  console.log('seeded', Object.keys(envelope.entities).length, 'collections');
}

main().finally(() => prisma.$disconnect());
