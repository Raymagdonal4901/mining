export const config = {
    port: process.env.PORT || 3001,
    jwtSecret: process.env.JWT_SECRET || 'gold-rush-secret-key-change-in-production',
    jwtExpiresIn: '24h',
    bcryptRounds: 10,
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
