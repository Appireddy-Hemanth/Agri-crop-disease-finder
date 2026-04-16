
import { useEffect, useRef, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Leaf, AlertTriangle, ArrowLeft, Download } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import TreatmentAccordion from '../components/TreatmentAccordion';
import FertilizerCard from '../components/FertilizerCard';
import PrecautionChecklist from '../components/PrecautionChecklist';
import StoreLocator from '../components/StoreLocator';
import CompareOptions from '../components/CompareOptions';
import RiskIndicator from '../components/RiskIndicator';
import AnimatedCounter from '../components/AnimatedCounter';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { addScan } from '../services/scanHistoryService';
import { generateScanReport } from '../services/pdfReportService';
import GovSchemes from '../components/GovSchemes';
import ShareReport from '../components/ShareReport';

export default function Result() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state;
    const savedRef = useRef(false);

    const prediction = state?.prediction || null;
    const kbMatch = state?.kbMatch || null;
    const imageData = state?.imageData || null;
    const usedFallback = state?.usedFallback || false;
    const partPredictions = state?.partPredictions || prediction?._partPredictions || [];

    // Build detection object from AI prediction (memoized to stabilize useEffect deps)
    const detection = useMemo(() => ({
        crop_name: prediction?.crop_name || 'Unknown',
        disease_name: prediction?.disease_name || 'Unknown',
        severity: prediction?.severity || 'Moderate',
        confidence: prediction?.confidence || 0,
        symptoms_observed: prediction?.symptoms_observed || [],
        affected_parts: prediction?.affected_parts || [],
        favorable_conditions: prediction?.favorable_conditions || '',
        recommended_actions: prediction?.recommended_actions || [],
        is_healthy: prediction?.is_healthy || false,
    }), [prediction]);

    // Get treatment & fertilizer: prefer local KB match, fallback to AI-generated
    const treatment = kbMatch?.treatment || prediction?.treatment || null;
    const fertilizer = kbMatch?.fertilizer || prediction?.fertilizer || null;

    const severityConfig = {
        Mild: { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', barColor: 'from-green-400 to-emerald-500' },
        Moderate: { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', barColor: 'from-yellow-400 to-amber-500' },
        Severe: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', barColor: 'from-red-400 to-rose-500' },
    };
    const sev = severityConfig[detection.severity] || severityConfig['Moderate'];

    // Save this scan to history (only once per result view)
    useEffect(() => {
        if (!savedRef.current && prediction) {
            savedRef.current = true;
            addScan({
                crop: detection.crop_name,
                disease: detection.disease_name,
                severity: detection.is_healthy ? 'Healthy' : detection.severity,
                confidence: detection.confidence,
                part: (detection.affected_parts && detection.affected_parts[0]) || 'Leaf',
                imageData: imageData || null,
                prediction,
                kbMatch,
            });
        }
    }, [prediction, detection, imageData, kbMatch]);

    // If no analysis data passed, show fallback
    if (!prediction) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{t('noResults')}</p>
                <button onClick={() => navigate('/app/upload')} className="btn-primary flex items-center gap-2">
                    <ArrowLeft size={16} /> {t('goToUpload')}
                </button>
            </div>
        );
    }

    const handleDownloadPDF = () => {
        generateScanReport({ detection, treatment, fertilizer, imageData });
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Fallback warning banner */}
            {usedFallback && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center gap-3 p-4 rounded-xl border ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                    <AlertTriangle size={20} className="text-amber-500 flex-shrink-0" />
                    <div>
                        <p className={`text-sm font-medium ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                            AI was unavailable — showing general guidance
                        </p>
                        <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            This is a generic recommendation. For accurate diagnosis, try again later or consult a local agricultural officer.
                        </p>
                    </div>
                    <button onClick={() => navigate('/app/upload')} 
                        className="ml-auto px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-600 text-xs font-medium hover:bg-amber-500/30 transition-colors flex-shrink-0">
                        Retry
                    </button>
                </motion.div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('resultTitle')}</h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {t('resultDesc')}
                        {(prediction._fallback || usedFallback) && <span className="ml-2 text-amber-500">({t('offlineNote') || 'Offline estimate'})</span>}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <ShareReport detection={detection} treatment={treatment} />
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleDownloadPDF}
                        className="btn-primary flex items-center gap-2 text-sm w-fit"
                    >
                        <Download size={16} /> Download Report
                    </motion.button>
                </div>
            </div>

            {/* Main Result Card */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Image */}
                <GlassCard hover={false}>
                    <div className="rounded-xl overflow-hidden bg-gradient-to-br from-green-900/30 to-emerald-900/30 h-72 flex flex-col items-center justify-center">
                        {imageData ? (
                            <img src={imageData} alt="Uploaded Leaf" className="max-h-56 rounded-xl object-contain mb-2" />
                        ) : (
                            <Leaf size={64} className="text-green-400 mb-4" />
                        )}
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t('resultTitle')}</p>
                        <p className={`text-xs mt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{detection.crop_name} Sample</p>
                    </div>
                </GlassCard>

                {/* Disease Details */}
                <GlassCard hover={false}>
                    <div className="space-y-5">
                        <div>
                            <span className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('cropFound')}</span>
                            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{detection.crop_name}</h2>
                        </div>
                        <div>
                            <span className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('diseaseFound')}</span>
                            <h3 className={`text-lg font-semibold ${detection.is_healthy ? 'text-green-500' : sev.color}`}>
                                {detection.is_healthy ? t('healthy') : detection.disease_name}
                            </h3>
                        </div>
                        {/* Confidence */}
                        <div>
                            <span className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('confidence')}</span>
                            <div className="flex items-center gap-3 mt-1">
                                <div className="flex-1 h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${detection.confidence}%` }}
                                        transition={{ duration: 1, ease: 'easeOut' }}
                                        className={`h-full rounded-full bg-gradient-to-r ${sev.barColor}`}
                                    />
                                </div>
                                <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{detection.confidence}%</span>
                            </div>
                        </div>
                        {/* Severity Badge */}
                        {!detection.is_healthy && (
                            <div className="flex items-center gap-3">
                                <span className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('severityLevel')}</span>
                                <motion.span
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.5 }}
                                    className={`px-4 py-1.5 rounded-full text-sm font-semibold border ${sev.bg} ${sev.color} ${sev.border}`}
                                >
                                    <AlertTriangle size={14} className="inline mr-1.5 -mt-0.5" />
                                    {detection.severity}
                                </motion.span>
                            </div>
                        )}
                        {/* Symptoms */}
                        {detection.symptoms_observed.length > 0 && (
                            <div>
                                <span className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('symptomsFound')}</span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {detection.symptoms_observed.map((s, i) => (
                                        <span key={i} className={`text-xs px-2 py-1 rounded-lg ${isDark ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {/* Recommended Actions from AI */}
                        {detection.recommended_actions.length > 0 && (
                            <div>
                                <span className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('aiActions')}</span>
                                <ul className={`mt-1 text-sm space-y-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                    {detection.recommended_actions.map((a, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="text-green-500 mt-0.5">•</span> {a}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </GlassCard>
            </div>

            {partPredictions.length > 0 && (
                <GlassCard hover={false}>
                    <div className="space-y-3">
                        <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            Part-wise ML/DL Analysis
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {partPredictions.map((p, idx) => (
                                <div key={`${p.part}-${idx}`} className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white/70 border-gray-200'}`}>
                                    <p className={`text-xs uppercase tracking-wide ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{p.part}</p>
                                    <p className={`text-sm font-semibold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{p.disease_name}</p>
                                    <p className={`text-xs mt-1 ${p.is_healthy ? 'text-green-500' : 'text-amber-500'}`}>
                                        {p.is_healthy ? 'Healthy' : p.severity}
                                    </p>
                                    <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Confidence: {p.confidence}%</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </GlassCard>
            )}

            {/* Treatment Section */}
            <TreatmentAccordion treatment={treatment} />

            {/* Fertilizer Section */}
            <FertilizerCard fertilizer={fertilizer} />

            {/* Precaution & Safety Section */}
            {treatment?.precautions && <PrecautionChecklist precautions={treatment.precautions} />}

            {/* Store Locator Section */}
            <StoreLocator />

            {/* Government Schemes Section */}
            <GovSchemes cropName={detection.crop_name} />

            {/* Compare Options Section */}
            <CompareOptions treatment={treatment} fertilizer={fertilizer} />
        </div>
    );
}
