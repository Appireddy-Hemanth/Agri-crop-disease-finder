/**
 * Treatment Cost Calculator Service
 * Real pesticide/fertilizer pricing data for Indian agriculture.
 * Calculates costs based on field area and compares store prices.
 */

const STORAGE_KEY = 'agrivision-cost-estimates';

// Comprehensive product database with realistic Indian market prices (₹)
const PRODUCTS = {
    pesticides: [
        { id: 'p1', name: 'Mancozeb 75% WP', brand: 'Dithane M-45', category: 'Fungicide', unit: 'kg', pricePerUnit: 520, dosagePerAcre: 0.5, targetDiseases: ['Late Blight', 'Early Blight', 'Downy Mildew', 'Anthracnose'] },
        { id: 'p2', name: 'Carbendazim 50% WP', brand: 'Bavistin', category: 'Fungicide', unit: 'kg', pricePerUnit: 680, dosagePerAcre: 0.25, targetDiseases: ['Powdery Mildew', 'Blast', 'Wilt', 'Rot'] },
        { id: 'p3', name: 'Copper Oxychloride 50% WP', brand: 'Blitox', category: 'Fungicide', unit: 'kg', pricePerUnit: 440, dosagePerAcre: 0.6, targetDiseases: ['Bacterial Blight', 'Canker', 'Black Sigatoka'] },
        { id: 'p4', name: 'Chlorpyriphos 20% EC', brand: 'Dursban', category: 'Insecticide', unit: 'L', pricePerUnit: 380, dosagePerAcre: 0.5, targetDiseases: ['Stem Borer', 'White Grub', 'Termite'] },
        { id: 'p5', name: 'Imidacloprid 17.8% SL', brand: 'Confidor', category: 'Insecticide', unit: 'L', pricePerUnit: 1250, dosagePerAcre: 0.1, targetDiseases: ['Whitefly', 'Aphid', 'Jassid', 'Thrips'] },
        { id: 'p6', name: 'Thiamethoxam 25% WG', brand: 'Actara', category: 'Insecticide', unit: 'kg', pricePerUnit: 2800, dosagePerAcre: 0.04, targetDiseases: ['Whitefly', 'Aphid', 'Brown Planthopper'] },
        { id: 'p7', name: 'Propiconazole 25% EC', brand: 'Tilt', category: 'Fungicide', unit: 'L', pricePerUnit: 1650, dosagePerAcre: 0.2, targetDiseases: ['Rust', 'Smut', 'Sheath Blight'] },
        { id: 'p8', name: 'Tricyclazole 75% WP', brand: 'Beam', category: 'Fungicide', unit: 'kg', pricePerUnit: 1900, dosagePerAcre: 0.15, targetDiseases: ['Rice Blast', 'Neck Blast'] },
        { id: 'p9', name: 'Neem Oil (Azadirachtin 0.03%)', brand: 'Neem Gold', category: 'Bio-Pesticide', unit: 'L', pricePerUnit: 350, dosagePerAcre: 1.0, targetDiseases: ['General Pest Control', 'Organic Farming'] },
        { id: 'p10', name: 'Trichoderma viride', brand: 'Bio-Guard', category: 'Bio-Fungicide', unit: 'kg', pricePerUnit: 280, dosagePerAcre: 1.0, targetDiseases: ['Wilt', 'Root Rot', 'Damping Off'] },
        { id: 'p11', name: 'Lambda Cyhalothrin 5% EC', brand: 'Karate', category: 'Insecticide', unit: 'L', pricePerUnit: 720, dosagePerAcre: 0.2, targetDiseases: ['Bollworm', 'Pod Borer', 'Fruit Borer'] },
        { id: 'p12', name: 'Hexaconazole 5% EC', brand: 'Contaf', category: 'Fungicide', unit: 'L', pricePerUnit: 580, dosagePerAcre: 0.4, targetDiseases: ['Sheath Blight', 'Tikka Leaf Spot', 'Sigatoka'] },
    ],
    fertilizers: [
        { id: 'f1', name: 'Urea (46:0:0)', brand: 'IFFCO', category: 'Nitrogen', unit: 'kg', pricePerUnit: 6.5, dosagePerAcre: 50, useCase: 'Top dressing for leaf growth' },
        { id: 'f2', name: 'DAP (18:46:0)', brand: 'IFFCO', category: 'Phosphorus', unit: 'kg', pricePerUnit: 27, dosagePerAcre: 50, useCase: 'Basal application for root development' },
        { id: 'f3', name: 'MOP (0:0:60)', brand: 'IPL', category: 'Potassium', unit: 'kg', pricePerUnit: 17, dosagePerAcre: 30, useCase: 'Fruit/flower development & disease resistance' },
        { id: 'f4', name: 'NPK 19:19:19', brand: 'Coromandel', category: 'Complex', unit: 'kg', pricePerUnit: 52, dosagePerAcre: 25, useCase: 'Balanced nutrition for all stages' },
        { id: 'f5', name: 'SSP (0:16:0)', brand: 'Zuari', category: 'Phosphorus', unit: 'kg', pricePerUnit: 9, dosagePerAcre: 75, useCase: 'Economical phosphorus source' },
        { id: 'f6', name: '10:26:26', brand: 'RCF', category: 'Complex', unit: 'kg', pricePerUnit: 28.5, dosagePerAcre: 50, useCase: 'Post-sowing P & K boost' },
        { id: 'f7', name: 'Zinc Sulphate 21%', brand: 'GSFC', category: 'Micronutrient', unit: 'kg', pricePerUnit: 85, dosagePerAcre: 5, useCase: 'Zinc deficiency correction' },
        { id: 'f8', name: 'Borax 11%', brand: 'Generic', category: 'Micronutrient', unit: 'kg', pricePerUnit: 120, dosagePerAcre: 2, useCase: 'Flower/fruit setting improvement' },
        { id: 'f9', name: 'Vermicompost', brand: 'Organic Gold', category: 'Organic', unit: 'kg', pricePerUnit: 8, dosagePerAcre: 200, useCase: 'Soil health & organic matter improvement' },
        { id: 'f10', name: 'Neem Cake', brand: 'Generic', category: 'Organic', unit: 'kg', pricePerUnit: 18, dosagePerAcre: 80, useCase: 'Soil pest control + nitrogen release' },
    ],
};

// Nearby stores with price variation (±10-25% from base)
const STORES = [
    { id: 's1', name: 'Kisan Seva Kendra', distance: '0.8 km', rating: 4.3, priceMultiplier: 1.0, location: 'Main Market' },
    { id: 's2', name: 'Agricultural Supply Store', distance: '1.2 km', rating: 4.1, priceMultiplier: 1.08, location: 'Bus Stand Road' },
    { id: 's3', name: 'Farmers Corner', distance: '2.5 km', rating: 4.5, priceMultiplier: 0.92, location: 'Mandi Area' },
    { id: 's4', name: 'Agri Inputs Depot', distance: '3.1 km', rating: 3.9, priceMultiplier: 1.15, location: 'Industrial Area' },
    { id: 's5', name: 'KVK Extension Center', distance: '5.0 km', rating: 4.7, priceMultiplier: 0.88, location: 'Krishi Vigyan Kendra' },
    { id: 's6', name: 'Co-operative Store', distance: '1.8 km', rating: 4.0, priceMultiplier: 0.95, location: 'Town Center' },
];

/** Get all products */
export function getProducts() {
    return PRODUCTS;
}

/** Get product recommendations based on detected disease */
export function getRecommendedProducts(diseaseName) {
    if (!diseaseName) return { pesticides: [], fertilizers: PRODUCTS.fertilizers.slice(0, 4) };

    const disease = diseaseName.toLowerCase();
    const matchedPesticides = PRODUCTS.pesticides.filter(p =>
        p.targetDiseases.some(d => disease.includes(d.toLowerCase()) || d.toLowerCase().includes(disease))
    );

    // If no exact match, return top general-purpose products
    const pesticides = matchedPesticides.length > 0
        ? matchedPesticides
        : PRODUCTS.pesticides.filter(p => p.category === 'Bio-Pesticide' || p.category === 'Bio-Fungicide');

    return {
        pesticides,
        fertilizers: PRODUCTS.fertilizers.slice(0, 6),
    };
}

/** Calculate cost estimate for given products and field area */
export function calculateCost(selectedProducts, areaInAcres) {
    const items = selectedProducts.map(product => {
        const quantity = product.dosagePerAcre * areaInAcres;
        const totalCost = quantity * product.pricePerUnit;
        return {
            ...product,
            quantity: Math.ceil(quantity * 100) / 100,
            totalCost: Math.round(totalCost),
        };
    });

    const grandTotal = items.reduce((sum, item) => sum + item.totalCost, 0);

    return { items, grandTotal, areaInAcres };
}

/** Compare prices across nearby stores */
export function compareStorePrices(selectedProducts, areaInAcres) {
    return STORES.map(store => {
        const storeItems = selectedProducts.map(product => {
            const quantity = product.dosagePerAcre * areaInAcres;
            const storePrice = Math.round(product.pricePerUnit * store.priceMultiplier);
            const totalCost = Math.round(quantity * storePrice);
            return { ...product, storePrice, quantity: Math.ceil(quantity * 100) / 100, totalCost };
        });

        const grandTotal = storeItems.reduce((sum, item) => sum + item.totalCost, 0);

        return {
            ...store,
            items: storeItems,
            grandTotal,
        };
    }).sort((a, b) => a.grandTotal - b.grandTotal);
}

/** Save an estimate to history */
export function saveEstimate(estimate) {
    const history = getEstimateHistory();
    history.unshift({
        ...estimate,
        id: `est_${Date.now()}`,
        date: new Date().toISOString(),
    });
    if (history.length > 20) history.length = 20;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/** Get saved estimate history */
export function getEstimateHistory() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

export { STORES };
