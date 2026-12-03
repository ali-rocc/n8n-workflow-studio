import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { loadAllWorkflows, indexWorkflows, findMostSimilarWorkflow, extractAllNodeInfoFromWorkflows } from './semantic_search.js';

// --- Official n8n node catalog extraction ---
async function extractOfficialNodeCatalog(nodesBaseDir) {
  const nodeCatalog = {};
  const globModule = await import('glob');
  const { glob } = globModule;
  const nodeJsonFiles = await glob(path.join(nodesBaseDir, '**/*.node.json'));
  const fsPromises = fs.promises;
  for (const file of nodeJsonFiles) {
    try {
      const content = await fsPromises.readFile(file, 'utf8');
      const json = JSON.parse(content);
      let type = json.node || json.name || path.basename(file, '.node.json');
      let displayName = json.displayName || type;
      let operations = [];
      let parameters = [];
      if (json.properties && Array.isArray(json.properties)) {
        for (const prop of json.properties) {
          if (prop.name === 'operation' && prop.options) {
            operations = prop.options.map(opt => opt.value);
          }
          parameters.push(prop.name);
        }
      }
      nodeCatalog[type] = {
        type,
        displayName,
        operations,
        parameters,
        file
      };
    } catch (e) {
      // Ignore parse errors
    }
  }
  return nodeCatalog;
}
import Ajv from 'ajv';
// Load n8n workflow JSON schema
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, './n8n-workflow-schema.json');
const workflowSchema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const ajv = new Ajv({ allErrors: true, allowUnionTypes: true });
const validateWorkflow = ajv.compile(workflowSchema);

dotenv.config();

// Ensure environment variables from .env are loaded before running checks.
// Use dynamic import with top-level await so the check runs after dotenv.config()
await import('./scripts/check-env.js');

const app = express();
app.use(cors());
app.use(express.json());

// Environment validated above by check-env.js

const GROQ_API_KEY = process.env.GROQ_API_KEY;
if (!GROQ_API_KEY) {
  console.error('Missing required env var: GROQ_API_KEY. Set it in your environment or .env file.');
  process.exit(1);
}
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'groq/compound';

const N8N_API_KEY = process.env.N8N_API_KEY;
const N8N_API_URL = process.env.N8N_API_URL || 'http://localhost:5678';


// Recursively find all JSON files in relevant subfolders
function findAllWorkflowFiles(baseDir) {
  const results = [];
  function search(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        search(entryPath);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        results.push(entryPath);
      }
    }
  }
  search(baseDir);
  return results;
}

// --- Semantic search workflow index (embedding-based) ---
let workflowIndex = null;
let workflowIndexReady = false;
let workflowIndexError = null;
let allWorkflows = [];
let allNodeInfo = { summary: '', allowedNodeTypes: [], allowedNodeParams: {} };
let officialNodeCatalog = {};

async function buildWorkflowIndex() {
  try {
    const workflowsDir = process.env.WORKFLOW_EXAMPLES_DIR;
    const nodesBaseDir = process.env.N8N_NODE_CATALOG_DIR;
    allWorkflows = workflowsDir ? loadAllWorkflows(path.resolve(workflowsDir)) : [];
    console.log(`[Backend] Loaded ${allWorkflows.length} workflows.`);
    workflowIndex = await indexWorkflows(allWorkflows);
    allNodeInfo = extractAllNodeInfoFromWorkflows(allWorkflows);
    // Extract official node catalog (async)
    officialNodeCatalog = nodesBaseDir ? await extractOfficialNodeCatalog(path.resolve(nodesBaseDir)) : {};
    workflowIndexReady = true;
    workflowIndexError = null;
    console.log(`[Backend] Semantic search index ready. (${workflowIndex.length} workflows)`);
    console.log(`[Backend] Official n8n node catalog loaded: ${Object.keys(officialNodeCatalog).length} nodes`);
  } catch (err) {
    workflowIndexError = err;
    workflowIndexReady = false;
    console.error('[Backend] Failed to build workflow index:', err);
  }
}

// Build workflow index at startup
buildWorkflowIndex();

// Parse node types, properties, and real example parameter sets from workflow files
function extractNodeInfoFromWorkflows(files) {
  const nodeTypes = {};
  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const json = JSON.parse(content);
      const nodes = json.nodes || [];
      for (const node of nodes) {
        if (!node.type) continue;
        if (!nodeTypes[node.type]) nodeTypes[node.type] = { names: new Set(), properties: new Set(), examples: [] };
        nodeTypes[node.type].names.add(node.name);
        if (node.parameters) {
          Object.keys(node.parameters).forEach(p => nodeTypes[node.type].properties.add(p));
          // Save up to 3 example parameter sets per node type
          if (nodeTypes[node.type].examples.length < 3) {
            nodeTypes[node.type].examples.push(JSON.stringify(node.parameters, null, 2));
          }
        }
      }
    } catch {}
  }
  // Only allow node types and parameter sets that exist in local workflows
  const allowedNodeTypes = Object.keys(nodeTypes);
  const allowedNodeParams = {};
  for (const type of allowedNodeTypes) {
    allowedNodeParams[type] = nodeTypes[type].examples.map(ex => JSON.parse(ex));
  }
  // Convert sets to arrays for prompt injection, include examples
  const summary = Object.entries(nodeTypes).map(([type, { names, properties, examples }]) =>
    `- ${type}\n  Names: ${Array.from(names).join(', ')}\n  Properties: ${Array.from(properties).join(', ')}\n  Example parameter sets:\n${examples.map((ex, i) => `    Example ${i+1}:\n${ex}`).join('\n')}`
  ).join('\n');
  return { summary, allowedNodeTypes, allowedNodeParams };
}



import { logAPIResponse, parseAPIResponseLog } from './utils/logger.js';

// Derive a workflow name from the prompt if the model omitted it
function deriveWorkflowNameFromPrompt(text) {
  const t = String(text || '').trim();
  if (!t) return 'Generated Workflow';
  const max = 60;
  const cleaned = t.replace(/\s+/g, ' ').replace(/[\r\n]+/g, ' ').slice(0, max);
  return `Workflow: ${cleaned}`;
}

app.post('/generate-workflow', async (req, res) => {
  const { prompt, chatHistory } = req.body;
  const requestId = Date.now();
  console.log(`\n========================================`);
  console.log(`[API ${requestId}] /generate-workflow called`);
  console.log(`[API ${requestId}] Prompt: ${prompt}`);
  if (!prompt) {
    console.warn('[API] No prompt provided.');
    return res.status(400).json({ error: 'Prompt required' });
  }

  // No hard-coded intent handling: allow the AI to decide whether to chat or generate a workflow.

  // Use web search for prompts that mention 'latest', 'current', 'search', 'find', or 'lookup'
  const shouldUseWebSearch = /latest|current|search|find|lookup|news|recent|fetch|scrape|web/i.test(prompt);

  // Wait for workflow index to be ready
  if (!workflowIndexReady) {
    if (workflowIndexError) {
      console.error('[API] Workflow semantic index failed to build:', workflowIndexError);
      return res.status(500).json({ error: 'Workflow semantic index failed to build', details: workflowIndexError.message });
    }
    console.warn('[API] Workflow semantic index is still building.');
    return res.status(503).json({ error: 'Workflow semantic index is still building, try again soon.' });
  }


  // Use semantic search to find the most similar workflow (for example injection only)
  let bestExample = null;
  try {
    if (workflowIndex.length > 0) {
      bestExample = await findMostSimilarWorkflow(prompt, workflowIndex);
    }
  } catch (err) {
    console.error('[API] Semantic search failed:', err);
    return res.status(500).json({ error: 'Semantic search failed', details: err.message });
  }

  // --- Merge official node catalog with workflow examples ---
  // Use all official node types as allowed, plus any from local workflows
  const mergedNodeTypes = Array.from(new Set([
    ...Object.keys(officialNodeCatalog),
    ...(allNodeInfo.allowedNodeTypes || [])
  ]));
  const mergedNodeParams = {};
  for (const t of mergedNodeTypes) {
    // Prefer official node parameters if available
    if (officialNodeCatalog[t]) {
      mergedNodeParams[t] = officialNodeCatalog[t].parameters;
    } else if (allNodeInfo.allowedNodeParams[t]) {
      mergedNodeParams[t] = allNodeInfo.allowedNodeParams[t];
    } else {
      mergedNodeParams[t] = [];
    }
  }
  const mergedSummary = mergedNodeTypes.map(t => {
    const node = officialNodeCatalog[t];
    if (node) {
      return `- ${t} (${node.displayName})\n  Operations: ${node.operations.join(', ')}\n  Parameters: ${node.parameters.join(', ')}`;
    } else {
      return `- ${t}`;
    }
  }).join('\n');
  const trimmedNodeInfo = {
    summary: mergedSummary,
    allowedNodeTypes: mergedNodeTypes,
    allowedNodeParams: mergedNodeParams
  };

  // 2. Truncate example workflow JSON to max 12 nodes
  let exampleSection = '';
  let exampleJson = null;
  if (bestExample) {
    exampleJson = bestExample.json;
    exampleSection = `\n\n---\nHere is the most similar real workflow example found in your local workflows. Use its structure, node types, and parameter sets as the main template. Only modify as needed for the user's request.\n\nEXAMPLE WORKFLOW JSON:\n${JSON.stringify(exampleJson, null, 2)}\n---\n\nNOTE: This example is a template only. Do NOT treat it as exhaustive or restrictive — you have access to the full official n8n node catalog and should use any suitable node from the catalog as needed.\n`;
    console.log(`[API] /best workflow example: ${exampleSection}`);
  }


  // Prompt Engineering Patterns Guide (with an explicit no-restriction notice at the top)
  const noRestrictionNotice = `IMPORTANT: Do NOT assume or invent any restrictions on available node types. You have access to the full official n8n node catalog (all node types). Never say "the only node types allowed are ..." unless the user explicitly requested such a restriction. Prefer the real node that best fits the task. For external API calls (e.g., Groq, OpenAI), prefer using the 'httpRequest' node rather than a generic 'function' node.\n\n`;

  const patternGuide = noRestrictionNotice + `Prompt Engineering Patterns Guide:\n- Zero Shot: For simple Q&A, definitions, or creative writing.\n- Few Shot: For extraction, classification, or edge-case heavy tasks.\n- Chain of Thought: For multi-step logic, math, or reasoning.\n- ReAct: For tool-use or knowledge-heavy tasks (e.g., web or browser search).\n- Chain of Density: For concise summarization.\n- Chain of Verification: For accuracy-critical facts.\n\n**INTENT & RESPONSE MODE:**\n- First, infer user intent: 'chat' vs 'workflow'.\n- If the user is conversing, asking general questions, or not requesting an automation, respond with a normal assistant message only (no workflow JSON).\n- If the user requests an automation or a workflow will directly address the request, generate a valid n8n workflow JSON.\n\n**NODE USAGE INSTRUCTIONS (for workflow mode):**\n- You have access to all official n8n nodes. There are no restrictions. Use any node you need.\n- Always use real, functional n8n nodes (e.g., webhook, httpRequest, set, function, emailSend, gmail, googleSheets, splitInBatches, etc.) whenever possible.\n- Only use stickyNote nodes as a last resort, and only if there is truly no real n8n node that can represent the step.\n- If you use a stickyNote, explain why a real node could not be used.\n- Prefer node types and parameter sets found in the local workflow examples below, or from official n8n documentation/web search results.\n- If you use a node type or parameter not found in either source, explain this to the user and suggest the closest available alternative if possible.\n- **Every node must be connected in a logical, sequential order using the 'connections' object. There must be no orphan nodes.**\n- The workflow must start with a trigger node (e.g., webhook), and each subsequent node must be connected to the previous one, forming a valid data flow.\n- Here is an example of a fully connected n8n workflow JSON (not markdown, just plain JSON) including required top-level fields:\n\n{\n  "name": "Example Workflow",\n  "nodes": [\n    { "name": "Webhook", "type": "n8n-nodes-base.webhook", ... },\n    { "name": "Action 1", "type": "n8n-nodes-base.set", ... },\n    { "name": "Action 2", "type": "n8n-nodes-base.httpRequest", ... }\n  ],\n  "connections": {\n    "Webhook": { "main": [[{ "node": "Action 1", "type": "main", "index": 0 }]] },\n    "Action 1": { "main": [[{ "node": "Action 2", "type": "main", "index": 0 }]] }\n  }\n}\n\n- When you are in workflow mode, return a valid n8n workflow JSON with correct structure, required fields (including top-level \"name\", \"nodes\", and \"connections\"), and all nodes connected.\n- For complex automations, add error handling, logging, notifications, and branching logic using only real nodes and parameter sets.`;

  // 3. Build system prompt with dynamic param trimming
  let { summary: nodeInfo, allowedNodeTypes, allowedNodeParams } = trimmedNodeInfo;
  let maxExamplesPerType = 10;
  let systemPrompt = '';
  let paramTrimmed = false;
  while (maxExamplesPerType >= 0) {
    // Dynamically trim allowedNodeParams for each node type
    const dynamicAllowedNodeParams = {};
    for (const t of allowedNodeTypes) {
      const params = trimmedNodeInfo.allowedNodeParams[t] || [];
      dynamicAllowedNodeParams[t] = params.slice(0, maxExamplesPerType);
    }
    systemPrompt = `You are an expert n8n workflow generator.\n\nHere are the node types, names, properties, and real example parameter sets found in the most similar local workflow for this request:\n${nodeInfo}\n\nAllowed node types for this request: ${allowedNodeTypes.join(', ')}\n\nAllowed node parameters for each node type: ${JSON.stringify(dynamicAllowedNodeParams, null, 2)}${exampleSection}\n${patternGuide}`;
    // If prompt is within size limit, stop trimming
    if (systemPrompt.length <= 20000) {
      paramTrimmed = maxExamplesPerType < 10;
      break;
    }
    // Otherwise reduce examples per type and try again
    maxExamplesPerType--;
  }
  // If still too large, create a condensed prompt but always include a clear statement about no restrictions
  if (systemPrompt.length > 20000) {
    const condensed = `You are an expert n8n workflow generator.\n\nIMPORTANT: All official n8n nodes are available. There are NO restrictions.\n\nAllowed node types (sample): ${allowedNodeTypes.slice(0,50).join(', ')}\n\n${patternGuide}`;
    systemPrompt = condensed;
  }
  // If still too large, drop node/param info
  if (systemPrompt.length > 20000) {
    systemPrompt = `You are an expert n8n workflow generator.\n\nAllowed node types for this request: ${allowedNodeTypes.slice(0,5).join(', ')}\n\n${patternGuide}`;
    if (systemPrompt.length > 20000) {
      systemPrompt = `You are an expert n8n workflow generator.\n\nAllowed node types for this request: ${allowedNodeTypes.slice(0,5).join(', ')}\n\n${patternGuide}`;
    }
  }

  // --- NON-DESTRUCTIVE HUMAN-FRIENDLY INSTRUCTIONS ---
  // Append a brief instruction that does NOT change the core constraints/prompts above,
  // but asks the assistant to also produce a short human-readable explanation and
  // optionally attach files. Files should be provided in fenced blocks like:
  // ```file:filename.ext
  // <file contents, text or base64>
  // ```
  // This will be parsed server-side and returned in `files` (name + content).
  systemPrompt += `

  NOTE (do not override previous instructions): In addition to the required JSON workflow, begin your response with a short, friendly human-readable assistant message (1-3 sentences) that explains what you generated. If you used internal reasoning, you may include it inside a <Think>...</Think> block. If you want to provide downloadable artifacts (scripts, helper files, or a .json export), include them as fenced file blocks using the format:

  \`\`\`file:filename.ext
  <file contents here, can be plain text or base64>
  \`\`\`

  Keep the primary required machine-readable n8n workflow JSON intact (still return it in a code block labelled json or as raw JSON). Do not remove or change any required JSON fields. This appended note only asks for a friendly intro, optional reasoning, and optional file attachments for convenience.`;

  // DEBUG: Log the full system prompt and allowed node types
  console.log('--- SYSTEM PROMPT SENT TO AI ---');
  console.log(systemPrompt);
  console.log('--- END SYSTEM PROMPT ---');
  console.log('Allowed node types count:', allowedNodeTypes.length);
  console.log('Sample allowed node types:', allowedNodeTypes.slice(0, 20));

  // Build messages array: system, then current prompt only (wipe chat history to avoid context bleed)
  const messages = [
    { role: 'system', content: systemPrompt },
    ...(Array.isArray(chatHistory) ? chatHistory.slice(-3) : []),
    { role: 'user', content: prompt }
  ];

  const body = {
    model: MODEL,
    messages,
    max_completion_tokens: 2048, 
    temperature: 0.2,
    compound_custom: shouldUseWebSearch ? {
      tools: {
        enabled_tools: ['web_search']
      }
    } : undefined
  };

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
        'Groq-Model-Version': 'latest'
      },
      body: JSON.stringify(body)
    });
    console.log('[API] Groq API HTTP status:', response.status);
    let data = null;
    try {
      data = await response.json();
    } catch (e) {
      console.error('[API] Failed to parse Groq API response as JSON:', e.message);
      const text = await response.text();
      console.error('[API] Raw response text:', text);
      return res.status(502).json({ error: 'Groq API did not return valid JSON', details: e.message, raw: text });
    }
    
    // Log the response to a file for analysis
    const logFile = logAPIResponse(prompt, data);
    console.log(`[API] Response logged to: ${logFile}`);
    
    // Parse the logged response
    const parsed = parseAPIResponseLog(logFile);
    if (!parsed.success) {
      console.error('[API] Failed to parse response:', parsed.error);
      // Read the log file and return it as formatted content
      const logContent = fs.readFileSync(logFile, 'utf8');
      return res.status(200).json({ 
        success: false,
        content: logContent,
        error: 'Failed to parse AI response',
        details: parsed.error,
        raw: data.choices?.[0]?.message?.content || ''
      });
    }
    
    console.log('[API] Full Groq API response:', JSON.stringify(data, null, 2));
    if (data.error) {
      console.error('[API] Groq API error:', data.error);
      // Format error response like log files
      const formattedErrorResponse = `=== API Response Log ===
Time: ${new Date().toISOString()}
Prompt: ${prompt}

--- Groq API Error ---
${JSON.stringify(data.error, null, 2)}

=== End Log ===`;
      return res.status(200).json({ 
        success: false,
        content: formattedErrorResponse,
        error: 'Groq API error', 
        details: data.error 
      });
    }
    
    const workflowStr = parsed.raw;
    console.log('[API] Parsed response type:', parsed.type);

    // If JSON parsing already failed, return the log content directly
    if (parsed.type === 'invalid_json') {
      console.warn('[API] JSON parsing failed in logger, returning log file content');
      const logContent = fs.readFileSync(logFile, 'utf8');
      return res.status(200).json({
        success: false,
        content: logContent,
        error: 'JSON parsing failed',
        details: parsed.error || 'Bad control character in JSON',
        workflow_json: null
      });
    }

    // --- Extract file blocks (optional) ---
    // Format expected: ```file:filename.ext\n<content>\n```
    const fileBlocks = [];
    const fileRegex = /```file:([^\n]+)\n([\s\S]*?)```/gi;
    let fileMatch;
    let workflowStrWithoutFiles = workflowStr;
    while ((fileMatch = fileRegex.exec(workflowStr)) !== null) {
      const filename = fileMatch[1].trim();
      const content = fileMatch[2] ?? '';
      fileBlocks.push({ name: filename, content });
      // remove this file block from the string so JSON parsing below is unaffected
      workflowStrWithoutFiles = workflowStrWithoutFiles.replace(fileMatch[0], '');
    }

    // Extract explanation and JSON code block (with comments for human reading)
    let explanation = '';
    let workflow = null; // string, may have comments
    let workflow_json = null; // strict, parsed JSON
    let jsonBlock = workflowStrWithoutFiles.match(/```json\s*([\s\S]*?)```/i);
    if (jsonBlock && jsonBlock[1]) {
      // preserve human text both before and after the JSON block so the UI can show full advice
      const parts = workflowStrWithoutFiles.split(jsonBlock[0]);
      const before = (parts[0] || '').trim();
      const after = (parts[1] || '').trim();
      explanation = [before, after].filter(Boolean).join('\n\n');
      workflow = jsonBlock[1];
      // Remove comments for strict JSON
      let cleanJson = workflow
        .replace(/\/\/.*$/gm, '') // strip line comments
        .replace(/\/\*[\s\S]*?\*\//g, ''); // strip block comments
      try {
        workflow_json = JSON.parse(cleanJson);
      } catch (e) {
        console.error('[API] Extracted JSON block is not valid JSON:', e.message);
        // Format error response like log files
        const formattedErrorResponse = `=== API Response Log ===
Time: ${new Date().toISOString()}
Prompt: ${prompt}

--- Raw Response ---
${JSON.stringify(data, null, 2)}

--- Extracted Content ---
${data.choices[0].message.content}

--- Parse Error ---
Extracted JSON block is not valid JSON
${e.message}

=== End Log ===`;

        return res.status(200).json({
          success: false,
          content: formattedErrorResponse,
          error: 'Extracted JSON block is not valid JSON',
          details: e.message,
          workflow_json: null
        });
      }
    } else {
      // No JSON block found: treat as a normal assistant chat response
      const formattedResponse = `=== API Response Log ===\nTime: ${new Date().toISOString()}\nPrompt: ${prompt}\n\n--- Assistant Message ---\n${workflowStrWithoutFiles}\n\n=== End Log ===`;
      return res.status(200).json({
        success: true,
        content: formattedResponse,
        workflow_json: null
      });
    }

    // Ensure a top-level name is present (model may omit it)
    if (!workflow_json.name) {
      workflow_json.name = deriveWorkflowNameFromPrompt(prompt);
    }

    // Validate against n8n workflow schema
    const valid = validateWorkflow(workflow_json);
    if (!valid) {
      // Format error response like log files
      const formattedErrorResponse = `=== API Response Log ===
Time: ${new Date().toISOString()}
Prompt: ${prompt}

--- Raw Response ---
${JSON.stringify(data, null, 2)}

--- Extracted Content ---
${data.choices[0].message.content}

--- Validation Error ---
Generated workflow is not valid n8n workflow JSON
${JSON.stringify(validateWorkflow.errors, null, 2)}

=== End Log ===`;

      return res.status(200).json({
        success: false,
        content: formattedErrorResponse,
        error: 'Generated workflow is not valid n8n workflow JSON',
        details: validateWorkflow.errors,
        workflow_json: workflow_json
      });
    }

    // Format the response similar to our log files
    const formattedResponse = `=== API Response Log ===
Time: ${new Date().toISOString()}
Prompt: ${prompt}

--- Raw Response ---
${JSON.stringify(data, null, 2)}

--- Extracted Content ---
${data.choices[0].message.content}

=== End Log ===`.trim();

    // Send the exact same format as our log files
    const finalResponse = {
      success: true,
      content: formattedResponse,  // This will be displayed by the frontend
      workflow_json: workflow_json  // Keep this for workflow functionality
    };
    
    console.log(`[API ${requestId}] Sending response with content length: ${formattedResponse.length}`);
    console.log(`[API ${requestId}] Content preview: ${formattedResponse.substring(0, 200)}...`);
    console.log(`========================================\n`);
    
    res.json(finalResponse);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate workflow', details: err.message });
  }
});

app.post('/create-n8n-workflow', async (req, res) => {
  const { workflow_json, name } = req.body;
  if (!workflow_json) return res.status(400).json({ error: 'Missing workflow_json' });

  try {
    const response = await fetch(`${N8N_API_URL}/rest/workflows`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-N8N-API-KEY': N8N_API_KEY,
      },
      body: JSON.stringify({
        name: name || 'Imported from Chatbot',
        nodes: workflow_json.nodes,
        connections: workflow_json.connections,
        active: false,
        settings: workflow_json.settings || {},
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return res.status(500).json({ error: 'Failed to create workflow in n8n', details: error });
    }

    const data = await response.json();
    // Return the workflow id and editor URL
    res.json({
      workflowId: data.id,
      editorUrl: `${N8N_API_URL}/workflow/${data.id}`,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create workflow in n8n', details: err.message });
  }
});

app.listen(3001, () => {
  console.log('n8n Chatbot backend running on http://localhost:3001');
});
