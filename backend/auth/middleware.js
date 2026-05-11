const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const { error } = require('console');

const publicKey = fs.readFileSync(
    path.join(__dirname, '../keys/public.pem'),
    'utf8'
);

function verifyToken(req, res, next) {
    
    const token = req.cookies?.token;

    if(!token) {
        return res.status(401).json({
            error: 'Token requerido'
        });
    }

    try {
        
        const decoded = jwt.verify(
            token,
            publicKey,
            {
                algorithms: ['RS256'],
                issuer: 'auth-server',
                audience: 'owasp-check-api'
            }
        );

        req.user = decoded;

        next();

    } catch (err) {
        
        return res.status(403).json({
            error: 'Token inválido'
        });

    }

}

module.exports = verifyToken;