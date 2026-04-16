import { useState, useCallback, useRef } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, ChevronRight, Leaf, Bug, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import { fetchDiseaseInfoFromBackend } from '../services/geminiService';

const CACHE_KEY = 'agrivision-encyclopedia';

// Common crop diseases organized by crop
const DISEASE_INDEX = [
    { crop: 'Tomato', diseases: ['Early Blight', 'Late Blight', 'Septoria Leaf Spot', 'Bacterial Spot', 'Leaf Mold', 'Yellow Leaf Curl Virus', 'Mosaic Virus'] },
    { crop: 'Rice', diseases: ['Blast', 'Brown Spot', 'Sheath Blight', 'Bacterial Leaf Blight', 'Tungro Virus'] },
    { crop: 'Wheat', diseases: ['Rust (Stripe)', 'Rust (Leaf)', 'Powdery Mildew', 'Karnal Bunt', 'Loose Smut'] },
    { crop: 'Potato', diseases: ['Late Blight', 'Early Blight', 'Black Scurf', 'Common Scab', 'Wart Disease'] },
    { crop: 'Corn/Maize', diseases: ['Northern Leaf Blight', 'Southern Leaf Blight', 'Gray Leaf Spot', 'Rust', 'Stalk Rot'] },
    { crop: 'Grape', diseases: ['Downy Mildew', 'Powdery Mildew', 'Black Rot', 'Anthracnose', 'Leaf Blight'] },
    { crop: 'Apple', diseases: ['Apple Scab', 'Cedar Apple Rust', 'Fire Blight', 'Powdery Mildew', 'Black Rot'] },
    { crop: 'Cotton', diseases: ['Bacterial Blight', 'Fusarium Wilt', 'Verticillium Wilt', 'Grey Mildew', 'Leaf Curl Virus'] },
    { crop: 'Sugarcane', diseases: ['Red Rot', 'Smut', 'Wilt', 'Grassy Shoot Disease', 'Leaf Scald'] },
    { crop: 'Chilli/Pepper', diseases: ['Anthracnose', 'Bacterial Wilt', 'Leaf Curl', 'Powdery Mildew', 'Cercospora Leaf Spot'] },
    { crop: 'Mango', diseases: ['Anthracnose', 'Powdery Mildew', 'Bacterial Canker', 'Sooty Mold', 'Die Back'] },
    { crop: 'Banana', diseases: ['Panama Wilt', 'Sigatoka Leaf Spot', 'Bunchy Top Virus', 'Anthracnose', 'Bacterial Wilt'] },
];

// Fetch disease details from backend -> Gemini AI
async function fetchDiseaseInfo(crop, disease) {
    const cacheRaw = localStorage.getItem(CACHE_KEY);
    const cache = cacheRaw ? JSON.parse(cacheRaw) : {};
    const cacheKey = `${crop}__${disease}`;
    if (cache[cacheKey]) return cache[cacheKey];

    const info = await fetchDiseaseInfoFromBackend(crop, disease);
    if (info && !info.error) {
        cache[cacheKey] = info;
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        return info;
    }
    return buildFallback(crop, disease);
}

function buildFallback(crop, disease) {
    return {
        disease, crop,
        scientificName: 'N/A',
        type: 'Unknown',
        description: `${disease} is a common disease affecting ${crop} crops. Detailed backend AI data is currently unavailable, so this summary is generated from local fallback knowledge.`,
        symptoms: ['Leaf discoloration', 'Wilting', 'Spots on leaves', 'Reduced yield'],
        causes: ['Pathogen infection', 'Unfavorable weather conditions'],
        favorableConditions: 'High humidity, warm temperatures, poor ventilation',
        treatment: ['Consult local agricultural extension office', 'Use recommended fungicides/bactericides', 'Remove infected plant parts'],
        prevention: ['Use disease-resistant varieties', 'Practice crop rotation', 'Maintain proper spacing'],
        severity: 'Medium',
        _fallback: true,
    };
}


export default function Encyclopedia() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCrop, setSelectedCrop] = useState(null);
    const [selectedDisease, setSelectedDisease] = useState(null);
    const [diseaseInfo, setDiseaseInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const detailRef = useRef(null);

    // Filter crops and diseases by search
    const filteredIndex = DISEASE_INDEX.filter(item => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return item.crop.toLowerCase().includes(q) ||
            item.diseases.some(d => d.toLowerCase().includes(q));
    });

    const handleSelectDisease = useCallback(async (crop, disease) => {
        setSelectedCrop(crop);
        setSelectedDisease(disease);
        setDiseaseInfo(null);
        setLoading(true);
        try {
            const info = await fetchDiseaseInfo(crop, disease);
            setDiseaseInfo(info);
        } catch {
            setDiseaseInfo(buildFallback(crop, disease));
        }
        setLoading(false);
        // Scroll to details on mobile
        setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }, []);

    // Clear cache
    const handleClearCache = () => {
        localStorage.removeItem(CACHE_KEY);
        if (selectedCrop && selectedDisease) {
            handleSelectDisease(selectedCrop, selectedDisease);
        }
    };

    const severityColors = {
        Low: { bg: 'bg-green-500/10', text: 'text-green-500', border: 'border-green-500/20' },
        Medium: { bg: 'bg-yellow-500/10', text: 'text-yellow-500', border: 'border-yellow-500/20' },
        High: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20' },
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {t('encyclopedia') || 'Disease Encyclopedia'}
                </h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Browse common crop diseases with AI-powered detailed information
                </p>
            </div>

            {/* Search Bar */}
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${isDark ? 'bg-white/5 border border-white/10' : 'bg-white/70 border border-gray-200'}`}>
                <Search size={18} className={isDark ? 'text-gray-400' : 'text-gray-500'} />
                <input
                    type="text"
                    placeholder="Search crops or diseases..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="text-xs text-gray-400 hover:text-gray-300">
                        Clear
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Crop & Disease List */}
                <div className="lg:col-span-1 space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                    {filteredIndex.map((item) => (
                        <GlassCard key={item.crop} hover={false}>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Leaf size={16} className="text-green-500" />
                                    <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.crop}</h3>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isDark ? 'bg-white/10 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                                        {item.diseases.length}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    {item.diseases
                                        .filter(d => !searchQuery.trim() || d.toLowerCase().includes(searchQuery.toLowerCase()) || item.crop.toLowerCase().includes(searchQuery.toLowerCase()))
                                        .map((disease) => {
                                            const isActive = selectedCrop === item.crop && selectedDisease === disease;
                                            return (
                                                <button
                                                    key={disease}
                                                    onClick={() => handleSelectDisease(item.crop, disease)}
                                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-all duration-200 ${isActive
                                                        ? 'bg-primary/15 text-primary font-semibold'
                                                        : isDark
                                                            ? 'hover:bg-white/5 text-gray-300'
                                                            : 'hover:bg-gray-50 text-gray-600'
                                                        }`}
                                                >
                                                    <span className="flex items-center gap-2">
                                                        <Bug size={12} className={isActive ? 'text-primary' : 'text-gray-400'} />
                                                        {disease}
                                                    </span>
                                                    <ChevronRight size={12} className={isActive ? 'text-primary' : 'text-gray-400'} />
                                                </button>
                                            );
                                        })}
                                </div>
                            </div>
                        </GlassCard>
                    ))}
                    {filteredIndex.length === 0 && (
                        <p className={`text-sm text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            No crops or diseases match "{searchQuery}"
                        </p>
                    )}
                </div>

                {/* Right: Disease Details */}
                <div ref={detailRef} className="lg:col-span-2">
                    {loading ? (
                        <GlassCard hover={false}>
                            <div className="flex flex-col items-center justify-center py-16 gap-3">
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                                    <Loader2 size={32} className="text-primary" />
                                </motion.div>
                                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                    Fetching disease information from AI...
                                </p>
                            </div>
                        </GlassCard>
                    ) : diseaseInfo ? (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <GlassCard hover={false}>
                                <div className="space-y-5">
                                    {/* Disease Header */}
                                    <div className="flex items-start justify-between flex-wrap gap-3">
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                    {diseaseInfo.disease}
                                                </h2>
                                                {(() => {
                                                    const sc = severityColors[diseaseInfo.severity] || severityColors.Medium;
                                                    return (
                                                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${sc.bg} ${sc.text} ${sc.border}`}>
                                                            {diseaseInfo.severity} Risk
                                                        </span>
                                                    );
                                                })()}
                                            </div>
                                            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                {diseaseInfo.crop} • <span className="italic">{diseaseInfo.scientificName}</span> • {diseaseInfo.type}
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleClearCache}
                                            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ${isDark ? 'bg-white/5 hover:bg-white/10 text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'}`}
                                            title="Refresh from AI"
                                        >
                                            <RefreshCw size={12} /> Refresh
                                        </button>
                                    </div>

                                    {/* Description */}
                                    <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                        {diseaseInfo.description}
                                    </p>

                                    {/* Info Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Symptoms */}
                                        <div className={`p-4 rounded-xl ${isDark ? 'bg-white/5' : 'bg-orange-50/80'}`}>
                                            <h4 className="flex items-center gap-2 text-sm font-semibold text-orange-500 mb-2">
                                                <AlertTriangle size={14} /> Symptoms
                                            </h4>
                                            <ul className={`space-y-1 text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                {diseaseInfo.symptoms?.map((s, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-orange-400 mt-0.5">•</span> {s}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Causes */}
                                        <div className={`p-4 rounded-xl ${isDark ? 'bg-white/5' : 'bg-red-50/80'}`}>
                                            <h4 className="flex items-center gap-2 text-sm font-semibold text-red-500 mb-2">
                                                <Bug size={14} /> Causes
                                            </h4>
                                            <ul className={`space-y-1 text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                {diseaseInfo.causes?.map((c, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-red-400 mt-0.5">•</span> {c}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Treatment */}
                                        <div className={`p-4 rounded-xl ${isDark ? 'bg-white/5' : 'bg-green-50/80'}`}>
                                            <h4 className="flex items-center gap-2 text-sm font-semibold text-green-500 mb-2">
                                                💊 Treatment
                                            </h4>
                                            <ul className={`space-y-1 text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                {diseaseInfo.treatment?.map((t, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-green-400 mt-0.5">{i + 1}.</span> {t}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Prevention */}
                                        <div className={`p-4 rounded-xl ${isDark ? 'bg-white/5' : 'bg-blue-50/80'}`}>
                                            <h4 className="flex items-center gap-2 text-sm font-semibold text-blue-500 mb-2">
                                                🛡️ Prevention
                                            </h4>
                                            <ul className={`space-y-1 text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                {diseaseInfo.prevention?.map((p, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-blue-400 mt-0.5">{i + 1}.</span> {p}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    {/* Favorable Conditions */}
                                    {diseaseInfo.favorableConditions && (
                                        <div className={`p-4 rounded-xl ${isDark ? 'bg-yellow-500/5 border border-yellow-500/10' : 'bg-yellow-50 border border-yellow-100'}`}>
                                            <h4 className="text-sm font-semibold text-yellow-600 mb-1">🌡️ Favorable Conditions</h4>
                                            <p className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{diseaseInfo.favorableConditions}</p>
                                        </div>
                                    )}

                                    {diseaseInfo._fallback && (
                                        <p className="text-xs text-amber-500 text-center">
                                            ⚠️ Showing basic info from fallback mode. Backend AI details are temporarily unavailable.
                                        </p>
                                    )}
                                </div>
                            </GlassCard>
                        </motion.div>
                    ) : (
                        <GlassCard hover={false}>
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                                    <BookOpen size={28} className="text-primary" />
                                </div>
                                <div className="text-center">
                                    <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        Select a Disease
                                    </h3>
                                    <p className={`text-sm mt-1 max-w-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        Choose a crop and disease from the list to view detailed AI-generated information including symptoms, treatment, and prevention.
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    )}
                </div>
            </div>
        </div>
    );
}
