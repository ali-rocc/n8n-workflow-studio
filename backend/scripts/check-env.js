// scripts/check-env.js
// Simple runtime environment validator for development and CI.
const required = [
  'GROQ_API_KEY',
  'DATABASE_URL',
];

const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('Missing required env vars:', missing.join(', '));
  console.error('Create a .env file from .env.example or set these vars in your environment.');
  process.exit(1);
}

console.log('Environment check OK');
