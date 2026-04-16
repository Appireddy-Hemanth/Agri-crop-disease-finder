// API utility — all AI calls go through backend (no API keys in browser)
import { analyzeCropImage, checkBackendStatus as _checkBackendStatus } from './services/geminiService';
import { analyzeImageWithDeepLearning } from './services/deepLearningAnalyzer';
import { analyzeImageLocally } from './services/localImageAnalyzer';
import { getFullRecommendation } from './services/diseaseMatchingService';
import { diseases, treatments, fertilizers } from './mockData';

// Re-export gemini service functions so pages can import from ../api
export const checkBackendStatus = _checkBackendStatus;

const SEVERITY_SCORE = { Mild: 1, Moderate: 2, Severe: 3 };

// Analyze image using Gemini AI + local knowledge base matching
// Falls back to deep-learning model, then local computer-vision analysis.
export async function analyzeImage(file, options = {}) {
  const { part = 'leaf' } = options;
  // Compress image more aggressively to save API quota (800px, 0.5 quality)
  const compressed = await compressImage(file, 800, 0.5);
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(compressed);
  });

  console.log('[analyzeImage] Image compressed. Calling Gemini AI...');

  // Get user's selected language for AI response
  const lang = localStorage.getItem('agrivision-lang') || 'en';

  try {
    // Call Gemini AI for prediction
    const prediction = await analyzeCropImage(base64, 3, lang);
    console.log('[analyzeImage] AI prediction:', prediction);

    // Match against local knowledge base for treatment/fertilizer info
    const kbMatch = getFullRecommendation(prediction.crop_name, prediction.disease_name);
    console.log('[analyzeImage] KB match:', kbMatch);

    if (!prediction.affected_parts || prediction.affected_parts.length === 0) {
      prediction.affected_parts = [part];
    }

    return { prediction, kbMatch, usedFallback: false };
  } catch (err) {
    console.warn('[analyzeImage] Gemini failed, trying deep learning fallback:', err.message);

    try {
      const prediction = await analyzeImageWithDeepLearning(file);
      if (!prediction) throw new Error('Deep learning prediction failed');

      const kbMatch = getFullRecommendation(prediction.crop_name, prediction.disease_name);
      console.log('[analyzeImage] Deep learning prediction:', prediction);

      if (!prediction.affected_parts || prediction.affected_parts.length === 0) {
        prediction.affected_parts = [part];
      }

      return { prediction, kbMatch, usedFallback: true };
    } catch (dlErr) {
      console.warn('[analyzeImage] Deep learning failed, using local image analysis:', dlErr.message);

      // Fallback: run real client-side color/texture analysis on the image
      const prediction = await analyzeImageLocally(file);
      if (!prediction) throw new Error('Image analysis failed');

      const kbMatch = getFullRecommendation(prediction.crop_name, prediction.disease_name);
      console.log('[analyzeImage] Local analysis prediction:', prediction);

      if (!prediction.affected_parts || prediction.affected_parts.length === 0) {
        prediction.affected_parts = [part];
      }

      return { prediction, kbMatch, usedFallback: true };
    }
  }
}

function uniqStrings(arr = []) {
  return [...new Set(arr.filter(Boolean).map((x) => String(x).trim()).filter(Boolean))];
}

function getPredictionScore(prediction) {
  const confidence = Number(prediction?.confidence || 0);
  const severityWeight = (SEVERITY_SCORE[prediction?.severity] || 1) * 12;
  const healthyPenalty = prediction?.is_healthy ? -10 : 0;
  return confidence + severityWeight + healthyPenalty;
}

function aggregatePartResults(partResults) {
  const valid = partResults.filter((r) => r?.prediction);
  if (valid.length === 0) throw new Error('No valid part predictions generated');

  const ranked = [...valid].sort((a, b) => getPredictionScore(b.prediction) - getPredictionScore(a.prediction));
  const best = ranked[0].prediction;

  const affectedParts = uniqStrings(
    valid.flatMap((r) => {
      const explicit = r.prediction.affected_parts || [];
      if (explicit.length > 0) return explicit;
      return [r.part];
    })
  );

  const symptoms = uniqStrings(valid.flatMap((r) => r.prediction.symptoms_observed || [])).slice(0, 8);
  const actions = uniqStrings(valid.flatMap((r) => r.prediction.recommended_actions || [])).slice(0, 8);

  const avgConfidence = Math.round(
    valid.reduce((sum, r) => sum + Number(r.prediction.confidence || 0), 0) / valid.length
  );

  const anyDisease = valid.some((r) => !r.prediction.is_healthy);
  const merged = {
    ...best,
    confidence: Math.max(best.confidence || 0, avgConfidence),
    symptoms_observed: symptoms.length > 0 ? symptoms : best.symptoms_observed || [],
    recommended_actions: actions.length > 0 ? actions : best.recommended_actions || [],
    affected_parts: affectedParts.length > 0 ? affectedParts : ['leaf'],
    is_healthy: !anyDisease,
    _partPredictions: valid.map((r) => ({
      part: r.part,
      crop_name: r.prediction.crop_name,
      disease_name: r.prediction.disease_name,
      severity: r.prediction.severity,
      confidence: r.prediction.confidence,
      is_healthy: r.prediction.is_healthy,
    })),
  };

  if (merged.is_healthy) {
    merged.disease_name = 'Healthy';
    merged.severity = 'Mild';
  }

  return merged;
}

export async function analyzeImageSet(filesByPart = {}) {
  const entries = Object.entries(filesByPart).filter(([, v]) => v?.file);
  if (entries.length === 0) throw new Error('No images provided for analysis');

  const partResults = [];
  let usedFallback = false;

  for (const [part, payload] of entries) {
    const result = await analyzeImage(payload.file, { part });
    partResults.push({
      part,
      prediction: result.prediction,
      kbMatch: result.kbMatch,
    });
    usedFallback = usedFallback || !!result.usedFallback;
  }

  const prediction = aggregatePartResults(partResults);
  const kbMatch = getFullRecommendation(prediction.crop_name, prediction.disease_name);

  return {
    prediction,
    kbMatch,
    usedFallback,
    partPredictions: prediction._partPredictions || [],
  };
}

// Compress image to max dimension and quality to reduce base64 payload
function compressImage(file, maxDim = 1024, quality = 0.7) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => {
        resolve(blob || file);
      }, 'image/jpeg', quality);
    };
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
}

// Return mock disease data for Result page demo
export function detectDisease() {
  return {
    ...diseases[0],
    disease_id: diseases[0].id,
    severity: 'Moderate',
    confidence: 92,
  };
}

// Fetch treatment and fertilizer by disease_id
export function getTreatmentByDiseaseId(diseaseId) {
  return treatments.find((t) => t.disease_id === diseaseId);
}

export function getFertilizerByDiseaseId(diseaseId) {
  return fertilizers.find((f) => f.disease_id === diseaseId);
}
