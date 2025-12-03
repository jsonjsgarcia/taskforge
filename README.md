# TaskForge Planner

Single-page dark-themed planner that turns messy construction or renovation requests into a structured JSON plan using OpenAI.

![alt text](image.png)

## Quick start

1) Install dependencies:
```bash
npm install
```
2) Copy the environment template and add your OpenAI key:
```bash
cp .env.example .env
```
Update `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, `PORT`).
3) Run the app:
```bash
npm run taskforge
```
4) Open http://localhost:3000 and submit a project request.

## What it does

- One-page UI with request input, JSON output, and activity log (dark theme).
- Node/Express backend proxies OpenAI and enforces the TaskForge JSON schema via a system prompt and `response_format`.
- Uses `.env` for secrets; `.env.example` provided.

## API

- `POST /api/taskforge` body: `{ "prompt": "project description" }`
- Response: `{ output: "<json string from model>", model: "...", usage: { ... } }`

## Scripts

- `npm run taskforge` (or `npm start`): start the server.
- `npm run lint`: placeholder (no linter configured).

## Notes

- Requires an OpenAI API key with access to the configured model (`OPENAI_MODEL`, default `gpt-5-mini`).
- All content is served from `public/` for a single-page experience; unrecognized routes fall back to `index.html`.
