export const config = {
    port: parseInt(process.env.PORT || '3001'),
    jwtSecret: process.env.JWT_SECRET || 'gold-rush-secret-key-change-in-production',
    jwtExpiresIn: 86400, // 24 hours in seconds
    bcryptRounds: 10,
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
