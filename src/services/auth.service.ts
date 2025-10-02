import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../prisma/client";
import { hashPassword, validatePassword } from "./user.service";
import { PasswordResetToken, User } from "../generated/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret";
const JWT_EXPIRES_IN = "1h";

export const generateToken = (user: User) => {
  return jwt.sign(
    { id: user.id, email: user.email, tokenVersion: user.tokenVersion },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
    }
  );
};

type JwtPayload = {
  email: string;
  iat: number;
  exp: number;
  tokenVersion: number;
};

export const verifyToken = (token: string): JwtPayload | any => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

export const createPasswordResetToken = async (userId: string) => {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = await hashPassword(token);
  const finalHash = await hashPassword(tokenHash);
  const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

  // save reset token in DB
  await prisma.passwordResetToken.create({
    data: {
      tokenHash: finalHash,
      userId,
      expiresAt,
    },
  });

  return tokenHash;
};

type ResetRecordWithUser = PasswordResetToken & { user: User };

// Finds a matching reset record by comparing the provided token with hashed tokens in the DB
export const getMatchedResetRecordByToken = async (
  token: string
): Promise<ResetRecordWithUser | null> => {
  const resetRecords = await prisma.passwordResetToken.findMany({
    where: { expiresAt: { gt: new Date() } },
    include: { user: true },
  });
  // find matching token by comparing hash
  for (const record of resetRecords) {
    const isMatch = await validatePassword(token, record.tokenHash);
    if (isMatch) {
      return record;
    }
  }
  return null;
};

export const invalidateResetToken = async (userId: string) => {
  await prisma.passwordResetToken.deleteMany({
    where: { userId },
  });
};
