import jwt from 'jsonwebtoken';
import { config } from '../config.js';

interface TokenPayload {
    userId: string;
    username: string;
    role: string;
}

export const generateToken = (payload: TokenPayload): string => {
    const options: jwt.SignOptions = { expiresIn: config.jwtExpiresIn };
    return jwt.sign({ ...payload }, config.jwtSecret, options);
};

export const verifyToken = (token: string): TokenPayload | null => {
    try {
        return jwt.verify(token, config.jwtSecret) as TokenPayload;
    } catch {
        return null;
    }
};
