import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import * as userService from "../services/user.service";
import { logger } from "../utils/logger";
import { ApiError } from "../middlewares/errorHandler";
import redis from "../lib/redis";

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      throw new ApiError(
        400,
        "All fields (username, email, password) are required"
      );
    }
    const isExistingUser = await userService.getUserByEmail(email);
    if (isExistingUser) {
      throw new ApiError(409, "User with this email already exists");
    }
    const user = await userService.createUser({ username, email, password });
    const token = authService.generateToken(user);
    // generate refresh token, save in db and set it in HTTP-only cookie
    await authService.generateAndSaveRefreshToken(user.id, req, res);

    // save token version in redis for quick access
    await redis.set(`user:${email}:tokenVersion`, user.tokenVersion);

    logger.info("User signed up successfully", { id: user.id, email });
    res.status(201).json({ success: true, data: { username, email }, token });
  } catch (error) {
    logger.error("Error during signup", { error });
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }
    const user = await userService.getUserByEmail(email);
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }
    const isPasswordValid = await userService.validatePassword(
      password,
      user.password
    );
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }
    const token = authService.generateToken(user);

    // generate refresh token, save in db and set it in HTTP-only cookie
    await authService.generateAndSaveRefreshToken(user.id, req, res);

    // save token version in redis for quick access
    await redis.set(`user:${email}:tokenVersion`, user.tokenVersion);

    logger.info("User logged in successfully", { id: user.id, email });
    res.status(200).json({
      success: true,
      data: { username: user.username, email: user.email },
      token,
    });
  } catch (error) {
    console.error(error);
    logger.error("Error during login", { error });
    next(error);
  }
};

export async function requestPasswordReset(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email } = req.body;
    if (!email) {
      throw new ApiError(400, "Email is required");
    }

    const user = await userService.getUserByEmail(email);
    if (!user) {
      // To prevent email enumeration, respond with success even if user not found
      logger.warn("Password reset requested for non-existent email", { email });
      return res.status(200).json({
        success: true,
        message:
          "If that email is registered, you will receive a password reset link.",
      });
    }

    const resetToken = await authService.createPasswordResetToken(user.id);

    // In a real application, send the resetToken via email to the user.
    // Here, we just log it for demonstration purposes.
    logger.info("Password reset token generated", { email, resetToken });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    // await sendEmail(user.email, "Password Reset", `Reset link: ${resetLink}`);
    res.status(200).json({
      success: true,
      message: "Password reset link has been sent to your email.",
      resetLink, // For testing purposes; remove in production
    });
  } catch (error) {
    logger.error("Error during password reset request", { error });
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      throw new ApiError(400, "Token and new password are required");
    }

    const machedRecord = await authService.getMatchedResetRecordByToken(token);

    if (!machedRecord) {
      throw new ApiError(400, "Invalid or expired token");
    }

    // update the user's password and increment token version
    userService.updateUserPassword(machedRecord.userId, newPassword);

    // Invalidate the used token
    await authService.invalidateResetToken(machedRecord.userId);

    logger.info("Password reset successfully", {
      email: machedRecord.user.email,
    });

    res
      .status(200)
      .json({ success: true, message: "Password has been reset successfully" });
  } catch (error) {
    logger.error("Error during password reset", { error });
    next(error);
  }
}

export async function refreshToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      throw new ApiError(401, "Refresh token missing");
    }

    const storedToken = await authService.getRefreshToken(refreshToken);
    if (!storedToken) {
      throw new ApiError(401, "Invalid refresh token");
    }

    const user = await userService.getUserById(storedToken.userId);
    if (!user) {
      throw new ApiError(401, "User not found");
    }

    const newAccessToken = authService.generateToken(user);

    // generate a new refresh token and invalidate the old one
    await authService.generateAndSaveRefreshToken(user.id, req, res);
    // delete the old refresh token
    await authService.deleteRefreshTokenById(storedToken.id);

    logger.info("Refresh token used to generate new access token for", {
      email: user.email,
      device: storedToken.device,
    });

    res.status(200).json({
      success: true,
      token: newAccessToken,
    });
  } catch (error) {
    logger.error("Error during token refresh", { error });
    next(error);
  }
}
// Logout user from current device
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user;
    if (!user) {
      throw new ApiError(401, "Unauthorized");
    }
    // delete the refresh token from DB
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await authService.deleteRefreshToken(user.id, refreshToken);
      // Clear the cookie
      res.clearCookie("refreshToken");
    }
    res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    logger.error("Error during logout", { error });
    next(error);
  }
};
// Logout User from all devices and invalidate all user sessions by incrementing tokenVersion
export const logoutAllDevices = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user;
    if (!user) {
      throw new ApiError(401, "Unauthorized");
    }
    // Increment tokenVersion to invalidate all tokens
    await userService.incrementTokenVersion(user.id);
    // delete all refresh tokens for the user
    await authService.deleteAllRefreshTokensForUser(user.id);
    // Clear the cookie
    res.clearCookie("refreshToken");
    // clear token version from redis
    await redis.del(`user:${user.email}:tokenVersion`);

    res
      .status(200)
      .json({ success: true, message: "Logged out from all devices" });
  } catch (error) {
    logger.error("Error during logout from all devices", { error });
    next(error);
  }
};
