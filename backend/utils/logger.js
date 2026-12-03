import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logDir = path.join(__dirname, '../logs');

// Ensure logs directory exists
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

export function logAPIResponse(prompt, response) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = path.join(logDir, `api_response_${timestamp}.txt`);
    // Redact sensitive fields from logged objects
    function redact(obj) {
        try {
            const str = JSON.stringify(obj, (k, v) => {
                if (!k) return v;
                const lk = k.toLowerCase();
                if (lk.includes('secret') || lk.includes('token') || lk.includes('password') || lk.includes('private_key') || lk.includes('api_key') || lk.includes('authorization')) {
                    return '[REDACTED]';
                }
                return v;
            }, 2);
            return JSON.parse(str);
        } catch (e) {
            return obj;
        }
    }

    const safeResponse = redact(response);
    const safePrompt = typeof prompt === 'string' ? prompt.replace(/(GROQ_API_KEY=)[^\s]+/gi, '$1[REDACTED]') : prompt;

    const content = `\n=== API Response Log ===\nTime: ${new Date().toISOString()}\nPrompt: ${safePrompt}\n\n--- Raw Response ---\n${JSON.stringify(safeResponse, null, 2)}\n\n--- Extracted Content ---\n${safeResponse?.choices?.[0]?.message?.content || 'No content found'}\n\n=== End Log ===\n`;
    
    fs.writeFileSync(filename, content, 'utf8');
    return filename;
}

export function parseAPIResponseLog(filename) {
    try {
        const content = fs.readFileSync(filename, 'utf8');
        
        // Extract the content section
        const contentMatch = content.match(/--- Extracted Content ---\n([\s\S]*?)\n=== End Log ===/);
        if (!contentMatch) {
            return { success: false, error: 'No content section found' };
        }
        
        const extractedContent = contentMatch[1].trim();
        
        // Try to find a JSON block
        const jsonMatch = extractedContent.match(/```json\n([\s\S]*?)\n```/) || 
                         extractedContent.match(/```\n([\s\S]*?)\n```/) ||
                         extractedContent.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
            try {
                // Clean up any markdown or comments
                const cleanJson = jsonMatch[1] || jsonMatch[0];
                const jsonContent = cleanJson
                    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
                    .replace(/\/\/.*/g, '')           // Remove line comments
                    .replace(/\n\s*\n/g, '\n')       // Remove empty lines
                    .trim();
                
                const parsedJson = JSON.parse(jsonContent);
                return {
                    success: true,
                    type: 'json',
                    content: parsedJson,
                    raw: extractedContent
                };
            } catch (e) {
                // JSON parsing failed, but we can still return the extracted content
                console.warn('[Logger] JSON parsing failed, returning raw content:', e.message);
                return {
                    success: true,
                    type: 'invalid_json',
                    error: e.message,
                    raw: extractedContent
                };
            }
        }
        
        // If no JSON found, return the plain text
        return {
            success: true,
            type: 'text',
            content: extractedContent,
            raw: extractedContent
        };
    } catch (e) {
        return {
            success: false,
            error: `Failed to read or parse log file: ${e.message}`
        };
    }
}