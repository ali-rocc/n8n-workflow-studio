-- =====================================================
-- N8N Workflow AI Chatbot - Database Schema
-- Version: 1.0.0
-- Description: Professional database schema for workflow generation, 
--              user management, and chat sessions
-- =====================================================

-- Enable UUID extension for better primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable JSONB gin indexes for better performance
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid VARCHAR(128) UNIQUE NOT NULL,
  email VARCHAR(320) NOT NULL, -- RFC 5321 max email length
  display_name VARCHAR(255),
  photo_url TEXT,
  email_verified BOOLEAN DEFAULT FALSE,
  provider VARCHAR(50), -- 'google', 'email', 'github', etc.
  metadata JSONB DEFAULT '{}', -- Additional user metadata
  subscription_tier VARCHAR(20) DEFAULT 'free', -- 'free', 'pro', 'enterprise'
  api_quota_used INTEGER DEFAULT 0,
  api_quota_limit INTEGER DEFAULT 100,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- CHAT SESSIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL DEFAULT 'New Workflow Chat',
  description TEXT,
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'archived', 'deleted'
  settings JSONB DEFAULT '{}', -- Session-specific settings
  tags TEXT[] DEFAULT '{}', -- Array of tags for categorization
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- CHAT MESSAGES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_type VARCHAR(20) NOT NULL DEFAULT 'user', -- 'user', 'assistant', 'system'
  content TEXT NOT NULL,
  workflow_json JSONB, -- Generated workflow JSON
  workflow_metadata JSONB DEFAULT '{}', -- Workflow execution stats, validation results, etc.
  tokens_used INTEGER DEFAULT 0,
  processing_time_ms INTEGER DEFAULT 0,
  model_used VARCHAR(100), -- AI model used for generation
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  raw_response JSONB, -- Raw response from AI model
  prompt TEXT -- Prompt used for AI generation
);

-- =====================================================
-- GENERATED WORKFLOWS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS generated_workflows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE SET NULL,
  message_id UUID REFERENCES chat_messages(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  workflow_json JSONB NOT NULL,
  n8n_workflow_id VARCHAR(100), -- ID when imported to n8n
  status VARCHAR(20) DEFAULT 'generated', -- 'generated', 'imported', 'active', 'failed'
  validation_results JSONB DEFAULT '{}',
  performance_metrics JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  is_public BOOLEAN DEFAULT FALSE,
  download_count INTEGER DEFAULT 0,
  rating DECIMAL(3,2), -- Average rating (1.00 to 5.00)
  rating_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- WORKFLOW TEMPLATES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS workflow_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100), -- 'email', 'data-processing', 'api', 'social-media', etc.
  difficulty_level VARCHAR(20) DEFAULT 'beginner', -- 'beginner', 'intermediate', 'advanced'
  template_json JSONB NOT NULL,
  required_credentials TEXT[] DEFAULT '{}', -- List of required credential types
  estimated_setup_time INTEGER, -- Minutes
  tags TEXT[] DEFAULT '{}',
  use_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- API USAGE LOGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS api_usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE SET NULL,
  endpoint VARCHAR(100) NOT NULL,
  method VARCHAR(10) NOT NULL,
  request_data JSONB,
  response_status INTEGER,
  response_time_ms INTEGER,
  tokens_consumed INTEGER DEFAULT 0,
  error_message TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Chat sessions indexes
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON chat_sessions(status);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_created_at ON chat_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_last_message_at ON chat_sessions(last_message_at);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_tags ON chat_sessions USING gin(tags);

-- Chat messages indexes
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_type ON chat_messages(message_type);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_messages_workflow_json ON chat_messages USING gin(workflow_json);

-- Generated workflows indexes
CREATE INDEX IF NOT EXISTS idx_generated_workflows_user_id ON generated_workflows(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_session_id ON generated_workflows(session_id);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_status ON generated_workflows(status);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_is_public ON generated_workflows(is_public);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_tags ON generated_workflows USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_created_at ON generated_workflows(created_at);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_rating ON generated_workflows(rating);
CREATE INDEX IF NOT EXISTS idx_generated_workflows_download_count ON generated_workflows(download_count);

-- Workflow templates indexes
CREATE INDEX IF NOT EXISTS idx_workflow_templates_category ON workflow_templates(category);
CREATE INDEX IF NOT EXISTS idx_workflow_templates_difficulty ON workflow_templates(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_workflow_templates_is_featured ON workflow_templates(is_featured);
CREATE INDEX IF NOT EXISTS idx_workflow_templates_tags ON workflow_templates USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_workflow_templates_use_count ON workflow_templates(use_count);

-- API usage logs indexes
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_user_id ON api_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_endpoint ON api_usage_logs(endpoint);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_created_at ON api_usage_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_response_status ON api_usage_logs(response_status);

-- =====================================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMP UPDATES
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_sessions_updated_at BEFORE UPDATE ON chat_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_generated_workflows_updated_at BEFORE UPDATE ON generated_workflows
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workflow_templates_updated_at BEFORE UPDATE ON workflow_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- User sessions with last activity
CREATE OR REPLACE VIEW user_sessions_summary AS
SELECT 
    u.id as user_id,
    u.email,
    u.display_name,
    COUNT(cs.id) as total_sessions,
    MAX(cs.last_message_at) as last_activity,
    COUNT(CASE WHEN cs.status = 'active' THEN 1 END) as active_sessions
FROM users u
LEFT JOIN chat_sessions cs ON u.id = cs.user_id
GROUP BY u.id, u.email, u.display_name;

-- Popular workflow templates
CREATE OR REPLACE VIEW popular_workflow_templates AS
SELECT 
    wt.*,
    u.display_name as created_by_name,
    u.email as created_by_email
FROM workflow_templates wt
LEFT JOIN users u ON wt.created_by = u.id
ORDER BY wt.use_count DESC, wt.created_at DESC;

-- Recent user activity
CREATE OR REPLACE VIEW recent_user_activity AS
SELECT 
    u.id as user_id,
    u.email,
    u.display_name,
    'session_created' as activity_type,
    cs.title as activity_description,
    cs.created_at as activity_time
FROM users u
JOIN chat_sessions cs ON u.id = cs.user_id
WHERE cs.created_at > CURRENT_TIMESTAMP - INTERVAL '7 days'

UNION ALL

SELECT 
    u.id as user_id,
    u.email,
    u.display_name,
    'workflow_generated' as activity_type,
    gw.title as activity_description,
    gw.created_at as activity_time
FROM users u
JOIN generated_workflows gw ON u.id = gw.user_id
WHERE gw.created_at > CURRENT_TIMESTAMP - INTERVAL '7 days'

ORDER BY activity_time DESC;

-- =====================================================
-- FUNCTIONS FOR COMMON OPERATIONS
-- =====================================================

-- Function to get user quota status
CREATE OR REPLACE FUNCTION get_user_quota_status(user_uuid UUID)
RETURNS TABLE(
    quota_used INTEGER,
    quota_limit INTEGER,
    quota_remaining INTEGER,
    quota_percentage DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.api_quota_used,
        u.api_quota_limit,
        (u.api_quota_limit - u.api_quota_used) as quota_remaining,
        ROUND((u.api_quota_used::DECIMAL / u.api_quota_limit::DECIMAL) * 100, 2) as quota_percentage
    FROM users u
    WHERE u.id = user_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to increment user quota usage
CREATE OR REPLACE FUNCTION increment_user_quota(user_uuid UUID, tokens_used INTEGER DEFAULT 1)
RETURNS BOOLEAN AS $$
DECLARE
    current_quota INTEGER;
    quota_limit INTEGER;
BEGIN
    SELECT api_quota_used, api_quota_limit INTO current_quota, quota_limit
    FROM users WHERE id = user_uuid;
    
    IF current_quota + tokens_used <= quota_limit THEN
        UPDATE users 
        SET api_quota_used = api_quota_used + tokens_used,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = user_uuid;
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- SEED DATA (OPTIONAL)
-- =====================================================

-- Insert default workflow templates
INSERT INTO workflow_templates (name, description, category, difficulty_level, template_json, tags, is_featured)
VALUES 
    ('Basic Email Automation', 'Simple email sending workflow with webhook trigger', 'email', 'beginner', '{"nodes":[],"connections":{}}', ARRAY['email', 'webhook', 'basic'], true),
    ('Data Processing Pipeline', 'Transform and process data from APIs', 'data-processing', 'intermediate', '{"nodes":[],"connections":{}}', ARRAY['data', 'api', 'transform'], true),
    ('Social Media Automation', 'Post content across multiple social platforms', 'social-media', 'intermediate', '{"nodes":[],"connections":{}}', ARRAY['social', 'automation', 'content'], true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- COMMENTS AND DOCUMENTATION
-- =====================================================

COMMENT ON TABLE users IS 'Core user information and authentication data';
COMMENT ON TABLE chat_sessions IS 'User chat sessions for workflow generation';
COMMENT ON TABLE chat_messages IS 'Individual messages within chat sessions';
COMMENT ON TABLE generated_workflows IS 'All generated n8n workflows with metadata';
COMMENT ON TABLE workflow_templates IS 'Predefined workflow templates for common use cases';
COMMENT ON TABLE api_usage_logs IS 'API usage tracking and analytics';

COMMENT ON COLUMN users.subscription_tier IS 'User subscription level affecting quotas and features';
COMMENT ON COLUMN users.api_quota_used IS 'Number of API calls used in current period';
COMMENT ON COLUMN users.api_quota_limit IS 'Maximum API calls allowed per period';
COMMENT ON COLUMN chat_messages.workflow_json IS 'Generated n8n workflow JSON structure';
COMMENT ON COLUMN generated_workflows.validation_results IS 'Results from workflow validation checks';
COMMENT ON COLUMN generated_workflows.performance_metrics IS 'Execution performance data';
COMMENT ON COLUMN workflow_templates.required_credentials IS 'List of credential types needed for this template';

-- =====================================================
-- DROP TABLES IF EXISTS (FOR RESETTING SCHEMA)
-- =====================================================
-- DROP TABLE IF EXISTS api_usage_logs, workflow_templates, generated_workflows, chat_messages, chat_sessions, users CASCADE;
