# n8n Workflow Studio

Describe an automation in plain language, review the workflow it generates, and download the JSON for import into n8n. The chat also answers workflow questions and keeps drafts and messages together by session.

## How it works

| Component | Role |
| --- | --- |
| **Next.js frontend** · [`frontend/`](frontend/) | Sign in, start a chat, preview the generated workflow, and download its JSON. |
| **Generation API** · [`backend/index.js`](backend/index.js) | Sends the prompt and conversation context to Groq and checks generated workflow JSON against the project's schema. |
| **Sessions API** · [`backend/api.js`](backend/api.js) | Verifies Firebase sign-in and stores sessions and messages in PostgreSQL. |

## Run locally

Use Node.js 22, npm, and a running PostgreSQL instance. You'll also need a Groq API key and a Firebase project with a registered web app and Email/Password sign-in enabled. Enable Google sign-in in the same Firebase project if you want to use the Google button.

### 1. Install dependencies and create local config files

Clone the repository, then install dependencies and copy the environment templates.

```bash
git clone https://github.com/ali-rocc/n8n-workflow-studio.git
cd n8n-workflow-studio
npm ci --prefix backend
npm ci --prefix frontend
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Set `GROQ_API_KEY` and `DATABASE_URL` in `backend/.env`. Point `FIREBASE_SERVICE_ACCOUNT_PATH` to a Firebase Admin service-account file stored outside the repository. Copy your Firebase web app settings into the `NEXT_PUBLIC_FIREBASE_*` variables in `frontend/.env.local`. The default API URLs are for local development.

### 2. Set up PostgreSQL

Use a PostgreSQL role that can create the database and install the schema's extensions.

```bash
createdb workflow_studio
psql -v ON_ERROR_STOP=1 -d workflow_studio -f backend/migrations.sql
```

If you already have a database, apply the migration to the database referenced by `DATABASE_URL`.

### 3. Start the three processes

Run each command from the repository root in its own terminal.

| Command | Default address |
| --- | --- |
| `npm start --prefix backend` | `http://localhost:3001` |
| `npm run api --prefix backend` | `http://localhost:3002` |
| `npm run dev --prefix frontend` | `http://localhost:3000` |

### 4. Generate a workflow

Open the frontend, sign in, and start a chat. The following prompt gives you a small workflow to inspect.

> Create an n8n workflow that starts with a Manual Trigger and sets a `status` field to `ready`.

Download the resulting JSON, import it into your n8n instance, and review the node settings before running it. Use the n8n editor to add any credentials your workflow needs.

## Optional workflow reference data

Set `WORKFLOW_EXAMPLES_DIR` in `backend/.env` to a folder of reviewed workflow JSON files to enable example matching. The first indexing run downloads the MiniLM embedding model. Set `N8N_NODE_CATALOG_DIR` to the `packages/nodes-base/nodes` directory of a local n8n source checkout to add node metadata. Restart the generation API after changing either path.

Prompts and matching workflow examples can be sent to Groq. Use sample data and keep credentials, customer records, and private endpoints out of both chat prompts and example workflows.
