/**
 * Indian Government Agricultural Scheme Finder
 * Maps crops, states, and conditions to relevant government schemes.
 */

const SCHEMES = [
    {
        id: 'pmkisan',
        name: 'PM-KISAN',
        fullName: 'Pradhan Mantri Kisan Samman Nidhi',
        description: 'Direct income support of ₹6,000/year to farmer families in 3 equal installments.',
        eligibility: 'All land-holding farmer families with cultivable land.',
        benefit: '₹6,000 per year',
        website: 'https://pmkisan.gov.in',
        category: 'income',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'pmfby',
        name: 'PMFBY',
        fullName: 'Pradhan Mantri Fasal Bima Yojana',
        description: 'Crop insurance scheme covering losses from natural calamities, pests, and diseases.',
        eligibility: 'All farmers growing notified crops in notified areas.',
        benefit: 'Premium: 2% Kharif, 1.5% Rabi, 5% Commercial. Full claim on crop loss.',
        website: 'https://pmfby.gov.in',
        category: 'insurance',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'shc',
        name: 'Soil Health Card',
        fullName: 'Soil Health Card Scheme',
        description: 'Free soil testing and health card with crop-wise fertilizer recommendations.',
        eligibility: 'All farmers can get their soil tested for free.',
        benefit: 'Free soil testing + personalized fertilizer advice',
        website: 'https://soilhealth.dac.gov.in',
        category: 'advisory',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'pkvy',
        name: 'PKVY',
        fullName: 'Paramparagat Krishi Vikas Yojana',
        description: 'Promotes organic farming through cluster approach. Financial assistance for organic inputs.',
        eligibility: 'Farmers willing to adopt organic farming in clusters of 50 acres.',
        benefit: '₹50,000 per hectare over 3 years',
        website: 'https://pgsindia-ncof.gov.in/pkvy',
        category: 'organic',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'nmsa',
        name: 'NMSA',
        fullName: 'National Mission for Sustainable Agriculture',
        description: 'Promotes sustainable farming through water use efficiency, soil health, and climate adaptation.',
        eligibility: 'All farmers, priority to rainfed areas.',
        benefit: 'Subsidies on micro-irrigation, soil amendments, climate-resilient seeds',
        website: 'https://nmsa.dac.gov.in',
        category: 'sustainability',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'kcc',
        name: 'KCC',
        fullName: 'Kisan Credit Card',
        description: 'Short-term credit for crop production, post-harvest, and farm maintenance at subsidized interest.',
        eligibility: 'All farmers, sharecroppers, tenant farmers, and SHGs.',
        benefit: 'Loan up to ₹3 lakh at 4% interest (with subsidy)',
        website: 'https://www.pmkisan.gov.in/KCC.aspx',
        category: 'credit',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'midh',
        name: 'MIDH',
        fullName: 'Mission for Integrated Development of Horticulture',
        description: 'Supports horticulture crops — fruits, vegetables, spices, flowers, medicinal plants.',
        eligibility: 'Farmers growing horticultural crops.',
        benefit: 'Subsidies up to 50-85% on planting material, drip irrigation, cold storage',
        website: 'https://midh.gov.in',
        category: 'horticulture',
        crops: ['tomato', 'potato', 'grape', 'apple', 'mango', 'banana', 'onion', 'chilli', 'turmeric', 'ginger', 'citrus', 'guava', 'papaya', 'pomegranate'],
    },
    {
        id: 'rkvy',
        name: 'RKVY-RAFTAAR',
        fullName: 'Rashtriya Krishi Vikas Yojana',
        description: 'Incentivizes states to increase agricultural investment. Supports agri-infrastructure and innovation.',
        eligibility: 'State-level scheme — benefits reach farmers through state projects.',
        benefit: 'Infrastructure grants, agri-startups support up to ₹25 lakh',
        website: 'https://rkvy.nic.in',
        category: 'infrastructure',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'pmkmy',
        name: 'PM-KMY',
        fullName: 'Pradhan Mantri Kisan Maandhan Yojana',
        description: 'Pension scheme for small and marginal farmers. ₹3,000/month pension after age 60.',
        eligibility: 'Small & marginal farmers aged 18-40 with landholding up to 2 hectares.',
        benefit: '₹3,000/month pension after age 60',
        website: 'https://maandhan.in',
        category: 'pension',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'nfsm',
        name: 'NFSM',
        fullName: 'National Food Security Mission',
        description: 'Increases production of rice, wheat, pulses, coarse cereals, and commercial crops.',
        eligibility: 'Farmers growing food crops in identified districts.',
        benefit: 'Subsidized seeds, equipment, demo plots, and training',
        website: 'https://nfsm.gov.in',
        category: 'production',
        crops: ['rice', 'wheat', 'corn', 'maize', 'sorghum', 'millet', 'pulses', 'lentil', 'chickpea', 'soybean', 'mustard', 'groundnut', 'sugarcane', 'cotton', 'jute'],
    },
    {
        id: 'enam',
        name: 'e-NAM',
        fullName: 'Electronic National Agriculture Market',
        description: 'Online trading platform for agricultural commodities. Better price discovery for farmers.',
        eligibility: 'All farmers can register and sell produce on the portal.',
        benefit: 'Transparent pricing, wider market access, online payment',
        website: 'https://enam.gov.in',
        category: 'market',
        allCrops: true,
        allStates: true,
    },
    {
        id: 'pmksy',
        name: 'PMKSY',
        fullName: 'Pradhan Mantri Krishi Sinchayee Yojana',
        description: 'Per Drop More Crop — promotes micro-irrigation (drip, sprinkler) with subsidies.',
        eligibility: 'All farmers. Higher subsidy for small/marginal farmers.',
        benefit: '55-75% subsidy on drip/sprinkler irrigation systems',
        website: 'https://pmksy.gov.in',
        category: 'irrigation',
        allCrops: true,
        allStates: true,
    },
];

const CATEGORY_ICONS = {
    income: '💰',
    insurance: '🛡️',
    advisory: '📋',
    organic: '🌿',
    sustainability: '♻️',
    credit: '🏦',
    horticulture: '🍎',
    infrastructure: '🏗️',
    pension: '👴',
    production: '🌾',
    market: '🏪',
    irrigation: '💧',
};

const CATEGORY_COLORS = {
    income: { bg: 'bg-green-500/10', text: 'text-green-500', border: 'border-green-500/20' },
    insurance: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20' },
    advisory: { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500/20' },
    organic: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20' },
    sustainability: { bg: 'bg-teal-500/10', text: 'text-teal-500', border: 'border-teal-500/20' },
    credit: { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20' },
    horticulture: { bg: 'bg-pink-500/10', text: 'text-pink-500', border: 'border-pink-500/20' },
    infrastructure: { bg: 'bg-indigo-500/10', text: 'text-indigo-500', border: 'border-indigo-500/20' },
    pension: { bg: 'bg-orange-500/10', text: 'text-orange-500', border: 'border-orange-500/20' },
    production: { bg: 'bg-yellow-500/10', text: 'text-yellow-600', border: 'border-yellow-500/20' },
    market: { bg: 'bg-cyan-500/10', text: 'text-cyan-500', border: 'border-cyan-500/20' },
    irrigation: { bg: 'bg-sky-500/10', text: 'text-sky-500', border: 'border-sky-500/20' },
};

/**
 * Find relevant schemes based on crop name.
 * @param {string} cropName - The detected crop (e.g., "Tomato", "Rice")
 * @returns {Array} Matching government schemes sorted by relevance.
 */
export function findSchemes(cropName) {
    const crop = (cropName || '').toLowerCase().trim();

    return SCHEMES.filter(scheme => {
        if (scheme.allCrops) return true;
        if (scheme.crops) {
            return scheme.crops.some(c => crop.includes(c) || c.includes(crop));
        }
        return false;
    }).map(scheme => ({
        ...scheme,
        icon: CATEGORY_ICONS[scheme.category] || '📌',
        colors: CATEGORY_COLORS[scheme.category] || CATEGORY_COLORS.income,
    }));
}

export { SCHEMES, CATEGORY_ICONS, CATEGORY_COLORS };
