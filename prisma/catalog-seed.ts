import { PrismaClient } from "@prisma/client";
import { seedSkillCatalog } from "./catalog";

const db = new PrismaClient();
seedSkillCatalog(db).finally(() => db.$disconnect());
