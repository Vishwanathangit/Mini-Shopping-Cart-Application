import { eq } from 'drizzle-orm';
import { db } from '../config/database';
import { carts, refreshTokens, users } from '../database/schema';
import type {
  AuthResult,
  LoginInput,
  RegisterInput,
} from '../types/auth.types';
import type { SafeUser } from '../types/user.types';
import { AppError } from '../utils/app-error';
import { hashPassword, hashToken, verifyPassword } from '../utils/password';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/token';

function toSafeUser(user: typeof users.$inferSelect): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function register(input: RegisterInput): Promise<SafeUser> {
  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, input.email),
  });

  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await hashPassword(input.password);

  const createdUser = await db.transaction(async (tx) => {
    const [newUser] = await tx
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        password: passwordHash,
      })
      .returning();

    if (!newUser) {
      throw new AppError('Failed to create user', 500);
    }

    await tx.insert(carts).values({
      userId: newUser.id,
    });

    return newUser;
  });

  return toSafeUser(createdUser);
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, input.email),
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await verifyPassword(input.password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    name: user.name,
  });
  const refresh = generateRefreshToken(user.id);

  await db.insert(refreshTokens).values({
    userId: user.id,
    tokenHash: hashToken(refresh.token),
    expiresAt: refresh.expiresAt,
  });

  return {
    user: toSafeUser(user),
    tokens: {
      accessToken,
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt,
    },
  };
}

export async function refreshSession(
  incomingRefreshToken: string
): Promise<AuthResult> {
  const payload = verifyRefreshToken(incomingRefreshToken);
  const incomingHash = hashToken(incomingRefreshToken);

  const storedToken = await db.query.refreshTokens.findFirst({
    where: eq(refreshTokens.tokenHash, incomingHash),
  });

  if (!storedToken) {
    // Valid signature but missing in DB indicates token reuse; revoke all sessions for this user.
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, payload.sub));
    throw new AppError(
      'Refresh token reuse detected. Please log in again.',
      401
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    await db.delete(refreshTokens).where(eq(refreshTokens.id, storedToken.id));
    throw new AppError('Refresh token has expired', 401);
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, storedToken.userId),
  });

  if (!user) {
    await db.delete(refreshTokens).where(eq(refreshTokens.id, storedToken.id));
    throw new AppError('User not found', 401);
  }

  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    name: user.name,
  });
  const nextRefresh = generateRefreshToken(user.id);

  await db.transaction(async (tx) => {
    await tx
      .delete(refreshTokens)
      .where(eq(refreshTokens.id, storedToken.id));

    await tx.insert(refreshTokens).values({
      userId: user.id,
      tokenHash: hashToken(nextRefresh.token),
      expiresAt: nextRefresh.expiresAt,
    });
  });

  return {
    user: toSafeUser(user),
    tokens: {
      accessToken,
      refreshToken: nextRefresh.token,
      refreshExpiresAt: nextRefresh.expiresAt,
    },
  };
}

export async function logout(incomingRefreshToken?: string): Promise<void> {
  if (!incomingRefreshToken) {
    return;
  }

  const tokenHash = hashToken(incomingRefreshToken);
  await db
    .delete(refreshTokens)
    .where(eq(refreshTokens.tokenHash, tokenHash));
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return toSafeUser(user);
}
