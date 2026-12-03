// Helper function to extract thinking content from AI response
export function extractThinkingContent(content: string): { thinking?: string; mainContent: string } {
  const thinkMatch = content.match(/<Think>([\s\S]*?)<\/Think>/);
  if (!thinkMatch) {
    return { mainContent: content };
  }

  const thinking = thinkMatch[1].trim();
  const mainContent = content
    .replace(/<Think>[\s\S]*?<\/Think>/, '')
    .trim();

  return { thinking, mainContent };
}

// Helper function to format API response
export function formatApiResponse(response: any) {
  const timestamp = response.timestamp || new Date().toISOString();
  const rawContent = response.choices?.[0]?.message?.content || '';
  
  // Extract thinking and main content
  const { thinking, mainContent } = extractThinkingContent(rawContent);
  
  // Look for JSON block
  const jsonMatch = mainContent.match(/```json\n([\s\S]*?)\n```/);
  const workflowJson = jsonMatch ? jsonMatch[1] : '';
  
  // Remove JSON block from explanation
  const explanation = mainContent.replace(/```json\n[\s\S]*?\n```/, '').trim();
  
  return {
    timestamp,
    explanation,
    thinking,
    workflowJson
  };
}