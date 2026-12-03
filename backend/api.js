import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authenticateAndSyncUser } from './middleware/auth.js';
import { initializeFirebase } from './auth/firebase-auth.js';
import { createChatSession, getUserChatSessions } from './services/database.js';
import { createOrUpdateUser } from './services/database.js';
import { Pool } from 'pg';
import { createMessage, getSessionMessages } from './services/messages.js';
import axios from 'axios';
import { formatPrompt } from './utils/promptFormatter.js';
import { logAPIResponse } from './utils/logger.js';
dotenv.config();

// Initialize Firebase Admin SDK
initializeFirebase();

const app = express();
app.use(cors());
app.use(express.json());

// --- SESSION ROUTES ---
app.post('/sessions', authenticateAndSyncUser, async (req, res) => {
  const dbUser = req.user?.dbUser;
  if (!dbUser) return res.status(401).json({ error: 'Unauthorized' });
  const { name } = req.body;
  const result = await createChatSession(dbUser.id, name || 'New Workflow Chat');
  if (!result.success) return res.status(500).json({ error: result.error });
  res.json(result.session);
});

app.get('/sessions', authenticateAndSyncUser, async (req, res) => {
  const dbUser = req.user?.dbUser;
  if (!dbUser) return res.status(401).json({ error: 'Unauthorized' });
  const result = await getUserChatSessions(dbUser.id);
  if (!result.success) return res.status(500).json({ error: result.error });
  res.json(result.sessions || []);
});

// --- MESSAGE ROUTES ---
app.post('/sessions/:id/messages', authenticateAndSyncUser, async (req, res) => {
  try {
    const dbUser = req.user?.dbUser;
    if (!dbUser) return res.status(401).json({ error: 'Unauthorized' });
    
    // Extract message data from request body
    const { message, workflow_json, message_type = 'user' } = req.body;
    const sessionId = req.params.id;
    
    // Validate required fields
    if (!message && !workflow_json) {
      return res.status(400).json({ error: 'Either message or workflow_json must be provided' });
    }
    
    // Create message with improved error handling
    const result = await createMessage(sessionId, dbUser.id, message, workflow_json, message_type);
    if (!result.success) return res.status(500).json({ error: result.error });
    
    // Return the created message with proper content-type
    res.setHeader('Content-Type', 'application/json');
    res.json(result.message);
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/sessions/:id/messages', authenticateAndSyncUser, async (req, res) => {
  const dbUser = req.user?.dbUser;
  if (!dbUser) return res.status(401).json({ error: 'Unauthorized' });
  const sessionId = req.params.id;
  const result = await getSessionMessages(sessionId, dbUser.id);
  if (!result.success) return res.status(500).json({ error: result.error });
  res.json(result.messages || []);
});

// NOTE: /generate-workflow endpoint is in index.js (port 3001)
// This file (api.js) only handles REST API routes for sessions and messages

const PORT = process.env.API_PORT || 3002;
app.listen(PORT, () => {
  console.log(`[API] REST API server listening on port ${PORT}`);
});
