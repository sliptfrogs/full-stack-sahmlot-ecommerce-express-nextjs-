import { verifyAccessToken, verifyRefreshToken } from '../utils/jwt.js';

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No Token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // If the token is expired or invalid, this will throw an error and jump to the catch block
    const decoded = verifyAccessToken(token);

    // If we make it here, the token is valid
    req.user = decoded;
    next();
  } catch (error) {
    // Catch the specific jwt errors
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token has expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const protectRefreshToken = (req, res, next) => {
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.body?.refreshToken) {
    token = req.body.refreshToken;
  } else if (req.body?.refresh_token) {
    token = req.body.refresh_token;
  }

  if (!token) {
    return res.status(401).json({ message: 'No refresh token provided' });
  }

  try {
    const decoded = verifyRefreshToken(token);

    req.refreshToken = token;
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res
        .status(403)
        .json({ message: 'Refresh token has expired, please log in again' });
    }
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
};
