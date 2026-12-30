export function validateJwtSecret(secret, environment = process.env.NODE_ENV) {
  if (!secret) {
    throw new Error('JWT_SECRET must be configured before starting the API');
  }
  if (environment === 'production' && secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
  return secret;
}

export function getJwtSecret() {
  return validateJwtSecret(process.env.JWT_SECRET);
}

export function getAllowedOrigins() {
  const origins = process.env.CLIENT_URL?.split(',').map(value => value.trim()).filter(Boolean);
  if (process.env.NODE_ENV === 'production' && !origins?.length) {
    throw new Error('CLIENT_URL must be configured in production');
  }
  return origins?.length ? origins : true;
}
