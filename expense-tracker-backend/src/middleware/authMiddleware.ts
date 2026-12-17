import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
};

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const header = req.header('Authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied' });
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { id: number };
    res.locals.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired, please log in again' });
  }
};

/** The signed-in user's id, set by `authenticate`. */
export const userIdOf = (res: Response): number => res.locals.userId as number;
