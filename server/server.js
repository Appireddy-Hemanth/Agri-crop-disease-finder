import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// ── Config ──────────────────────────────────────────────────────────
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODELS = ['gemini-2.0-flash-lite', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];

function getApiKeys() {
    // Support multiple comma-separated keys
    const raw = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '';
    return raw.split(',').map(k => k.trim()).filter(Boolean);
}

let activeKeyIndex = 0;
let activeModel = MODELS[0];

// ── Middleware ───────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '20mb' }));

// Serve static frontend build in production
const distPath = join(__dirname, '..', 'dist');
app.use(express.static(distPath));

// ── Health / status ─────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    const keys = getApiKeys();
    res.json({
        status: 'ok',
        hasApiKey: keys.length > 0,
        keyCount: keys.length,
        activeModel,
    });
});

// ── Analyze crop image ──────────────────────────────────────────────
app.post('/api/analyze', async (req, res) => {
    try {
        const { imageBase64, language = 'en' } = req.body;
        if (!imageBase64) return res.status(400).json({ error: 'imageBase64 is required' });

        const keys = getApiKeys();
        if (keys.length === 0) return res.status(500).json({ error: 'Server has no Gemini API key configured' });

        const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        const mimeMatch = imageBase64.match(/data:(image\/\w+);/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

        const LANG_NAMES = {
            en: 'English (use simple, easy words)', hi: 'Hindi (हिन्दी)', te: 'Telugu (తెలుగు)',
            ta: 'Tamil (தமிழ்)', kn: 'Kannada (ಕನ್ನಡ)', ml: 'Malayalam (മലയാളം)',
            mr: 'Marathi (मराठी)', bn: 'Bengali (বাংলা)', gu: 'Gujarati (ગુજરાતી)',
            pa: 'Punjabi (ਪੰਜਾਬੀ)', or: 'Odia (ଓଡ଼ିଆ)',
        };
        const langName = LANG_NAMES[language] || 'English (use simple, easy words)';

        const prompt = `You are an expert plant pathologist. Analyze this crop/plant image for diseases. Respond in ${langName}.

Reply ONLY with valid JSON (no markdown/code blocks):
{
  "crop_name": "crop name",
  "disease_name": "disease or Healthy",
  "severity": "Mild/Moderate/Severe",
  "confidence": 85,
  "symptoms_observed": ["symptom1", "symptom2"],
  "affected_parts": ["leaf"],
  "favorable_conditions": "conditions",
  "recommended_actions": ["action1", "action2"],
  "is_healthy": false,
  "treatment": {
    "pesticide_name": "pesticide + concentration",
    "active_ingredient": "chemical",
    "dosage": "per litre",
    "spray_frequency": "frequency",
    "duration": "duration",
    "safety_waiting_period": "days before harvest",
    "precautions": ["precaution1", "precaution2", "precaution3"],
    "estimated_cost": "cost per acre INR"
  },
  "fertilizer": {
    "fertilizer_name": "fertilizer",
    "nutrient_type": "NPK type",
    "organic_option": "organic alternative",
    "soil_correction_suggestion": "soil fix"
  }
}
If healthy: set treatment to null but give fertilizer advice. If not a plant: set crop_name to "Unknown", confidence to 0, treatment and fertilizer to null.`;

        const body = {
            contents: [{
                parts: [
                    { text: prompt },
                    { inline_data: { mime_type: mimeType, data: base64Data } }
                ]
            }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 2048 }
        };

        const result = await callGemini(body, keys);
        res.json(result);
    } catch (err) {
        console.error('[/api/analyze]', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ── Chat with AI ────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
    try {
        const { message, history = [] } = req.body;
        if (!message) return res.status(400).json({ error: 'message is required' });

        const keys = getApiKeys();
        if (keys.length === 0) return res.status(500).json({ error: 'Server has no Gemini API key configured' });

        const systemPrompt = `You are AgriBot, an expert AI assistant for Indian farmers. You specialize in crop diseases, pesticide recommendations, fertilizer advice, and farming best practices. Keep responses concise (2-3 sentences max). Use emojis. Focus on practical, actionable advice relevant to Indian agriculture.`;

        const contents = [
            { role: 'user', parts: [{ text: systemPrompt }] },
            { role: 'model', parts: [{ text: 'I understand. I am AgriBot, ready to help with crop diseases and farming advice! 🌾' }] },
            ...history.map(m => ({
                role: m.from === 'user' ? 'user' : 'model',
                parts: [{ text: m.text }]
            })),
            { role: 'user', parts: [{ text: message }] }
        ];

        const body = {
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 256 }
        };

        const result = await callGeminiRaw(body, keys);
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text || null;
        res.json({ reply: text });
    } catch (err) {
        console.error('[/api/chat]', err.message);
        res.status(500).json({ error: err.message, reply: null });
    }
});

// ── Encyclopedia disease info ───────────────────────────────────────
app.post('/api/encyclopedia', async (req, res) => {
    try {
        const { crop, disease } = req.body;
        if (!crop || !disease) return res.status(400).json({ error: 'crop and disease are required' });

        const keys = getApiKeys();
        if (keys.length === 0) return res.status(500).json({ error: 'Server has no Gemini API key configured' });

        const prompt = `You are an agricultural plant pathologist. Give detailed info about "${disease}" disease in "${crop}" crop. 
Return ONLY a valid JSON object (no markdown, no code block):
{
  "disease": "${disease}",
  "crop": "${crop}",
  "scientificName": "pathogen scientific name",
  "type": "Fungal/Bacterial/Viral/Nematode",
  "description": "2-3 sentence description",
  "symptoms": ["symptom1", "symptom2", "symptom3", "symptom4"],
  "causes": ["cause1", "cause2"],
  "favorableConditions": "conditions that favor this disease",
  "treatment": ["treatment step 1", "treatment step 2", "treatment step 3"],
  "prevention": ["prevention 1", "prevention 2", "prevention 3"],
  "severity": "Low/Medium/High"
}`;

        const body = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
        };

        const result = await callGemini(body, keys);
        res.json(result);
    } catch (err) {
        console.error('[/api/encyclopedia]', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ── Shared Gemini caller (returns parsed JSON from AI) ──────────────
async function callGemini(body, keys) {
    const raw = await callGeminiRaw(body, keys);
    const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Clean markdown fences
    let cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in AI response');

    return JSON.parse(jsonMatch[0]);
}

async function callGeminiRaw(body, keys) {
    const keyCount = keys.length;

    for (let ki = 0; ki < keyCount; ki++) {
        const currentKey = keys[(activeKeyIndex + ki) % keyCount];
        const modelsToTry = [activeModel, ...MODELS.filter(m => m !== activeModel)];

        for (const model of modelsToTry) {
            console.log(`[Gemini] key #${((activeKeyIndex + ki) % keyCount) + 1}, model: ${model}`);
            const url = `${GEMINI_BASE}/${model}:generateContent?key=${currentKey}`;

            let fetchRes;
            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 20000);
                fetchRes = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body),
                    signal: controller.signal,
                });
                clearTimeout(timeout);
            } catch (fetchErr) {
                console.warn(`[Gemini] Network error for ${model}:`, fetchErr.message);
                continue;
            }

            if (fetchRes.ok) {
                activeModel = model;
                activeKeyIndex = (activeKeyIndex + ki) % keyCount;
                return await fetchRes.json();
            }

            if (fetchRes.status === 429) {
                console.warn(`[Gemini] ${model} rate limited, trying next key...`);
                break; // next key
            }
            if (fetchRes.status === 403 || fetchRes.status === 404) {
                continue; // next model
            }

            const err = await fetchRes.json().catch(() => ({}));
            throw new Error(err?.error?.message || `Gemini API error ${fetchRes.status}`);
        }
    }
    throw new Error('All Gemini API keys are rate-limited. Please try again shortly.');
}

// ── SPA fallback ────────────────────────────────────────────────────
app.get('/{*splat}', (_req, res) => {
    res.sendFile(join(distPath, 'index.html'));
});

app.listen(PORT, () => {
    const keys = getApiKeys();
    console.log(`\n🌾 AgriVision server running on http://localhost:${PORT}`);
    console.log(`   Gemini API keys loaded: ${keys.length}`);
    if (keys.length === 0) {
        console.warn('   ⚠️  No GEMINI_API_KEY set! Add it to server/.env');
    }
    console.log('');
});
