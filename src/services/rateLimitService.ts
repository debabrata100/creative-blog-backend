import prisma from "../prisma/client";

type RateLimitPayload = {
  userId: string;
  ip: string;
  count: number;
  route: string;
};

export const createRateLimit = async ({
  userId,
  ip,
  route,
  count,
}: RateLimitPayload) => {
  await prisma.rateLimit.create({
    data: {
      userId,
      ip,
      route,
      count,
      windowStart: new Date(),
    },
  });
};

export const getRateLimitRecord = async (
  userId: string,
  ip: string,
  route: string,
  windowStart: Date
) => {
  return await prisma.rateLimit.findFirst({
    where: {
      OR: [{ userId: userId ?? undefined }, { userId: null, ip }],
      route,
      windowStart: { gte: windowStart },
    },
  });
};

// increment rate limit count
export const incrementRateLimitCount = async (id: number) => {
  await prisma.rateLimit.update({
    where: { id },
    data: { count: { increment: 1 } },
  });
};

// delete old rate limit record for same ip or userId and route
export const deleteRateLimitById = async ({
  ip,
  userId,
  route,
}: Partial<RateLimitPayload>) => {
  // delete record where ip or userId and route match
  await prisma.rateLimit.deleteMany({
    where: {
      OR: [{ userId: userId ?? undefined }, { userId: null, ip }],
      route,
    },
  });
};
