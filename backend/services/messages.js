import { addChatMessage, getChatMessages } from './database.js';
import { validateAndNormalizeJSON } from '../utils/json-validator.js';

// Wrapper for API usage
export async function createMessage(sessionId, userId, content, workflow_json, message_type = 'user') {
  let normalizedWorkflowJson = null;
  
  if (workflow_json) {
    const result = validateAndNormalizeJSON(workflow_json);
    if (result.valid) {
      normalizedWorkflowJson = result.data;
    } else {
      console.warn('Invalid workflow JSON received:', result.error);
      // Don't fail the whole request, just store null for workflow_json
    }
  }

  return await addChatMessage(sessionId, userId, message_type, content, normalizedWorkflowJson);
}

export async function getSessionMessages(sessionId, userId) {
  // Optionally check user owns the session, or just return messages
  return await getChatMessages(sessionId);
}
