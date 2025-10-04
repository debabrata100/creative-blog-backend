import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../prisma/client";
import { hashPassword, validatePassword } from "./user.service";
import { PasswordResetToken, User } from "../generated/prisma";
import { Request, Response } from "express";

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

export const generateAndSaveRefreshToken = async (
  userId: string,
  req: Request,
  res: Response
) => {
  const ipAddress =
    (req.headers["x-forwarded-for"] as string) ||
    req.ip ||
    req.socket.remoteAddress ||
    "Unknown IP";

  const deviceName =
    [
      req.useragent?.isMobile ? "Mobile" : "Desktop",
      req.useragent?.browser,
      req.useragent?.version,
      req.useragent?.os,
      req.useragent?.platform,
    ]
      .filter(Boolean)
      .join(" ") || "Unknown device";

  const token = crypto.randomBytes(40).toString("hex");
  await saveRefreshToken(userId, token, `${deviceName} - ${ipAddress}`); // save to DB
  // set refresh token in HTTP-only cookie
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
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

export const saveRefreshToken = async (
  userId: string,
  refreshToken: string,
  device: string
) => {
  const existingToken = await getExistingRefreshToken(userId, device);
  if (existingToken) {
    // delete existing token for same user and device
    await deleteRefreshTokenById(existingToken.id);
  }
  // save new refresh token
  return await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: await hashPassword(refreshToken),
      device,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days expiry
    },
  });
};

// check if refresh token already exist for same user and device
export const getExistingRefreshToken = async (
  userId: string,
  device: string
) => {
  return await prisma.refreshToken.findFirst({
    where: { userId, device, expiresAt: { gt: new Date() } },
  });
};

export const getRefreshToken = async (token: string) => {
  const tokens = await prisma.refreshToken.findMany({
    where: { expiresAt: { gt: new Date() } },
  });
  for (const storedToken of tokens) {
    const isMatch = await validatePassword(token, storedToken.tokenHash);
    if (isMatch) {
      return storedToken;
    }
  }
  return null;
};

export const deleteRefreshTokenById = async (id: string) => {
  await prisma.refreshToken.deleteMany({
    where: { id },
  });
};

export const deleteRefreshToken = async (userId: string, token: string) => {
  const tokens = await prisma.refreshToken.findMany({
    where: { userId },
  });
  for (const storedToken of tokens) {
    const isMatch = await validatePassword(token, storedToken.tokenHash);
    if (isMatch) {
      await prisma.refreshToken.deleteMany({
        where: { id: storedToken.id },
      });
      return;
    }
  }
};

export const deleteAllRefreshTokensForUser = async (userId: string) => {
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });
};
