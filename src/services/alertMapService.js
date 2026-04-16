/**
 * Pest & Disease Alert Map Service
 * Crowdsourced disease outbreak data with geolocation.
 * Uses localStorage to simulate realtime crowdsourced reports.
 */

const STORAGE_KEY = 'agrivision-disease-alerts';

// Major Indian agricultural regions with coordinates
const REGIONS = [
    { id: 'r1', name: 'Punjab', lat: 31.1471, lng: 75.3412, state: 'Punjab' },
    { id: 'r2', name: 'Haryana', lat: 29.0588, lng: 76.0856, state: 'Haryana' },
    { id: 'r3', name: 'Western UP', lat: 28.5, lng: 78.5, state: 'Uttar Pradesh' },
    { id: 'r4', name: 'Eastern UP', lat: 26.5, lng: 82.5, state: 'Uttar Pradesh' },
    { id: 'r5', name: 'Maharashtra - Vidarbha', lat: 20.9, lng: 78.6, state: 'Maharashtra' },
    { id: 'r6', name: 'Maharashtra - Western', lat: 19.0, lng: 74.0, state: 'Maharashtra' },
    { id: 'r7', name: 'Andhra Pradesh - Coastal', lat: 16.5, lng: 80.5, state: 'Andhra Pradesh' },
    { id: 'r8', name: 'Tamil Nadu - Delta', lat: 10.8, lng: 79.7, state: 'Tamil Nadu' },
    { id: 'r9', name: 'Karnataka - Northern', lat: 15.8, lng: 75.7, state: 'Karnataka' },
    { id: 'r10', name: 'Kerala - Central', lat: 10.0, lng: 76.3, state: 'Kerala' },
    { id: 'r11', name: 'West Bengal - South', lat: 22.5, lng: 88.3, state: 'West Bengal' },
    { id: 'r12', name: 'Gujarat - Saurashtra', lat: 22.0, lng: 71.0, state: 'Gujarat' },
    { id: 'r13', name: 'Rajasthan - Eastern', lat: 26.0, lng: 75.5, state: 'Rajasthan' },
    { id: 'r14', name: 'Madhya Pradesh', lat: 23.5, lng: 77.5, state: 'Madhya Pradesh' },
    { id: 'r15', name: 'Bihar - North', lat: 26.0, lng: 85.5, state: 'Bihar' },
    { id: 'r16', name: 'Odisha - Coastal', lat: 20.2, lng: 85.8, state: 'Odisha' },
    { id: 'r17', name: 'Telangana', lat: 17.4, lng: 78.5, state: 'Telangana' },
    { id: 'r18', name: 'Himachal Pradesh', lat: 31.1, lng: 77.2, state: 'Himachal Pradesh' },
];

// Common disease outbreaks by season
const SEASONAL_DISEASES = {
    kharif: [ // Jun-Oct
        { disease: 'Rice Blast', crop: 'Rice', severity: 'high', regions: ['r1', 'r2', 'r3', 'r4', 'r15', 'r11'] },
        { disease: 'Brown Planthopper', crop: 'Rice', severity: 'critical', regions: ['r7', 'r8', 'r16'] },
        { disease: 'Cotton Bollworm', crop: 'Cotton', severity: 'high', regions: ['r5', 'r12', 'r2'] },
        { disease: 'Downy Mildew', crop: 'Grape', severity: 'medium', regions: ['r6'] },
        { disease: 'Bacterial Leaf Blight', crop: 'Rice', severity: 'medium', regions: ['r15', 'r4', 'r11'] },
        { disease: 'Tomato Late Blight', crop: 'Tomato', severity: 'high', regions: ['r9', 'r6', 'r14'] },
    ],
    rabi: [ // Nov-Mar
        { disease: 'Wheat Rust', crop: 'Wheat', severity: 'high', regions: ['r1', 'r2', 'r3', 'r13'] },
        { disease: 'Powdery Mildew', crop: 'Wheat', severity: 'medium', regions: ['r1', 'r14', 'r3'] },
        { disease: 'Mustard Aphid', crop: 'Mustard', severity: 'high', regions: ['r13', 'r3', 'r2'] },
        { disease: 'Potato Late Blight', crop: 'Potato', severity: 'critical', regions: ['r4', 'r3', 'r15', 'r11'] },
        { disease: 'Chickpea Wilt', crop: 'Chickpea', severity: 'medium', regions: ['r14', 'r5', 'r13'] },
        { disease: 'Apple Scab', crop: 'Apple', severity: 'high', regions: ['r18'] },
    ],
    zaid: [ // Mar-Jun
        { disease: 'Mango Anthracnose', crop: 'Mango', severity: 'high', regions: ['r7', 'r4', 'r5'] },
        { disease: 'Banana Sigatoka', crop: 'Banana', severity: 'medium', regions: ['r8', 'r10', 'r9'] },
        { disease: 'Whitefly Attack', crop: 'Vegetables', severity: 'high', regions: ['r1', 'r2', 'r12'] },
        { disease: 'Sunflower Downy Mildew', crop: 'Sunflower', severity: 'medium', regions: ['r9', 'r5'] },
    ],
};

function getCurrentSeason() {
    const month = new Date().getMonth() + 1;
    if (month >= 6 && month <= 10) return 'kharif';
    if (month >= 11 || month <= 2) return 'rabi';
    return 'zaid';
}

/** Generate realistic alert data based on current season + user reports */
export function getAlerts() {
    const season = getCurrentSeason();
    const seasonalAlerts = SEASONAL_DISEASES[season] || [];
    const userReports = getUserReports();

    // Build alerts from seasonal data
    const alerts = [];
    const today = new Date();

    seasonalAlerts.forEach((outbreak, idx) => {
        outbreak.regions.forEach(regionId => {
            const region = REGIONS.find(r => r.id === regionId);
            if (!region) return;

            // Deterministic "random" based on region + disease + day
            const seed = (regionId.charCodeAt(1) * 31 + idx * 7 + today.getDate()) % 100;
            const reportCount = 5 + (seed % 45);
            const daysAgo = seed % 7;

            alerts.push({
                id: `alert_${regionId}_${idx}`,
                disease: outbreak.disease,
                crop: outbreak.crop,
                severity: outbreak.severity,
                region: region.name,
                state: region.state,
                lat: region.lat + (seed % 10 - 5) * 0.05,
                lng: region.lng + (seed % 10 - 5) * 0.05,
                reportCount,
                lastReported: new Date(today.getTime() - daysAgo * 86400000).toISOString(),
                source: 'seasonal',
            });
        });
    });

    // Merge user reports
    userReports.forEach(report => {
        alerts.push({
            ...report,
            source: 'user',
        });
    });

    return alerts;
}

/** Get severity distribution for heatmap */
export function getSeverityStats() {
    const alerts = getAlerts();
    const stats = { critical: 0, high: 0, medium: 0, low: 0 };
    alerts.forEach(a => { stats[a.severity] = (stats[a.severity] || 0) + 1; });

    const byRegion = {};
    alerts.forEach(a => {
        if (!byRegion[a.state]) byRegion[a.state] = { alerts: 0, critical: 0, diseases: new Set() };
        byRegion[a.state].alerts++;
        if (a.severity === 'critical') byRegion[a.state].critical++;
        byRegion[a.state].diseases.add(a.disease);
    });

    // Convert sets to arrays
    Object.keys(byRegion).forEach(k => {
        byRegion[k].diseases = Array.from(byRegion[k].diseases);
    });

    return { stats, byRegion, total: alerts.length, season: getCurrentSeason() };
}

/** Submit a user report */
export function submitReport({ disease, crop, severity, lat, lng, region, state, description }) {
    const reports = getUserReports();
    reports.unshift({
        id: `report_${Date.now()}`,
        disease,
        crop,
        severity: severity || 'medium',
        lat: lat || 20.5,
        lng: lng || 78.9,
        region: region || 'Unknown',
        state: state || 'Unknown',
        description: description || '',
        reportCount: 1,
        lastReported: new Date().toISOString(),
    });
    if (reports.length > 50) reports.length = 50;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    window.dispatchEvent(new Event('alerts-updated'));
    return reports[0];
}

/** Get user-submitted reports */
export function getUserReports() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

/** Get alert regions for map display */
export function getRegions() {
    return REGIONS;
}

export { REGIONS, SEASONAL_DISEASES };
