import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { createDatabaseUrl } from './database-url';

const adapter = new PrismaPg(
  { connectionString: createDatabaseUrl() },
  { schema: process.env.PGSCHEMA ?? 'public' }
);

export const prisma = new PrismaClient({ adapter });