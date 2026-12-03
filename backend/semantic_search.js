// Aggregate all node types, properties, and example parameters from all workflows
export function extractAllNodeInfoFromWorkflows(workflows) {
  const nodeTypes = {};
  for (const wf of workflows) {
    const nodes = wf.json.nodes || [];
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
// Simple semantic search using OpenAI embeddings (or fallback to keyword matching)
// This module will index all workflow examples and allow similarity search for a prompt
import fs from 'fs';
import path from 'path';

import { pipeline } from '@xenova/transformers';

// Load the local embedding model once (all-MiniLM-L6-v2)
let embedder = null;
async function getEmbedder() {
  if (!embedder) {
    console.log('[Embedding] Loading local MiniLM model (Xenova/all-MiniLM-L6-v2)...');
    embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    console.log('[Embedding] Model loaded.');
  }
  return embedder;
}

// Load all workflow JSONs from a directory
export function loadAllWorkflows(workflowsDir) {
  const files = [];
  function search(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        search(entryPath);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        files.push(entryPath);
      }
    }
  }
  search(workflowsDir);
  return files.map(file => {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const json = JSON.parse(content);
      return { file, json };
    } catch {
      return null;
    }
  }).filter(Boolean);
}

// Get embedding for a string using local MiniLM model
export async function getEmbedding(text) {
  const embedderInstance = await getEmbedder();
  console.log(`[Embedding] Generating embedding for text: ${text.slice(0, 100)}...`);
  const output = await embedderInstance(text, { pooling: 'mean', normalize: true });
  console.log('[Embedding] Embedding generated.');
  return Array.from(output.data);
}

// Compute cosine similarity between two vectors
function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Index all workflows with their embeddings
export async function indexWorkflows(workflows) {
  const index = [];
  console.log(`[SemanticSearch] Indexing ${workflows.length} workflows...`);
  let i = 0;
  for (const wf of workflows) {
    const text = wf.json.name + ' ' + (wf.json.nodes || []).map(n => n.name + ' ' + n.type).join(' ');
    try {
      const embedding = await getEmbedding(text);
      index.push({ ...wf, embedding });
    } catch (err) {
      console.error(`[SemanticSearch] [${i+1}/${workflows.length}] Failed to embed workflow: ${wf.file}`, err);
    }
    i++;
  }
  console.log('[SemanticSearch] Indexing complete.');
  return index;
}

// Find the most similar workflow to a prompt
export async function findMostSimilarWorkflow(prompt, workflowIndex) {
  const promptEmbedding = await getEmbedding(prompt);
  let bestScore = -1;
  let best = null;
  for (const wf of workflowIndex) {
    const score = cosineSimilarity(promptEmbedding, wf.embedding);
    if (score > bestScore) {
      bestScore = score;
      best = wf;
    }
  }
  return best;
}
