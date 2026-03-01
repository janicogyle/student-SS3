import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { pool } from '../config/db';
import { AuthenticatedUser } from '../types/express';

const JWT_SECRET: string = process.env.JWT_SECRET || 'fallback-secret-change-this';
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '24h';

interface LoginResult {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
  };
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
}

/**
 * Authenticate user with email and password
 */
export const login = async (
  email: string,
  password: string
): Promise<LoginResult> => {
  try {
    // Query user by email
    const query = `
      SELECT id, email, password_hash, first_name, last_name, role, is_active
      FROM users
      WHERE email = $1
    `;
    
    const result = await pool.query<UserRow>(query, [email.toLowerCase()]);

    // Check if user exists
    if (result.rows.length === 0) {
      return {
        success: false,
        message: 'Invalid email or password',
      };
    }

    const user = result.rows[0];

    // Check if account is active
    if (!user.is_active) {
      return {
        success: false,
        message: 'Account is disabled. Contact administrator.',
      };
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return {
        success: false,
        message: 'Invalid email or password',
      };
    }

    // Update last_login timestamp
    await pool.query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // Generate JWT token
    const tokenOptions: SignOptions = {
      expiresIn: JWT_EXPIRES_IN,
    };

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name,
      },
      JWT_SECRET,
      tokenOptions
    );

    return {
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name,
      },
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      message: 'An error occurred during login',
    };
  }
};

/**
 * Verify JWT token and return user data
 */
export const verifyToken = (token: string): AuthenticatedUser | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      firstName: decoded.firstName,
      lastName: decoded.lastName,
    };
  } catch (error) {
    return null;
  }
};
