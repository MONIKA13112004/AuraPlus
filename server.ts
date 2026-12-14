import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = "gemini-4-hydrogen";

const PORTFOLIO_CATALOG_PROMPT = `
You represent AuraPulse Labs, an internal modern skincare, haircare, and personal care brand portfolio.
NEVER mention any real-world external brands. Only recommend from AuraPulse Labs' internal portfolio:
- Gentle Reset Amino Cleanser (INR 449) — Amino-acid pH 5.5 gel cleanser
- Clarify BHA 2% Pore Mist (INR 599) — Encapsulated salicylic acid + zinc PCA
- Lumina Niacinamide 10% Gel Serum (INR 649) — 10% niacinamide + 1% zinc, featherlight oil-control
- GlowPulse Alpha Arbutin 2% Drops (INR 699) — 2% alpha arbutin + licorice root for pigmentation
- VitaC 15% Ferulic Morning Serum (INR 849) — Stabilized L-ascorbic acid + vitamin E
- BarrierCloud Ceramide Milk (INR 699) — 5-ceramide complex + squalane, non-comedogenic
- HydraMist Weightless Gel Cream (INR 549) — Panthenol + hyaluronic acid, humid-climate tested
- SunVeil Matte Fluid SPF 50 PA++++ (INR 599) — Zero white-cast fluid sunscreen for humid weather
- SilkRoot Peptide Scalp Tonic (INR 799) — Redensyl + biotinyl tripeptide-1 for hair fall
- FrizzShield Argan & Keratin Leave-In (INR 629) — Lightweight heat & humidity frizz barrier
- CleanScalp AHA/BHA Pre-Wash Exfoliant (INR 549) — Glycolic + salicylic scalp clarifying serum
`;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function safeParseJson<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? "{}")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned || "{}") as T;
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 403,
      message:
        "Gemini API permission denied. Please verify your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("400")) {
    return {
      status: 400,
      message:
        "Invalid Gemini request or API key. Check your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message:
        "Gemini API rate limit reached. Try again shortly or switch to Demo Mode.",
    };
  }
  return {
    status: 500,
    message: raw || "Unexpected Gemini API error.",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "5mb" }));

  // Check whether server-side GEMINI_API_KEY is available
  app.get("/api/health", (_req, res) => {
    const hasApiKey = Boolean(getGeminiClient());
    res.json({ ok: true, hasApiKey, model: MODEL_NAME });
  });

  // 1. Customer Reviews: Multilingual & Hinglish Review Analyzer
  app.post("/api/analyze-review", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
        code: "NO_API_KEY",
      });
      return;
    }

    const reviewText = String(req.body?.reviewText ?? "").trim();
    const productName = String(req.body?.productName ?? "AuraPulse Product").trim();
    if (!reviewText) {
      res.status(400).json({ error: "Review text is required." });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this customer review for "${productName}":\n\n"${reviewText}"`,
        config: {
          systemInstruction:
            "You are a senior Customer Intelligence analyst for AuraPulse Labs (skincare, haircare, and personal care). Accurately understand English, Hindi-romanized Hinglish, and mixed-sentiment reviews. Strictly separate product efficacy feedback from packaging, texture, or delivery complaints.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: {
                type: Type.STRING,
                enum: ["Positive", "Neutral/Mixed", "Negative"],
              },
              sentimentScore: {
                type: Type.INTEGER,
                description: "Score from 0 (very negative) to 100 (very positive).",
              },
              languageDetected: {
                type: Type.STRING,
                enum: ["English", "Hinglish", "Mixed Multilingual"],
              },
              primaryCategory: {
                type: Type.STRING,
                enum: [
                  "Product Efficacy",
                  "Texture/Fragrance",
                  "Delivery/Packaging",
                  "Customer Support",
                ],
              },
              secondaryCategories: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              efficacyNote: {
                type: Type.STRING,
                description: "What the customer felt about formula performance or results.",
              },
              packagingOrDeliveryNote: {
                type: Type.STRING,
                description:
                  "Any texture, climate stickiness, bottle pump, leak, or shipping issue mentioned, or 'None reported'.",
              },
              keyPhrases: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              actionableFlag: { type: Type.BOOLEAN },
              recommendedAction: { type: Type.STRING },
              summary: { type: Type.STRING },
            },
            required: [
              "sentiment",
              "sentimentScore",
              "languageDetected",
              "primaryCategory",
              "secondaryCategories",
              "efficacyNote",
              "packagingOrDeliveryNote",
              "keyPhrases",
              "actionableFlag",
              "recommendedAction",
              "summary",
            ],
          },
        },
      });

      const parsed = safeParseJson(response.text);
      res.json({ analysis: parsed, source: "gemini" });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  // 2. Routine Advisor
  app.post("/api/generate-routine", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
        code: "NO_API_KEY",
      });
      return;
    }

    const { skinOrHairType, primaryConcern, climate, budgetInr } = req.body ?? {};
    if (!skinOrHairType || !primaryConcern || !climate) {
      res.status(400).json({ error: "Missing required routine profile parameters." });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a structured AM & PM routine for:
- Skin/Hair Profile: ${skinOrHairType}
- Primary Concern: ${primaryConcern}
- Climate / Humidity: ${climate}
- Maximum Budget: INR ${Number(budgetInr) || 2500}`,
        config: {
          systemInstruction: `${PORTFOLIO_CATALOG_PROMPT}
Build a practical AM and PM routine that respects the customer's INR budget, explains ingredient synergies and active conflicts (e.g., separating strong exfoliating acids from high-strength actives or advising lightweight gels in humid climates), and uses ONLY AuraPulse Labs products.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              amRoutine: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.INTEGER },
                    category: { type: Type.STRING },
                    productName: { type: Type.STRING },
                    activeIngredient: { type: Type.STRING },
                    usageNote: { type: Type.STRING },
                    priceInr: { type: Type.INTEGER },
                  },
                  required: [
                    "step",
                    "category",
                    "productName",
                    "activeIngredient",
                    "usageNote",
                    "priceInr",
                  ],
                },
              },
              pmRoutine: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.INTEGER },
                    category: { type: Type.STRING },
                    productName: { type: Type.STRING },
                    activeIngredient: { type: Type.STRING },
                    usageNote: { type: Type.STRING },
                    priceInr: { type: Type.INTEGER },
                  },
                  required: [
                    "step",
                    "category",
                    "productName",
                    "activeIngredient",
                    "usageNote",
                    "priceInr",
                  ],
                },
              },
              totalEstimatedInr: { type: Type.INTEGER },
              climateAdjustment: { type: Type.STRING },
              synergyAndConflictNotes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      enum: ["Synergy", "Caution", "Climate Tip"],
                    },
                    detail: { type: Type.STRING },
                  },
                  required: ["title", "severity", "detail"],
                },
              },
            },
            required: [
              "amRoutine",
              "pmRoutine",
              "totalEstimatedInr",
              "climateAdjustment",
              "synergyAndConflictNotes",
            ],
          },
        },
      });

      const parsed = safeParseJson(response.text);
      res.json({ routine: parsed, source: "gemini" });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  // 2b. Routine Follow-up Chat
  app.post("/api/routine-chat", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
        code: "NO_API_KEY",
      });
      return;
    }

    const question = String(req.body?.question ?? "").trim();
    const profile = req.body?.profile ?? {};
    const routineContext = req.body?.routineContext ?? {};
    if (!question) {
      res.status(400).json({ error: "Question is required." });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Customer profile: ${JSON.stringify(profile)}
Current routine: ${JSON.stringify(routineContext)}
Follow-up question: "${question}"`,
        config: {
          systemInstruction: `${PORTFOLIO_CATALOG_PROMPT}
Directly and clearly answer the customer's exact follow-up question in 2-4 helpful, friendly sentences. Refer to the specific AuraPulse products in their routine when relevant, and never mention external brands.`,
        },
      });

      res.json({ reply: (response.text ?? "").trim(), source: "gemini" });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  // 3. Support Inbox Reply Drafter
  app.post("/api/draft-reply", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
        code: "NO_API_KEY",
      });
      return;
    }

    const { ticket, tone } = req.body ?? {};
    if (!ticket?.message || !tone) {
      res.status(400).json({ error: "Ticket details and tone are required." });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Customer Name: ${ticket.customerName}
Order ID: ${ticket.orderId}
Product: ${ticket.productName}
Priority: ${ticket.priority}
Detected Issue Tags: ${(ticket.tags || []).join(", ")}
Customer Message: "${ticket.message}"
Requested Tone: "${tone}"`,
        config: {
          systemInstruction:
            "You are a helpful Customer Care specialist at AuraPulse Care. Draft a ready-to-send reply that directly answers the customer's exact question or solves their specific issue in the requested tone ('Warm & Empathetic', 'Concise & Direct', or 'Hinglish Friendly'). For urgent issues (damaged/leaking parcel or duplicate payment), include concrete next steps (replacement dispatch or refund verification). Keep it warm, natural, and under 120 words.",
        },
      });

      res.json({ draft: (response.text ?? "").trim(), source: "gemini" });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  // 4. Multimodal Skin & Hair Chatbot (Image + Text Problem -> Product Suggestions)
  app.post("/api/skin-chat", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
        code: "NO_API_KEY",
      });
      return;
    }

    const message = String(req.body?.message ?? "").trim();
    const imageBase64 = String(req.body?.imageBase64 ?? "").trim();
    const imageMimeType = String(req.body?.imageMimeType ?? "image/jpeg").trim();

    if (!message && !imageBase64) {
      res.status(400).json({ error: "Please describe your concern or upload a photo." });
      return;
    }

    try {
      const parts: Array<
        { inlineData: { mimeType: string; data: string } } | { text: string }
      > = [];

      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType || "image/jpeg",
            data: imageBase64,
          },
        });
      }

      parts.push({
        text:
          message ||
          "Please examine the uploaded photo carefully, identify visible skin or hair concerns, and recommend the best AuraPulse Care products.",
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction: `${PORTFOLIO_CATALOG_PROMPT}
You are AuraPulse Care's friendly Skincare & Haircare Advisor.
- Examine the user's uploaded photo (if provided) and their described problem in English or Hinglish.
- Reply warmly in the same language style (if they write Hinglish, reply in natural friendly Hinglish; if English, reply in clear English).
- Recommend 2 to 3 EXACT product names from the AuraPulse Labs portfolio above that best solve their concern.
- Include a practical usage tip and concise detected concerns. Note: never diagnose medical diseases—keep guidance cosmetic & routine-focused.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              detectedConcerns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedProductNames: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              usageTip: { type: Type.STRING },
            },
            required: [
              "reply",
              "detectedConcerns",
              "recommendedProductNames",
              "usageTip",
            ],
          },
        },
      });

      const parsed = safeParseJson(response.text);
      res.json({ recommendation: parsed, source: "gemini" });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  // Mount Vite in dev or serve static dist in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });

    // Prevent Vite 8's client script from opening a WebSocket when HMR is disabled
    app.get("/@vite/client", async (_req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (result?.code) {
          const cleanClient = result.code.replace(
            /transport\.connect\(createHMRHandler\(handleMessage\)\);?/g,
            "/* HMR WebSocket disabled in preview */"
          );
          res.type("application/javascript").send(cleanClient);
          return;
        }
      } catch {
        // Fall back to default Vite middleware
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AuraPulse AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
