// Gemini AI Service - now routes through backend server (no API keys in browser)

/**
 * Check if the backend server has a valid API key configured.
 */
export async function checkBackendStatus() {
    try {
        const res = await fetch('/api/health');
        if (!res.ok) return { connected: false, hasApiKey: false };
        const data = await res.json();
        return { connected: true, hasApiKey: data.hasApiKey, keyCount: data.keyCount, model: data.activeModel };
    } catch {
        return { connected: false, hasApiKey: false };
    }
}

/**
 * Analyze a crop image via backend -> Gemini AI.
 * @param {string} imageBase64 - data URL or raw base64
 * @param {number} _retries - ignored (backend handles retries)
 * @param {string} language - language code
 * @returns parsed AI prediction object
 */
export async function analyzeCropImage(imageBase64, _retries = 3, language = 'en') {
    const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, language }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = err.error || 'Backend analysis failed';
        if (msg.includes('rate-limited') || msg.includes('429')) throw new Error('RATE_LIMITED');
        if (msg.includes('no Gemini API key')) throw new Error('NO_API_KEY');
        throw new Error(msg);
    }

    return await res.json();
}

/**
 * Chat with AgriBot via backend -> Gemini AI.
 * Returns null if unavailable (caller should use local fallback).
 */
export async function chatWithGemini(message, history = []) {
    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, history }),
        });

        if (!res.ok) return null;
        const data = await res.json();
        return data.reply || null;
    } catch {
        return null;
    }
}

/**
 * Fetch disease encyclopedia info via backend -> Gemini AI.
 * Returns null if unavailable.
 */
export async function fetchDiseaseInfoFromBackend(crop, disease) {
    try {
        const res = await fetch('/api/encyclopedia', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ crop, disease }),
        });

        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

// Legacy compatibility stubs - backend manages keys, these are no-ops
// so existing imports don't break.

export function getApiKey() { return '__backend__'; }
export function setApiKey() { }
export function testApiKey() { return checkBackendStatus().then(s => ({ success: s.connected && s.hasApiKey, model: s.model || 'backend' })); }
export function getAllApiKeys() { return ['__backend__']; }
export function setAllApiKeys() { }
export function addApiKey() { }
export function removeApiKey() { }
