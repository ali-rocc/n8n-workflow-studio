import { authenticateFirebaseToken, verifyFirebaseToken } from '../auth/firebase-auth.js';
import { createOrUpdateUser, getUserByFirebaseUid } from '../services/database.js';

// Enhanced authentication middleware that also handles database user creation/update
export function authenticateAndSyncUser(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Unauthorized', 
      message: 'Missing or invalid authorization header' 
    });
  }
  
  const idToken = authHeader.split('Bearer ')[1];
  
  verifyFirebaseToken(idToken)
    .then(async (result) => {
      if (!result.success) {
        return res.status(401).json({ 
          error: 'Unauthorized', 
          message: 'Invalid Firebase token',
          details: result.error 
        });
      }
      
      // Firebase token is valid, now sync with database
      try {
        const dbResult = await createOrUpdateUser(result.user);
        
        if (dbResult.success) {
          // Add both Firebase user info and database user info to request
          req.user = {
            ...result.user,        // Firebase user data
            dbUser: dbResult.user  // Database user record
          };
          next();
        } else {
          console.error('Failed to sync user with database:', dbResult.error);
          // Still allow the request to proceed with Firebase user data
          req.user = result.user;
          next();
        }
      } catch (error) {
        console.error('Database sync error:', error);
        // Still allow the request to proceed with Firebase user data
        req.user = result.user;
        next();
      }
    })
    .catch(error => {
      console.error('Authentication middleware error:', error);
      res.status(500).json({ 
        error: 'Internal server error', 
        message: 'Authentication failed' 
      });
    });
}

// Optional: Middleware for endpoints that don't require authentication but benefit from user context
export function optionalAuthentication(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No authentication provided, continue without user context
    req.user = null;
    return next();
  }
  
  const idToken = authHeader.split('Bearer ')[1];
  
  verifyFirebaseToken(idToken)
    .then(async (result) => {
      if (result.success) {
        try {
          const dbResult = await createOrUpdateUser(result.user);
          req.user = {
            ...result.user,
            dbUser: dbResult.success ? dbResult.user : null
          };
        } catch (error) {
          req.user = result.user;
        }
      } else {
        req.user = null;
      }
      next();
    })
    .catch(error => {
      console.error('Optional authentication error:', error);
      req.user = null;
      next();
    });
}