/**
 * =====================================================
 * N8N Workflow AI Chatbot - Database Service
 * =====================================================
 * 
 * Professional database service layer with:
 * - Connection pooling and error handling
 * - User management and authentication
 * - Chat session and message management
 * - Workflow generation and storage
 * - API usage tracking and quotas
 * - Performance monitoring
 * 
 * @version 1.0.0
 * @author N8N Workflow AI Team
 */

import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

// =====================================================
// DATABASE CONNECTION POOL
// =====================================================

const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 10000, // Return error after 10 seconds if connection could not be established
  maxUses: 7500, // Close (and replace) a connection after it has been used 7500 times
};

const pool = new Pool(poolConfig);

// Global error handler for the pool
pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

// =====================================================
// CONNECTION AND HEALTH CHECKS
// =====================================================

/**
 * Test database connection and return health status
 * @returns {Promise<Object>} Connection status and metadata
 */
export async function testDatabaseConnection() {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT NOW(), version() as pg_version');
    const healthCheck = await client.query(`
      SELECT 
        (SELECT count(*) FROM users) as total_users,
        (SELECT count(*) FROM chat_sessions) as total_sessions,
        (SELECT count(*) FROM chat_messages) as total_messages,
        (SELECT count(*) FROM generated_workflows) as total_workflows
    `);
    
    console.log('✅ Database connected successfully');
    
    return {
      success: true,
      timestamp: result.rows[0].now,
      database_version: result.rows[0].pg_version,
      stats: healthCheck.rows[0],
      pool_stats: {
        total_connections: pool.totalCount,
        idle_connections: pool.idleCount,
        waiting_requests: pool.waitingCount
      }
    };
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Execute database migrations
 * @returns {Promise<Object>} Migration results
 */
export async function runMigrations() {
  const client = await pool.connect();
  try {
    // Read and execute migration file
    const fs = await import('fs');
    const path = await import('path');
    const { fileURLToPath } = await import('url');
    
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const migrationSQL = fs.readFileSync(path.join(__dirname, '../migrations.sql'), 'utf8');
    
    await client.query(migrationSQL);
    console.log('✅ Database migrations completed successfully');
    
    return { success: true, message: 'Migrations completed' };
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

// =====================================================
// USER MANAGEMENT
// =====================================================

/**
 * Create or update user from Firebase authentication
 * @param {Object} firebaseUser - Firebase user object
 * @returns {Promise<Object>}

 user operation result
 */
export async function createOrUpdateUser(firebaseUser) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check if user exists
    const existingUser = await client.query(
      'SELECT * FROM users WHERE firebase_uid = $1',
      [firebaseUser.uid]
    );
    
    let user;
    
    if (existingUser.rows.length > 0) {
      // Update existing user
      const updateResult = await client.query(`
        UPDATE users 
        SET 
          email = $2, 
          display_name = $3, 
          email_verified = $4, 
          provider = $5,
          photo_url = $6,
          last_login_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        WHERE firebase_uid = $1 
        RETURNING *`,
        [
          firebaseUser.uid,
          firebaseUser.email,
          firebaseUser.name || firebaseUser.display_name,
          firebaseUser.email_verified || false,
          firebaseUser.provider || 'firebase',
          firebaseUser.photo_url || firebaseUser.picture
        ]
      );
      user = updateResult.rows[0];
      
      // Log API usage
      await logApiUsage(client, user.id, null, 'user_login', 'POST', { login_type: 'existing_user' });
      
      console.log(`✅ Updated existing user: ${user.email}`);
    } else {
      // Create new user
      const insertResult = await client.query(`
        INSERT INTO users (
          firebase_uid, email, display_name, email_verified, 
          provider, photo_url, last_login_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
        RETURNING *`,
        [
          firebaseUser.uid,
          firebaseUser.email,
          firebaseUser.name || firebaseUser.display_name,
          firebaseUser.email_verified || false,
          firebaseUser.provider || 'firebase',
          firebaseUser.photo_url || firebaseUser.picture
        ]
      );
      user = insertResult.rows[0];
      
      // Log API usage for new user
      await logApiUsage(client, user.id, null, 'user_register', 'POST', { login_type: 'new_user' });
      
      console.log(`✅ Created new user: ${user.email}`);
    }
    
    await client.query('COMMIT');
    return { success: true, user };
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Database user operation failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Get user by Firebase UID with quota information
 * @param {string} firebaseUid - Firebase UID
 * @returns {Promise<Object>} User with quota status
 */
export async function getUserByFirebaseUid(firebaseUid) {
  const client = await pool.connect();
  try {
    const userResult = await client.query(`
      SELECT 
        u.*,
        get_user_quota_status(u.id) as quota_status
      FROM users u 
      WHERE firebase_uid = $1`,
      [firebaseUid]
    );
    
    if (userResult.rows.length === 0) {
      return { success: false, error: 'User not found' };
    }
    
    const user = userResult.rows[0];
    
    // Get recent activity
    const activityResult = await client.query(`
      SELECT activity_type, activity_description, activity_time
      FROM recent_user_activity
      WHERE user_id = $1
      ORDER BY activity_time DESC
      LIMIT 10`,
      [user.id]
    );
    
    user.recent_activity = activityResult.rows;
    
    return { success: true, user };
  } catch (error) {
    console.error('❌ Get user failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Update user subscription and quota
 * @param {string} userId - User UUID
 * @param {string} subscriptionTier - New subscription tier
 * @param {number} quotaLimit - New quota limit
 * @returns {Promise<Object>} Update result
 */
export async function updateUserSubscription(userId, subscriptionTier, quotaLimit) {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      UPDATE users 
      SET 
        subscription_tier = $2,
        api_quota_limit = $3,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 
      RETURNING *`,
      [userId, subscriptionTier, quotaLimit]
    );
    
    if (result.rows.length === 0) {
      return { success: false, error: 'User not found' };
    }
    
    return { success: true, user: result.rows[0] };
  } catch (error) {
    console.error('❌ Update user subscription failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

// =====================================================
// CHAT SESSION MANAGEMENT
// =====================================================

/**
 * Create a new chat session
 * @param {string} userId - User UUID
 * @param {string} title - Session title
 * @param {string} description - Session description
 * @param {Array} tags - Session tags
 * @returns {Promise<Object>} Created session
 */
export async function createChatSession(userId, title = 'New Workflow Chat', description = null, tags = []) {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      INSERT INTO chat_sessions (user_id, title, description, tags)
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [userId, title, description, tags]
    );
    
    return { success: true, session: result.rows[0] };
  } catch (error) {
    console.error('❌ Create chat session failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Get user's chat sessions with pagination
 * @param {string} userId - User UUID
 * @param {number} page - Page number (1-based)
 * @param {number} limit - Items per page
 * @param {string} status - Filter by status
 * @returns {Promise<Object>} Paginated sessions
 */
export async function getUserChatSessions(userId, page = 1, limit = 20, status = 'active') {
  const client = await pool.connect();
  try {
    const offset = (page - 1) * limit;
    
    const sessionsResult = await client.query(`
      SELECT 
        cs.*,
        COUNT(cm.id) as message_count,
        COUNT(CASE WHEN cm.workflow_json IS NOT NULL THEN 1 END) as workflow_count
      FROM chat_sessions cs
      LEFT JOIN chat_messages cm ON cs.id = cm.session_id
      WHERE cs.user_id = $1 AND cs.status = $2
      GROUP BY cs.id
      ORDER BY cs.last_message_at DESC
      LIMIT $3 OFFSET $4`,
      [userId, status, limit, offset]
    );
    
    const countResult = await client.query(`
      SELECT COUNT(*) as total
      FROM chat_sessions
      WHERE user_id = $1 AND status = $2`,
      [userId, status]
    );
    
    const total = parseInt(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limit);
    
    return {
      success: true,
      sessions: sessionsResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  } catch (error) {
    console.error('❌ Get user chat sessions failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Update chat session
 * @param {string} sessionId - Session UUID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated session
 */
export async function updateChatSession(sessionId, updates) {
  const client = await pool.connect();
  try {
    const allowedFields = ['title', 'description', 'status', 'tags', 'settings'];
    const updateFields = [];
    const updateValues = [];
    let valueIndex = 2;
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        updateFields.push(`${key} = $${valueIndex}`);
        updateValues.push(value);
        valueIndex++;
      }
    }
    
    if (updateFields.length === 0) {
      return { success: false, error: 'No valid fields to update' };
    }
    
    const query = `
      UPDATE chat_sessions 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 
      RETURNING *`;
    
    const result = await client.query(query, [sessionId, ...updateValues]);
    
    if (result.rows.length === 0) {
      return { success: false, error: 'Session not found' };
    }
    
    return { success: true, session: result.rows[0] };
  } catch (error) {
    console.error('❌ Update chat session failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Resolve a session identifier (UUID or legacy numeric/string) to a session UUID.
 * If sessionId is already a UUID, returns it. Otherwise attempts to find a matching
 * session by comparing the UUID::text to the provided id. Returns null if not found.
 */
async function resolveSessionUuid(sessionId) {
  const client = await pool.connect();
  try {
    if (!sessionId) return null;
    const s = String(sessionId).trim();

    // If already a UUID, return as-is
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(s)) {
      return s;
    }

    // Try to find a session where the UUID text matches the provided id (handles legacy numeric IDs or front-end passing "1")
    const res = await client.query(
      `SELECT id FROM chat_sessions WHERE id::text = $1 LIMIT 1`,
      [s]
    );
    if (res.rows.length > 0) return res.rows[0].id;

    // Not found
    return null;
  } catch (err) {
    console.error('❌ resolveSessionUuid failed:', err.message);
    return null;
  } finally {
    client.release();
  }
}

// =====================================================
// CHAT MESSAGE MANAGEMENT
// =====================================================

/**
 * Add message to chat session
 * @param {string} sessionId - Session UUID
 * @param {string} userId - User UUID
 * @param {string} messageType - 'user', 'assistant', or 'system'
 * @param {string} content - Message content
 * @param {Object} workflowJson - Generated workflow JSON (optional)
 * @param {Object} metadata - Additional metadata
 * @returns {Promise<Object>} Created message
 */
export async function addChatMessage(sessionId, userId, messageType, content, workflowJson = null, metadata = {}) {
  const client = await pool.connect();
  try {
    // Ensure we have a valid session UUID (resolve legacy numeric ids)
    let resolvedSessionId = await resolveSessionUuid(sessionId);

    // If no session found, create a fallback session for this user so the message can be saved
    if (!resolvedSessionId) {
      console.warn(`⚠️ Session id "${sessionId}" could not be resolved to a UUID. Creating fallback session for user ${userId}.`);
      const newSession = await createChatSession(userId, 'Migrated / Fallback Session', null, []);
      if (!newSession.success) {
        throw new Error('Failed to create fallback session for message save');
      }
      resolvedSessionId = newSession.session.id;
    }

    const isUuid = (s) => typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

    await client.query('BEGIN');

    // Ensure proper JSON handling
    const safeWorkflowJson = workflowJson ? (
      typeof workflowJson === 'string' ? 
        JSON.parse(workflowJson) : 
        workflowJson
    ) : null;

    const safeMetadata = {
      workflow_metadata: typeof metadata.workflow_metadata === 'object' ? 
        metadata.workflow_metadata : {},
      tokens_used: (typeof metadata.tokens_used === 'number' && !Number.isNaN(metadata.tokens_used)) ? 
        metadata.tokens_used : 0,
      processing_time_ms: (typeof metadata.processing_time_ms === 'number' && !Number.isNaN(metadata.processing_time_ms)) ? 
        metadata.processing_time_ms : 0,
      model_used: metadata.model_used || null
    };

    // Add the message using the resolved UUID
    const messageResult = await client.query(`
      INSERT INTO chat_messages (
        session_id, user_id, message_type, content, workflow_json, 
        workflow_metadata, tokens_used, processing_time_ms, model_used
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8, $9)
      RETURNING *`,
      [
        resolvedSessionId, 
        userId, 
        messageType, 
        content, 
        safeWorkflowJson ? JSON.stringify(safeWorkflowJson) : null,
        JSON.stringify(safeMetadata.workflow_metadata),
        safeMetadata.tokens_used,
        safeMetadata.processing_time_ms,
        safeMetadata.model_used
      ]
    );

    // Update session last_message_at
    await client.query(`
      UPDATE chat_sessions 
      SET last_message_at = CURRENT_TIMESTAMP
      WHERE id = $1`,
      [resolvedSessionId]
    );

    // If this includes a workflow, also save to generated_workflows table
    // Ensure message id and session id are valid UUIDs before inserting into uuid columns
    const insertedMessage = messageResult.rows[0];
    const messageId = insertedMessage ? insertedMessage.id : null;

    if (workflowJson && messageType === 'assistant') {
      if (!isUuid(messageId)) {
        console.warn(`⚠️ Message ID is not a UUID (${String(messageId)}). Skipping generated_workflows insert to avoid UUID constraint error.`);
      } else if (!isUuid(resolvedSessionId)) {
        console.warn(`⚠️ Session ID is not a UUID (${String(resolvedSessionId)}). Skipping generated_workflows insert.`);
      } else {
        await client.query(`
          INSERT INTO generated_workflows (
            user_id, session_id, message_id, title, workflow_json,
            validation_results, tags
          )
          VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)`,
          [
            userId,
            resolvedSessionId,
            messageId,
            metadata.workflow_title || 'Generated Workflow',
            safeWorkflowJson ? JSON.stringify(safeWorkflowJson) : null,
            JSON.stringify(metadata.validation_results || {}),
            metadata.tags || []
          ]
        );
      }
    }

    await client.query('COMMIT');
    return { success: true, message: messageResult.rows[0] };

  } catch (error) {
    await client.query('ROLLBACK').catch(()=>{});
    console.error('❌ Add chat message failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Get chat session messages with pagination
 * @param {string} sessionId - Session UUID or legacy id
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Promise<Object>} Paginated messages
 */
export async function getChatMessages(sessionId, page = 1, limit = 50) {
  const client = await pool.connect();
  try {
    const offset = (page - 1) * limit;
    const sidText = String(sessionId);

    console.debug(`getChatMessages called with sessionId=${sidText} (type=${typeof sessionId}), page=${page}, limit=${limit}`);

    // Always compare by text to avoid implicit uuid casting errors for legacy numeric ids
    const messagesResult = await client.query(`
      SELECT 
        cm.*,
        gw.id as workflow_id,
        gw.title as workflow_title,
        gw.status as workflow_status
      FROM chat_messages cm
      LEFT JOIN generated_workflows gw ON cm.id = gw.message_id
      WHERE cm.session_id::text = $1
      ORDER BY cm.created_at ASC
      LIMIT $2 OFFSET $3`,
      [sidText, limit, offset]
    );

    const countResult = await client.query(`
      SELECT COUNT(*) as total
      FROM chat_messages
      WHERE session_id::text = $1`,
      [sidText]
    );

    const total = parseInt(countResult.rows[0].total || 0, 10);
    const totalPages = Math.ceil(total / limit) || 0;

    return {
      success: true,
      messages: messagesResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  } catch (error) {
    console.error('❌ Get chat messages failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Create a new message record
 * @param {Object} params - Message parameters
 * @param {string} params.session_id - Session UUID
 * @param {string} params.user_id - User UUID
 * @param {string} params.content - Message content
 * @param {string} params.message_type - 'user', 'assistant', or 'system'
 * @param {Object} [params.raw_response=null] - Raw response object (optional)
 * @param {Object} [params.prompt=null] - Prompt object (optional)
 * @param {Date} [params.created_at] - Creation timestamp (optional)
 * @returns {Promise<Object>} Created message
 */
export async function createMessage({
  session_id,
  user_id,
  content,
  message_type,
  workflow_json = null,
  raw_response = null,
  prompt = null,
  created_at
}) {
  const result = await pool.query(
    `INSERT INTO messages 
    (session_id, user_id, content, message_type, workflow_json, raw_response, prompt, created_at) 
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
    RETURNING *`,
    [session_id, user_id, content, message_type, workflow_json, raw_response, prompt, created_at]
  );
  return result.rows[0];
}

// =====================================================
// API USAGE TRACKING
// =====================================================

/**
 * Log API usage for analytics and quota tracking
 * @param {Object} client - Database client (optional, for transactions)
 * @param {string} userId - User UUID
 * @param {string} sessionId - Session UUID (optional)
 * @param {string} endpoint - API endpoint
 * @param {string} method - HTTP method
 * @param {Object} requestData - Request data (optional)
 * @param {number} responseStatus - HTTP response status
 * @param {number} responseTime - Response time in ms
 * @param {number} tokensConsumed - Tokens consumed
 * @param {string} errorMessage - Error message (optional)
 * @param {string} ipAddress - Client IP address
 * @param {string} userAgent - Client user agent
 * @returns {Promise<void>}
 */
async function logApiUsage(
  client = null, 
  userId, 
  sessionId, 
  endpoint, 
  method, 
  requestData = null,
  responseStatus = 200,
  responseTime = 0,
  tokensConsumed = 0,
  errorMessage = null,
  ipAddress = null,
  userAgent = null
) {
  const dbClient = client || await pool.connect();
  try {
    await dbClient.query(`
      INSERT INTO api_usage_logs (
        user_id, session_id, endpoint, method, request_data,
        response_status, response_time_ms, tokens_consumed,
        error_message, ip_address, user_agent
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        userId, sessionId, endpoint, method, requestData,
        responseStatus, responseTime, tokensConsumed,
        errorMessage, ipAddress, userAgent
      ]
    );
    
    // Update user quota if tokens were consumed
    if (tokensConsumed > 0 && userId) {
      await dbClient.query(`
        SELECT increment_user_quota($1, $2)`,
        [userId, tokensConsumed]
      );
    }
  } catch (error) {
    console.error('❌ Log API usage failed:', error.message);
  } finally {
    if (!client) {
      dbClient.release();
    }
  }
}

/**
 * Public wrapper for API usage logging
 */
export async function logApiUsagePublic(logData) {
  return await logApiUsage(
    null,
    logData.userId,
    logData.sessionId,
    logData.endpoint,
    logData.method,
    logData.requestData,
    logData.responseStatus,
    logData.responseTime,
    logData.tokensConsumed,
    logData.errorMessage,
    logData.ipAddress,
    logData.userAgent
  );
}

// =====================================================
// ANALYTICS AND REPORTING
// =====================================================

/**
 * Get user analytics dashboard data
 * @param {string} userId - User UUID
 * @param {number} days - Number of days to look back
 * @returns {Promise<Object>} Analytics data
 */
export async function getUserAnalytics(userId, days = 30) {
  const client = await pool.connect();
  try {
    const analytics = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM chat_sessions WHERE user_id = $1) as total_sessions,
        (SELECT COUNT(*) FROM chat_messages WHERE user_id = $1) as total_messages,
        (SELECT COUNT(*) FROM generated_workflows WHERE user_id = $1) as total_workflows,
        (SELECT SUM(tokens_used) FROM chat_messages WHERE user_id = $1) as total_tokens_used,
        (SELECT AVG(processing_time_ms) FROM chat_messages WHERE user_id = $1 AND processing_time_ms > 0) as avg_processing_time,
        (SELECT COUNT(*) FROM api_usage_logs WHERE user_id = $1 AND created_at > CURRENT_TIMESTAMP - INTERVAL '$2 days') as api_calls_last_period
    `, [userId, days]);
    
    const dailyUsage = await client.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as api_calls,
        SUM(tokens_consumed) as tokens_used
      FROM api_usage_logs
      WHERE user_id = $1 AND created_at > CURRENT_TIMESTAMP - INTERVAL '$2 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC`,
      [userId, days]
    );
    
    return {
      success: true,
      analytics: analytics.rows[0],
      daily_usage: dailyUsage.rows
    };
  } catch (error) {
    console.error('❌ Get user analytics failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Get all users with pagination and filters
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {string} sortBy - Sort field
 * @param {string} sortOrder - Sort order (ASC/DESC)
 * @param {Object} filters - Filter criteria
 * @returns {Promise<Object>} Paginated users
 */
export async function getAllUsers(page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'DESC', filters = {}) {
  const client = await pool.connect();
  try {
    const offset = (page - 1) * limit;
    let whereClause = '';
    const whereValues = [];
    let valueIndex = 3;
    
    // Build dynamic WHERE clause based on filters
    if (filters.subscription_tier) {
      whereClause += ` AND subscription_tier = $${valueIndex}`;
      whereValues.push(filters.subscription_tier);
      valueIndex++;
    }
    
    if (filters.email_verified !== undefined) {
      whereClause += ` AND email_verified = $${valueIndex}`;
      whereValues.push(filters.email_verified);
      valueIndex++;
    }
    
    const usersResult = await client.query(`
      SELECT 
        u.*,
        (SELECT COUNT(*) FROM chat_sessions WHERE user_id = u.id) as session_count,
        (SELECT COUNT(*) FROM generated_workflows WHERE user_id = u.id) as workflow_count
      FROM users u
      WHERE 1=1 ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $1 OFFSET $2`,
      [limit, offset, ...whereValues]
    );
    
    const countResult = await client.query(`
      SELECT COUNT(*) as total
      FROM users u
      WHERE 1=1 ${whereClause}`,
      whereValues
    );
    
    const total = parseInt(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limit);
    
    return {
      success: true,
      users: usersResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  } catch (error) {
    console.error('❌ Get all users failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

// =====================================================
// CLEANUP AND UTILITIES
// =====================================================

/**
 * Close database connection pool
 * @returns {Promise<void>}
 */
export async function closeDatabaseConnection() {
  try {
    await pool.end();
    console.log('✅ Database connection pool closed');
  } catch (error) {
    console.error('❌ Error closing database connection:', error.message);
  }
}

/**
 * Clean up old data based on retention policies
 * @param {number} retentionDays - Days to retain data
 * @returns {Promise<Object>} Cleanup results
 */
export async function cleanupOldData(retentionDays = 90) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Clean up old API usage logs
    const apiLogsResult = await client.query(`
      DELETE FROM api_usage_logs 
      WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '$1 days'`,
      [retentionDays]
    );
    
    // Clean up archived chat sessions (if any)
    const sessionsResult = await client.query(`
      DELETE FROM chat_sessions 
      WHERE status = 'deleted' AND updated_at < CURRENT_TIMESTAMP - INTERVAL '$1 days'`,
      [retentionDays]
    );
    
    await client.query('COMMIT');
    
    console.log(`✅ Cleaned up ${apiLogsResult.rowCount} API logs and ${sessionsResult.rowCount} archived sessions`);
    
    return {
      success: true,
      cleaned_api_logs: apiLogsResult.rowCount,
      cleaned_sessions: sessionsResult.rowCount
    };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Data cleanup failed:', error.message);
    return { success: false, error: error.message };
  } finally {
    client.release();
  }
}

// =====================================================
// EXPORTS
// =====================================================


