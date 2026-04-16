// Disease Matching Service - matches AI predictions to local knowledge base
import { diseases, treatments, fertilizers } from '../mockData';

function similarity(a, b) {
    if (!a || !b) return 0;
    a = a.toLowerCase().trim();
    b = b.toLowerCase().trim();
    if (a === b) return 1;
    if (a.includes(b) || b.includes(a)) return 0.8;

    // Simple word overlap scoring
    const wordsA = a.split(/\s+/);
    const wordsB = b.split(/\s+/);
    let matches = 0;
    for (const w of wordsA) {
        if (w.length > 2 && wordsB.some(wb => wb.includes(w) || w.includes(wb))) matches++;
    }
    return matches / Math.max(wordsA.length, wordsB.length);
}

export function matchDisease(cropName, diseaseName) {
    if (!cropName || !diseaseName) return null;

    let bestMatch = null;
    let bestScore = 0;

    for (const d of diseases) {
        const cropScore = similarity(d.crop_name, cropName);
        const diseaseScore = similarity(d.disease_name, diseaseName);
        const combined = cropScore * 0.3 + diseaseScore * 0.7;

        if (combined > bestScore && combined > 0.3) {
            bestScore = combined;
            bestMatch = d;
        }
    }
    return bestMatch;
}

export function getTreatmentForDisease(diseaseId) {
    return treatments.find(t => t.disease_id === diseaseId) || null;
}

export function getFertilizerForDisease(diseaseId) {
    return fertilizers.find(f => f.disease_id === diseaseId) || null;
}

export function getFullRecommendation(cropName, diseaseName) {
    const disease = matchDisease(cropName, diseaseName);
    if (!disease) return null;

    return {
        disease,
        treatment: getTreatmentForDisease(disease.id),
        fertilizer: getFertilizerForDisease(disease.id),
        matchScore: 1
    };
}
