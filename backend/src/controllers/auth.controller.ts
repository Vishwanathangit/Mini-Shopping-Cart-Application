import type { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import type { LoginInput, RegisterInput } from '../types/auth.types';
import { sendSuccess } from '../utils/api-response';
import { AppError } from '../utils/app-error';
import { asyncHandler } from '../utils/async-handler';
import {
  clearAuthCookies,
  REFRESH_TOKEN_COOKIE,
  setAuthCookies,
} from '../utils/cookie';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.register(req.body as RegisterInput);
  return sendSuccess(res, 201, 'User registered successfully', { user });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await authService.login(req.body as LoginInput);
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  return sendSuccess(res, 200, 'Logged in successfully', { user });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  if (!refreshToken) {
    throw new AppError('Refresh token is missing', 401);
  }

  try {
    const { user, tokens } = await authService.refreshSession(refreshToken);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return sendSuccess(res, 200, 'Session refreshed successfully', { user });
  } catch (error) {
    clearAuthCookies(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  await authService.logout(refreshToken);
  clearAuthCookies(res);
  return sendSuccess(res, 200, 'Logged out successfully', null);
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const user = await authService.getCurrentUser(req.user.id);
  return sendSuccess(res, 200, 'Current user retrieved successfully', { user });
});
