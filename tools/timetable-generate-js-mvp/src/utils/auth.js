// Authentication utilities (pure functions)
import bcrypt from 'bcryptjs';
import { getUserByEmail, getUserById } from '../database/queries.js';

/**
 * Hash password
 * @param {string} password - Plain password
 * @returns {Promise<string>} Hashed password
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

/**
 * Verify password
 * @param {string} password - Plain password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

/**
 * Authenticate user
 * @param {Object} db - Database connection
 * @param {string} email - User email
 * @param {string} password - Plain password
 * @returns {Promise<Object|null>} User object or null
 */
export async function authenticateUser(db, email, password) {
  const user = getUserByEmail(db, email);

  if (!user) {
    return null;
  }

  const valid = await verifyPassword(password, user.pass_hash);

  if (!valid) {
    return null;
  }

  // Return user without password hash
  const { pass_hash, ...userWithoutHash } = user;
  return userWithoutHash;
}

/**
 * Authentication middleware
 * @param {Object} db - Database connection
 * @returns {Function} Express middleware
 */
export function requireAuth(db) {
  return (req, res, next) => {
    if (!req.session?.userId) {
      return res.redirect('/login');
    }

    // Load user from session
    const user = getUserById(db, req.session.userId);

    if (!user) {
      req.session.destroy();
      return res.redirect('/login');
    }

    // Attach user to request (without password hash)
    const { pass_hash, ...userWithoutHash } = user;
    req.user = userWithoutHash;

    next();
  };
}

/**
 * Role check middleware
 * @param {string[]} allowedRoles - Allowed roles
 * @returns {Function} Express middleware
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.redirect('/login');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).send('Forbidden: Insufficient permissions');
    }

    next();
  };
}
