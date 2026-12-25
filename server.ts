import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "2mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "memorAn" });
});

interface GenerateWishRequest {
  personName?: string;
  relation?: string;
  group?: string;
  gender?: string;
  ageTurning?: number | null;
  notes?: string;
  commPreference?: string;
  category?: string;
  subTheme?: string;
  tone?: string;
  length?: "court" | "moyen" | "long";
  emotionLevel?: number;
  customTheme?: string;
  language?: "fr" | "en";
  refinement?: "initial" | "regenerate" | "touching" | "spiritual" | "elegant" | "shorten";
  previousMessage?: string;
}

const LENGTH_GUIDES_FR: Record<string, string> = {
  court: "2 à 3 phrases courtes et percutantes, idéales pour WhatsApp ou SMS (max 45 mots).",
  moyen: "Un paragraphe chaleureux et équilibré (4 à 6 phrases, environ 70 à 100 mots).",
  long: "Deux paragraphes riches, élégants et sincères (120 à 180 mots).",
};

const LENGTH_GUIDES_EN: Record<string, string> = {
  court: "2 to 3 crisp, heartfelt sentences ideal for WhatsApp or SMS (max 45 words).",
  moyen: "One warm, balanced paragraph (4 to 6 sentences, roughly 70 to 100 words).",
  long: "Two rich, sincere, elegant paragraphs (120 to 180 words).",
};

app.post("/api/inspiration/generate", async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "La clé API Gemini n'est pas configurée sur le serveur.",
      });
      return;
    }

    const body = (req.body || {}) as GenerateWishRequest;
    const lang = body.language === "en" ? "en" : "fr";
    const lengthKey = body.length === "court" || body.length === "long" ? body.length : "moyen";
    const emotion = Math.min(5, Math.max(1, Number(body.emotionLevel ?? 3)));
    const refinement = body.refinement || "initial";

    const safeStr = (val: unknown, max: number): string =>
      typeof val === "string" ? val.trim().slice(0, max) : "";

    const personName = safeStr(body.personName, 100) || (lang === "en" ? "this special person" : "cette personne chère");
    const relation = safeStr(body.relation, 80);
    const group = safeStr(body.group, 40);
    const gender = safeStr(body.gender, 20);
    const notes = safeStr(body.notes, 400);
    const category = safeStr(body.category, 80) || (lang === "en" ? "Love and affection" : "Amour et affection");
    const subTheme = safeStr(body.subTheme, 80);
    const tone = safeStr(body.tone, 60) || (lang === "en" ? "Warm" : "Chaleureux");
    const customTheme = safeStr(body.customTheme, 200);
    const previousMessage = safeStr(body.previousMessage, 2000);
    const ageTurning =
      typeof body.ageTurning === "number" && body.ageTurning > 0 && body.ageTurning < 130
        ? Math.floor(body.ageTurning)
        : null;

    const systemInstruction =
      lang === "en"
        ? `You are the poetic editorial writer for memorAn ("Dates pass. Memories stay."). Write a single original, natural, deeply human birthday or celebration wish ready to send. Never wrap the response in quotes, never add markdown headings, never include preamble or commentary — return ONLY the message text itself.`
        : `Tu es la plume éditoriale et sensible de memorAn (« Les dates passent. Les souvenirs restent. »). Rédige un seul message d'anniversaire ou de vœux original, naturel, sincère, élégant et jamais répétitif ni cliché. N'ajoute aucun guillemet autour du texte, aucun titre markdown, aucune introduction ni explication — renvoie UNIQUEMENT le texte du message prêt à être relu et envoyé.`;

    const contextLines = [
      `${lang === "en" ? "Recipient" : "Destinataire"}: ${personName}`,
      relation ? `${lang === "en" ? "Relationship" : "Relation"}: ${relation}` : "",
      group ? `${lang === "en" ? "Circle" : "Cercle"}: ${group}` : "",
      gender ? `${lang === "en" ? "Gender (for natural grammar)" : "Genre (pour les accords)"}: ${gender}` : "",
      ageTurning ? `${lang === "en" ? "Age turning" : "Âge célébré"}: ${ageTurning}` : "",
      notes ? `${lang === "en" ? "Personal notes to weave in subtly" : "Notes personnelles à intégrer avec tact"}: ${notes}` : "",
      `${lang === "en" ? "Category" : "Catégorie"}: ${category}`,
      subTheme ? `${lang === "en" ? "Sub-theme" : "Sous-thème"}: ${subTheme}` : "",
      `${lang === "en" ? "Tone" : "Ton"}: ${tone}`,
      `${lang === "en" ? "Emotional intensity" : "Degré d'émotion"}: ${emotion}/5`,
      `${lang === "en" ? "Target length" : "Longueur souhaitée"}: ${
        lang === "en" ? LENGTH_GUIDES_EN[lengthKey] : LENGTH_GUIDES_FR[lengthKey]
      }`,
      customTheme ? `${lang === "en" ? "Main theme / wish" : "Thème principal"}: ${customTheme}` : "",
    ].filter(Boolean);

    let refinementInstruction = "";
    if (refinement === "touching") {
      refinementInstruction =
        lang === "en"
          ? `Rewrite the previous draft to make it noticeably more touching, tender, and emotionally resonant while keeping it natural and authentic:\n\n${previousMessage}`
          : `Réécris le brouillon suivant pour le rendre nettement plus touchant, tendre et sincère, sans jamais tomber dans la mièvrerie :\n\n${previousMessage}`;
    } else if (refinement === "spiritual") {
      refinementInstruction =
        lang === "en"
          ? `Rewrite the previous draft with a graceful, serene spiritual blessing tone (peace, protection, grace, longevity, health):\n\n${previousMessage}`
          : `Réécris le brouillon suivant dans une tonalité de bénédiction spirituelle lumineuse et apaisante (paix, protection divine, grâce, santé, faveur et longévité) :\n\n${previousMessage}`;
    } else if (refinement === "elegant") {
      refinementInstruction =
        lang === "en"
          ? `Rewrite the previous draft to elevate its literary elegance, poise, and refined vocabulary:\n\n${previousMessage}`
          : `Réécris le brouillon suivant avec un style plus élégant, sobre, raffiné et intemporel :\n\n${previousMessage}`;
    } else if (refinement === "shorten") {
      refinementInstruction =
        lang === "en"
          ? `Shorten the previous draft into a crisp, memorable 2-sentence message ideal for WhatsApp or SMS:\n\n${previousMessage}`
          : `Raccourcis le brouillon suivant en 2 phrases courtes, lumineuses et mémorables, parfaites pour WhatsApp ou SMS :\n\n${previousMessage}`;
    } else if (refinement === "regenerate" && previousMessage) {
      refinementInstruction =
        lang === "en"
          ? `Write a completely different and fresh alternative (new opening, new phrasing, new imagery) distinct from this previous message:\n\n${previousMessage}`
          : `Propose une version entièrement nouvelle et différente (nouvelle ouverture, nouvelles tournures, nouvelle image) distincte de ce précédent message :\n\n${previousMessage}`;
    }

    const prompt = [
      contextLines.join("\n"),
      refinementInstruction,
    ]
      .filter(Boolean)
      .join("\n\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: "low",
      },
      store: false,
    });

    const generatedText = (interaction.output_text || "").trim();
    if (!generatedText) {
      res.status(502).json({
        error: lang === "en" ? "Empty response returned by the generator." : "Le générateur n'a renvoyé aucun texte. Veuillez réessayer.",
      });
      return;
    }

    res.json({
      message: generatedText,
      isDraft: true,
    });
  } catch (error) {
    console.error("Error generating inspiration message:", error);
    const errMsg = error instanceof Error ? error.message : String(error);
    if (errMsg.includes("PERMISSION_DENIED") || errMsg.includes("API_KEY_INVALID")) {
      res.status(403).json({
        error: "Vérifiez la clé API Gemini dans le panneau Settings > Secrets.",
      });
      return;
    }
    if (errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("429")) {
      res.status(429).json({
        error: "Quota momentanément atteint. Merci de réessayer dans quelques instants.",
      });
      return;
    }
    res.status(500).json({
      error: "Impossible de générer le message pour le moment. Merci de réessayer.",
    });
  }
});

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: "spa",
    });
    // Vite 8 injects /@vite/client unconditionally even with hmr: false / ws: false,
    // which attempts a dead WebSocket to port 24678 behind reverse proxies.
    app.get("/@vite/client", async (_req: Request, res: Response, next) => {
      try {
        const transformed = await vite.transformRequest("/@vite/client");
        if (!transformed?.code) {
          next();
          return;
        }
        const patched = transformed.code
          .replace(/await\s+wsTransport\.connect\([^)]*\);?/g, "/* HMR WebSocket disabled in preview */ return;")
          .replace(/await\s+wsTransport\.disconnect\(\);?/g, "return;")
          .replace(/wsTransport\.send\([^)]*\);?/g, "return;");
        res.setHeader("Content-Type", "application/javascript");
        res.setHeader("Cache-Control", "no-cache");
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname);
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (base === "manifest.webmanifest") {
            res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
            res.setHeader("Cache-Control", "no-cache");
          } else if (base === "sw.js" || base === "index.html") {
            res.setHeader("Cache-Control", "no-cache");
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else {
            res.setHeader("Cache-Control", "public, max-age=86400");
          }
        },
      })
    );
    app.get("/api/*", (_req: Request, res: Response) => {
      res.status(404).json({ error: "API route not found" });
    });
    app.get("*", (_req: Request, res: Response) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`memorAn server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start memorAn server:", err);
  process.exit(1);
});
