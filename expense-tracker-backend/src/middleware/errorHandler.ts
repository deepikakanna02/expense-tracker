import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/validate';

export const notFound = (_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Not found' });
};

// Express 5 forwards rejected promises from async handlers here.
export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ success: false, message: err.message });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Something went wrong' });
};
