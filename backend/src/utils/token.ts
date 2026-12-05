import crypto from 'crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type {
  JwtAccessPayload,
  JwtRefreshPayload,
} from '../types/auth.types';
import { AppError } from './app-error';

const DURATION_MULTIPLIERS_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export function parseDurationToMs(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration.trim());
  if (!match) {
    const numeric = Number(duration);
    if (!Number.isNaN(numeric) && numeric > 0) {
      return numeric * 1000;
    }
    throw new AppError(`Invalid duration format: ${duration}`, 500);
  }

  const value = Number(match[1]);
  const unit = match[2];
  const multiplier = unit ? DURATION_MULTIPLIERS_MS[unit] : undefined;

  if (!multiplier) {
    throw new AppError(`Unsupported duration unit: ${duration}`, 500);
  }

  return value * multiplier;
}

export function generateAccessToken(payload: {
  id: string;
  email: string;
  name: string;
}): string {
  const tokenPayload: JwtAccessPayload = {
    sub: payload.id,
    email: payload.email,
    name: payload.name,
    type: 'access',
  };

  return jwt.sign(tokenPayload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export function generateRefreshToken(userId: string): {
  token: string;
  expiresAt: Date;
} {
  const tokenPayload: JwtRefreshPayload = {
    sub: userId,
    jti: crypto.randomUUID(),
    type: 'refresh',
  };

  const token = jwt.sign(tokenPayload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as SignOptions['expiresIn'],
  });

  const expiresAt = new Date(
    Date.now() + parseDurationToMs(env.REFRESH_TOKEN_EXPIRES_IN)
  );

  return { token, expiresAt };
}

export function verifyAccessToken(token: string): JwtAccessPayload {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET
    ) as JwtAccessPayload;

    if (decoded.type !== 'access' || !decoded.sub) {
      throw new AppError('Invalid access token', 401);
    }

    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError('Invalid or expired access token', 401);
  }
}

export function verifyRefreshToken(token: string): JwtRefreshPayload {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET
    ) as JwtRefreshPayload;

    if (decoded.type !== 'refresh' || !decoded.sub) {
      throw new AppError('Invalid refresh token', 401);
    }

    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError('Invalid or expired refresh token', 401);
  }
}
