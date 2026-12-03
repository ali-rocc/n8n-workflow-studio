export function formatPrompt(prompt, chatHistory = []) {
  // Convert chat history to the format expected by the API
  const messages = chatHistory.map(msg => ({
    role: msg.message_type === 'user' ? 'user' : 'assistant',
    content: msg.content
  }));

  // Add the current prompt as the final user message
  messages.push({
    role: 'user',
    content: prompt
  });

  // Add system message at the start
  messages.unshift({
    role: 'system',
    content: `You are an n8n workflow generator. Help users create n8n workflows by providing clear explanations and valid JSON workflow exports.
When users ask general questions, respond in a helpful way without generating workflows.
For workflow requests, include both an explanation and a valid n8n workflow JSON.`
  });

  return messages;
}