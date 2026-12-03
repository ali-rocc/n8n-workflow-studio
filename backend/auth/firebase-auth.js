import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Firebase Admin SDK
let firebaseInitialized = false;

export function initializeFirebase() {
  if (firebaseInitialized) {
    return;
  }

  try {
    // Support two ways to provide Firebase credentials:
    // 1) As JSON in the env var FIREBASE_SERVICE_ACCOUNT_JSON
    // 2) As a path to a file via FIREBASE_SERVICE_ACCOUNT_PATH (file must be local and not committed)
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const serviceAccountPathEnv = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    let serviceAccount = null;
    if (serviceAccountJson) {
      try {
        serviceAccount = JSON.parse(serviceAccountJson);
      } catch (e) {
        console.error('Invalid JSON in FIREBASE_SERVICE_ACCOUNT_JSON:', e.message);
      }
    } else if (serviceAccountPathEnv) {
      const serviceAccountPath = path.resolve(serviceAccountPathEnv);
      if (fs.existsSync(serviceAccountPath)) {
        serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      } else {
        console.warn('FIREBASE_SERVICE_ACCOUNT_PATH is set but file not found:', serviceAccountPath);
      }
    }

    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('✅ Firebase Admin SDK initialized successfully');
      firebaseInitialized = true;
    } else {
      console.warn('⚠️ Firebase service account not provided. Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH.');
    }
  } catch (error) {
    console.error('❌ Firebase initialization error:', error.message);
  }
}

// Verify Firebase ID token
export async function verifyFirebaseToken(idToken) {
  try {
    if (!firebaseInitialized) {
      throw new Error('Firebase not initialized');
    }
    
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return {
      success: true,
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name || decodedToken.email?.split('@')[0],
        email_verified: decodedToken.email_verified || false,
        provider: decodedToken.firebase.sign_in_provider
      }
    };
  } catch (error) {
    console.error('Firebase token verification failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Express middleware for Firebase authentication
export function authenticateFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Unauthorized', 
      message: 'Missing or invalid authorization header' 
    });
  }
  
  const idToken = authHeader.split('Bearer ')[1];
  
  verifyFirebaseToken(idToken)
    .then(result => {
      if (result.success) {
        req.user = result.user;
        next();
      } else {
        res.status(401).json({ 
          error: 'Unauthorized', 
          message: 'Invalid Firebase token',
          details: result.error 
        });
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