import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/app-error';
import { ACCESS_TOKEN_COOKIE } from '../utils/cookie';
import { verifyAccessToken } from '../utils/token';

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.[ACCESS_TOKEN_COOKIE] as string | undefined;

  if (!token) {
    next(new AppError('Authentication required', 401));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
    };
    next();
  } catch (error) {
    next(error);
  }
}
