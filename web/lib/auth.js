import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'schoolms-local-secret';
const TOKEN_NAME = 'schoolms-session';
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const base64url = (value) => Buffer.from(value).toString('base64url');

const signToken = (payload) => {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
};

const verifyToken = (token) => {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expected = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');

  const signatureBuffer = Buffer.from(signature, 'utf8');
  const expectedBuffer = Buffer.from(expected, 'utf8');
  if (signatureBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.exp && Math.floor(Date.now() / 1000) > data.exp) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
};

export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

export const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

export const otpIsValid = (user, otp) => {
  if (!user || !otp || !user.otpCode || !user.otpExpiresAt) return false;
  return user.otpCode === otp && new Date(user.otpExpiresAt) > new Date();
};

export const verifyPassword = (password, stored) => {
  if (!stored) return false;
  const [salt, key] = stored.split(':');
  if (!salt || !key) {
    return password === stored;
  }
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(key, 'hex'));
};

export const createSessionToken = (user) => {
  const payload = {
    sub: user.id,
    role: user.role,
    name: user.name,
    initials: user.initials,
    exp: Math.floor(Date.now() / 1000) + TOKEN_MAX_AGE,
  };
  return signToken(payload);
};

export const getTokenFromRequest = (request) => {
  const cookie = request.headers.get('cookie') || '';
  const value = cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${TOKEN_NAME}=`));
  if (!value) return null;
  return value.split('=')[1];
};

export const getSession = (request) => {
  const token = getTokenFromRequest(request);
  if (!token) return null;
  return verifyToken(token);
};

export const requireAuthentication = (request) => {
  const session = getSession(request);
  if (!session) {
    return Response.json({ error: 'Authentication required' }, { status: 401 });
  }
  return session;
};

export const requireRole = (request, allowedRoles) => {
  const session = requireAuthentication(request);
  if (session instanceof Response) return session;
  if (!allowedRoles.includes(session.role)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  return session;
};

const secureFlag = process.env.NODE_ENV === 'production' ? 'Secure; ' : '';

export const getSessionCookie = (token) =>
  `${TOKEN_NAME}=${token}; Path=/; ${secureFlag}HttpOnly; SameSite=Lax; Max-Age=${TOKEN_MAX_AGE}`;

export const clearSessionCookie = () =>
  `${TOKEN_NAME}=; Path=/; ${secureFlag}HttpOnly; SameSite=Lax; Max-Age=0`;
