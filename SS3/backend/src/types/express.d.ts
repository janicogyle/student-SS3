import { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'vpaa' | 'registrar' | 'gradcomm' | 'admin' | 'viewer';
  firstName: string;
  lastName: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
