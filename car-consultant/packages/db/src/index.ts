import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export const getSession = async (id: string) => {
  return prisma.session.findUnique({ where: { id } });
};

export const upsertSession = async (id: string, lastAgent: string | null, slots: Record<string, unknown>) => {
  return prisma.session.upsert({
    where: { id },
    update: { lastAgent, slots },
    create: { id, lastAgent, slots },
  });
};
