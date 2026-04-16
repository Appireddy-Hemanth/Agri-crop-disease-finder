import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, X, Leaf, GitBranch, TreePine, Apple, Sparkles, AlertCircle, RefreshCw, StopCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../components/Toast';
import { analyzeImageSet } from '../api';

const uploadTypeKeys = [
    { id: 'leaf', icon: Leaf, labelKey: 'leafImage', descKey: 'leafDesc' },
    { id: 'stem', icon: GitBranch, labelKey: 'stemImage', descKey: 'stemDesc' },
    { id: 'root', icon: TreePine, labelKey: 'rootImage', descKey: 'rootDesc' },
    { id: 'fruit', icon: Apple, labelKey: 'fruitImage', descKey: 'fruitDesc' },
];

const stageKeys = [
    { min: 0, key: 'stage1', icon: '📤' },
    { min: 15, key: 'stage2', icon: '🔍' },
    { min: 30, key: 'stage3', icon: '🧬' },
    { min: 50, key: 'stage4', icon: '💊' },
    { min: 70, key: 'stage5', icon: '📋' },
    { min: 85, key: 'stage6', icon: '⏳' },
];

function getCurrentStageKey(progress) {
    for (let i = stageKeys.length - 1; i >= 0; i--) {
        if (progress >= stageKeys[i].min) return stageKeys[i];
    }
    return stageKeys[0];
}

export default function Upload() {
    const [files, setFiles] = useState({});
    const [dragOver, setDragOver] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(null);
    const [retryCountdown, setRetryCountdown] = useState(0);
    const abortRef = useRef(null);
    const retryTimerRef = useRef(null);
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const stopAnalysis = () => {
        if (abortRef.current) {
            abortRef.current.abort();
            abortRef.current = null;
        }
        if (retryTimerRef.current) {
            clearInterval(retryTimerRef.current);
            retryTimerRef.current = null;
        }
        setAnalyzing(false);
        setProgress(0);
        setError(null);
        setRetryCountdown(0);
        addToast('Analysis stopped', 'info');
    };

    const handleDrop = useCallback((e, type) => {
        e.preventDefault();
        setDragOver(null);
        const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setFiles(prev => ({ ...prev, [type]: { file, preview: ev.target.result } }));
                addToast(`${type.charAt(0).toUpperCase() + type.slice(1)} image uploaded`, 'success');
            };
            reader.readAsDataURL(file);
        }
    }, [addToast]);

    const removeFile = (type) => {
        setFiles(prev => {
            const next = { ...prev };
            delete next[type];
            return next;
        });
    };

    const startAnalysis = async () => {
        if (Object.keys(files).length === 0) {
            addToast(t('noImage'), 'warning');
            return;
        }

        setAnalyzing(true);
        setProgress(0);
        setError(null);

        // Create abort controller for cancellation
        const controller = new AbortController();
        abortRef.current = controller;

        // Animate progress slowly — analysis can take up to 2 min with retries
        const progressInterval = setInterval(() => {
            setProgress(prev => {
                if (prev < 50) return prev + 1;       // Fast to 50%
                if (prev < 80) return prev + 0.5;     // Slower 50-80%
                if (prev < 90) return prev + 0.2;     // Very slow 80-90%
                return prev;                            // Cap at 90%
            });
        }, 300);

        try {
            const previewOrder = ['leaf', 'stem', 'root', 'fruit'];
            const previewKey = previewOrder.find(k => files[k]) || Object.keys(files)[0];
            const imagePreview = files[previewKey]?.preview;

            // Check if already aborted
            if (controller.signal.aborted) throw new Error('CANCELLED');

            const result = await analyzeImageSet(files);

            // Check if aborted during analysis
            if (controller.signal.aborted) throw new Error('CANCELLED');

            clearInterval(progressInterval);

            // Animate to 100%
            setProgress(100);
            await new Promise(r => setTimeout(r, 600));

            // Navigate with real data
            navigate('/app/result', {
                state: {
                    prediction: result.prediction,
                    kbMatch: result.kbMatch,
                    imageData: imagePreview,
                    usedFallback: result.usedFallback || false,
                    partPredictions: result.partPredictions || [],
                    allImages: Object.fromEntries(
                        Object.entries(files).map(([k, v]) => [k, v.preview])
                    )
                }
            });
        } catch (err) {
            clearInterval(progressInterval);
            abortRef.current = null;

            // Ignore if user cancelled
            if (err.message === 'CANCELLED' || err.name === 'AbortError') {
                return;
            }

            setAnalyzing(false);
            setProgress(0);

            if (err.message === 'RATE_LIMITED') {
                setError('RATE_LIMITED');
                addToast('Backend AI rate limited. Try again in a minute.', 'warning');
            } else {
                setError(err.message);
                addToast(`Analysis failed: ${err.message}`, 'error');
            }
        }
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('uploadTitle')}</h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t('uploadDesc')}</p>
            </motion.div>

            {/* Upload Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {uploadTypeKeys.map((type, i) => (
                    <GlassCard key={type.id} delay={i * 0.1} hover={false}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                                <type.icon size={18} className="text-white" />
                            </div>
                            <div>
                                <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-800'}`}>{t(type.labelKey)}</h3>
                                <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t(type.descKey)}</p>
                            </div>
                        </div>
                        {files[type.id] ? (
                            <div className="relative rounded-xl overflow-hidden group">
                                <img src={files[type.id].preview} alt={t(type.labelKey)} className="w-full h-48 object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <motion.button whileTap={{ scale: 0.9 }} onClick={() => removeFile(type.id)}
                                        className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white">
                                        <X size={18} />
                                    </motion.button>
                                </div>
                                <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-green-500/90 text-white text-xs font-medium">✓ {t('uploaded')}</div>
                            </div>
                        ) : (
                            <label
                                onDragOver={(e) => { e.preventDefault(); setDragOver(type.id); }}
                                onDragLeave={() => setDragOver(null)}
                                onDrop={(e) => handleDrop(e, type.id)}
                                className={`flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${dragOver === type.id
                                    ? 'border-primary bg-primary/10 glow-green'
                                    : isDark ? 'border-white/10 hover:border-primary/30 hover:bg-white/5' : 'border-green-200/50 hover:border-primary/30 hover:bg-primary/5'
                                    }`}
                            >
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleDrop(e, type.id)} />
                                <motion.div animate={dragOver === type.id ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 0.5, repeat: Infinity }}>
                                    <UploadIcon size={32} className={`mb-3 ${dragOver === type.id ? 'text-primary' : isDark ? 'text-gray-600' : 'text-gray-400'}`} />
                                </motion.div>
                                <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {dragOver === type.id ? t('dragDrop') : t('dragDrop')}
                                </span>
                                <span className={`text-xs mt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{t('fileLimit')}</span>
                            </label>
                        )}
                    </GlassCard>
                ))}
            </div>

            {/* Analysis Section */}
            <AnimatePresence>
                {analyzing ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        <GlassCard hover={false} className="text-center py-10">
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-bg flex items-center justify-center">
                                <Sparkles size={28} className="text-white" />
                            </motion.div>
                            <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                                {getCurrentStageKey(progress).icon} {t(getCurrentStageKey(progress).key)}
                            </h3>
                            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {t('analyzing')}
                            </p>
                            <div className={`w-full max-w-md mx-auto h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                                <motion.div className="h-full gradient-bg rounded-full" initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }} transition={{ duration: 0.1 }} />
                            </div>
                            <span className={`text-sm mt-3 inline-block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{Math.round(progress)}%</span>
                            <div className="mt-4">
                                <motion.button whileTap={{ scale: 0.95 }} onClick={stopAnalysis}
                                    className={`flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl text-sm font-medium border transition-all ${isDark ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-red-300 text-red-500 hover:bg-red-50'}`}>
                                    <StopCircle size={16} /> Stop Analysis
                                </motion.button>
                            </div>
                        </GlassCard>
                    </motion.div>
                ) : (
                    <>
                        {/* Error with retry */}
                        {error && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <GlassCard hover={false}>
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <div className="flex items-center gap-3">
                                            <AlertCircle size={20} className={error === 'RATE_LIMITED' ? 'text-amber-500' : 'text-red-500'} />
                                            <p className={`text-sm font-medium ${error === 'RATE_LIMITED' ? (isDark ? 'text-amber-400' : 'text-amber-600') : (isDark ? 'text-red-400' : 'text-red-600')}`}>
                                                {error === 'RATE_LIMITED' ? 'API rate limited — too many requests' : error}
                                            </p>
                                        </div>
                                        {error === 'RATE_LIMITED' && retryCountdown > 0 && (
                                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                Auto-retrying in <span className="text-primary font-bold">{retryCountdown}s</span>...
                                            </p>
                                        )}
                                        <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setRetryCountdown(0); startAnalysis(); }}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/20 text-primary text-sm font-medium">
                                            <RefreshCw size={14} /> {retryCountdown > 0 ? 'Retry Now' : t('retry')}
                                        </motion.button>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        )}
                        {Object.keys(files).length > 0 && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
                                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={startAnalysis}
                                    className="btn-primary flex items-center gap-3 !px-10 !py-4 text-base">
                                    <Sparkles size={20} /> {t('startAnalysis')}
                                </motion.button>
                            </motion.div>
                        )}
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
