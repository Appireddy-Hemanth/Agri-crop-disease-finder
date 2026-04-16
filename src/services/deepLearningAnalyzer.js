/*
 * Deep Learning Analyzer
 * Uses MobileNet (TensorFlow.js) for client-side inference as a no-key fallback.
 */

let modelPromise;

async function getModel() {
    if (!modelPromise) {
        modelPromise = (async () => {
            const mobilenet = await import('@tensorflow-models/mobilenet');
            await import('@tensorflow/tfjs');
            return mobilenet.load({ version: 2, alpha: 1.0 });
        })();
    }
    return modelPromise;
}

function fileToImage(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
    });
}

function detectCropFromLabels(labels) {
    const joined = labels.join(' ').toLowerCase();

    if (/(corn|maize)/.test(joined)) return 'Maize';
    if (/wheat/.test(joined)) return 'Wheat';
    if (/rice|paddy/.test(joined)) return 'Rice';
    if (/cotton/.test(joined)) return 'Cotton';
    if (/tomato/.test(joined)) return 'Tomato';
    if (/potato/.test(joined)) return 'Potato';
    if (/apple/.test(joined)) return 'Apple';
    if (/grape/.test(joined)) return 'Grape';
    if (/banana/.test(joined)) return 'Banana';
    if (/mango/.test(joined)) return 'Mango';
    if (/pepper|chili|chilli/.test(joined)) return 'Chilli';

    return 'Unknown';
}

function detectDiseaseFromLabels(labels) {
    const joined = labels.join(' ').toLowerCase();

    if (/(fungus|mold|mildew|rust|blight|scab|spot)/.test(joined)) {
        return {
            name: 'Possible Fungal Disease',
            severity: 'Moderate',
            conditions: 'Warm and humid weather often increases fungal pressure.',
            actions: [
                'Remove heavily infected plant parts.',
                'Avoid overhead irrigation and improve field airflow.',
                'Apply a crop-appropriate fungicide after local agronomy confirmation.',
            ],
            symptoms: ['Leaf lesions or blight-like regions', 'Discoloration and patching'],
        };
    }

    if (/(wilt|rot|canker)/.test(joined)) {
        return {
            name: 'Possible Bacterial/Fungal Wilt-Rot',
            severity: 'Severe',
            conditions: 'Poor drainage and persistent moisture can accelerate spread.',
            actions: [
                'Improve drainage and reduce standing water.',
                'Remove infected plants to limit spread.',
                'Seek local lab confirmation for targeted treatment.',
            ],
            symptoms: ['Wilting', 'Stem or root decay signs'],
        };
    }

    if (/(leaf|plant|flower|fruit)/.test(joined)) {
        return {
            name: 'Likely Healthy or Early-Stage Stress',
            severity: 'Mild',
            conditions: 'Monitor for changes over the next 48 hours.',
            actions: [
                'Continue regular scouting and monitor progression.',
                'Maintain balanced nutrition and irrigation.',
                'Re-scan with a clearer close-up if symptoms progress.',
            ],
            symptoms: ['No major disease markers from DL model'],
        };
    }

    return {
        name: 'Unknown',
        severity: 'Moderate',
        conditions: 'Insufficient visual confidence for disease pattern detection.',
        actions: [
            'Capture a sharper image with natural light.',
            'Include close-up of symptomatic areas.',
            'Use agronomist verification for treatment decisions.',
        ],
        symptoms: ['Unable to classify disease pattern confidently'],
    };
}

export async function analyzeImageWithDeepLearning(file) {
    const model = await getModel();
    const img = await fileToImage(file);

    try {
        const predictions = await model.classify(img, 5);
        const labels = predictions.map((p) => p.className);
        const topScore = Math.max(...predictions.map((p) => p.probability), 0);

        const crop = detectCropFromLabels(labels);
        const diseaseGuess = detectDiseaseFromLabels(labels);
        const confidence = Math.max(40, Math.min(99, Math.round(topScore * 100)));

        return {
            crop_name: crop,
            disease_name: diseaseGuess.name,
            severity: diseaseGuess.severity,
            confidence,
            symptoms_observed: diseaseGuess.symptoms,
            affected_parts: ['leaf'],
            favorable_conditions: diseaseGuess.conditions,
            recommended_actions: diseaseGuess.actions,
            is_healthy: diseaseGuess.name.includes('Healthy'),
            treatment: diseaseGuess.name.includes('Healthy') ? null : {
                pesticide_name: 'Confirm after local agronomy review',
                active_ingredient: 'Not inferred directly from image',
                dosage: 'Use label recommendation only',
                spray_frequency: 'As advised by local extension officer',
                duration: 'Based on disease confirmation',
                safety_waiting_period: 'Follow product PHI label strictly',
                precautions: [
                    'Wear PPE during spray.',
                    'Do not exceed label dosage.',
                    'Avoid spraying during windy conditions.',
                ],
                estimated_cost: 'Varies by crop and product',
            },
            fertilizer: {
                fertilizer_name: 'Balanced NPK',
                nutrient_type: 'Site-specific recommendation',
                organic_option: 'Compost + neem cake',
                soil_correction_suggestion: 'Use soil-test based nutrient correction',
            },
            _fallback: true,
            _source: 'deep-learning-mobilenet',
            _topLabels: labels,
        };
    } finally {
        URL.revokeObjectURL(img.src);
    }
}
