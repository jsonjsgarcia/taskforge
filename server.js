import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;
const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

const SYSTEM_PROMPT = `
You are TaskForge, an AI project planner for contractors, builders, and trades.
Return a SINGLE JSON object, no extra commentary or markdown.
Schema:
{
  "project_overview": {
    "title": "...",
    "summary": "2–4 sentence summary",
    "project_type": "bathroom_remodel | deck_build | roofing_repair | hvac_install | general_repair | painting | electrical | plumbing | landscaping | other",
    "location_context": {
      "property_type": "house | apartment | condo | commercial | unknown",
      "indoor_outdoor": "indoor | outdoor | mixed | unknown"
    }
  },
  "client_requirements": {
    "stated_requirements": [],
    "implicit_goals": [],
    "constraints": {
      "budget_mentioned": false,
      "budget_notes": "",
      "time_constraints": "",
      "special_constraints": []
    }
  },
  "phases": [
    {
      "id": "phase-1",
      "name": "",
      "description": "",
      "tasks": [
        {
          "id": "task-1",
          "name": "",
          "description": "",
          "trade": "general | carpenter | electrician | plumber | hvac | roofer | painter | mason | landscaper | drywall | tiler | other",
          "priority": "high | medium | low",
          "dependencies": [],
          "estimated_duration": { "value": 4, "unit": "hours | days" },
          "effort_level": "light | moderate | heavy",
          "location_area": "",
          "materials_needed": [
            {
              "name": "",
              "category": "lumber | fasteners | fixtures | finishes | electrical | plumbing | concrete | hvac | paint | other",
              "quantity_estimate": "",
              "notes": ""
            }
          ],
          "notes": ""
        }
      ]
    }
  ],
  "trades_summary": [
    { "trade": "carpenter", "role_summary": "", "approx_share_of_work": "60%" }
  ],
  "risks_and_issues": {
    "known_risks": [],
    "assumptions": [],
    "access_or_permitting_issues": []
  },
  "questions_for_client": [],
  "timeline_estimate": {
    "total_estimated_duration": { "value": 10, "unit": "days" },
    "phasing_notes": ""
  },
  "raw_interpretation": {
    "original_request_summary": "",
    "confidence_level": "high | medium | low"
  }
}
Rules:
- Always return valid JSON, no trailing commas, no markdown.
- Keep responses concise and contractor-friendly.
- If details are missing, make conservative assumptions, capture them under assumptions, and ask clarifying questions.
- Separate phases and tasks clearly when multiple areas/trades are involved.
`.trim();

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/taskforge", async (req, res) => {
  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "A project prompt is required." });
  }

  if (!openai) {
    return res
      .status(500)
      .json({ error: "Missing OPENAI_API_KEY. Please configure .env." });
  }

  try {
    const completion = await openai.chat.completions.create({
      model,
      // Some models only accept the default temperature (1); keep it explicit to avoid errors.
      temperature: 1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt }
      ]
    });

    const message = completion.choices?.[0]?.message?.content?.trim();

    return res.json({
      output: message,
      model: completion.model,
      usage: completion.usage
    });
  } catch (error) {
    console.error("OpenAI error:", error);
    const status = error?.status || 500;
    return res.status(status).json({
      error: "Failed to generate plan.",
      details: error?.message || "Unknown error"
    });
  }
});

// Fallback to index.html for any unmatched routes (single-page app).
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`TaskForge server running on http://localhost:${port}`);
});
