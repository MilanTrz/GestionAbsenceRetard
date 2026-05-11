import crypto from 'crypto';

/**
 * Generates a secure random token for password reset
 * @returns A random token string
 */
export function generatePasswordResetToken(): string {
	return crypto.randomBytes(32).toString('hex');
}

/**
 * Gets the expiration time for a password reset token (48 hours from now)
 * @returns A Date object representing 48 hours from now
 */
export function getPasswordTokenExpiration(): Date {
	const expirationDate = new Date();
	expirationDate.setHours(expirationDate.getHours() + 48);
	return expirationDate;
}

/**
 * Checks if a password reset token is still valid
 * @param expiresAt The expiration date of the token
 * @returns true if the token is still valid, false if expired
 */
export function isTokenValid(expiresAt: Date | string): boolean {
	const expirationDate = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
	return expirationDate > new Date();
}
