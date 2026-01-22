import bcrypt from 'bcryptjs';
import { config } from '../config.js';

export const hashPassword = async (password: string): Promise<string> => {
    return bcrypt.hash(password, config.bcryptRounds);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
};

export const hashPin = async (pin: string): Promise<string> => {
    return bcrypt.hash(pin, config.bcryptRounds);
};

export const comparePin = async (pin: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(pin, hash);
};
