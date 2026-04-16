import { useState, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, X, Sparkles, AlertCircle, RefreshCw, Images, FileCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../components/Toast';
import { analyzeImage } from '../api';

const MAX_IMAGES = 8;

export default function BatchScan() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const [images, setImages] = useState([]); // [{file, preview, id}]
    const [dragOver, setDragOver] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [results, setResults] = useState(null); // [{prediction, kbMatch, imageData}]

    const handleFiles = useCallback((fileList) => {
        const newFiles = Array.from(fileList).filter(f => f.type.startsWith('image/'));
        if (images.length + newFiles.length > MAX_IMAGES) {
            addToast(`Maximum ${MAX_IMAGES} images allowed`, 'warning');
            return;
        }

        newFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setImages(prev => [...prev, {
                    file,
                    preview: ev.target.result,
                    id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                }]);
            };
            reader.readAsDataURL(file);
        });
    }, [images.length, addToast]);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
    };

    const removeImage = (id) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const startBatchAnalysis = async () => {
        if (images.length === 0) {
            addToast('Please upload at least one image', 'warning');
            return;
        }

        setAnalyzing(true);
        setProgress(0);
        setCurrentIdx(0);
        setResults(null);

        const batchResults = [];

        for (let i = 0; i < images.length; i++) {
            setCurrentIdx(i);
            setProgress(Math.round((i / images.length) * 100));

            try {
                const result = await analyzeImage(images[i].file);
                batchResults.push({
                    prediction: result.prediction,
                    kbMatch: result.kbMatch,
                    imageData: images[i].preview,
                    fileName: images[i].file.name,
                });
            } catch (err) {
                batchResults.push({
                    prediction: null,
                    error: err.message,
                    imageData: images[i].preview,
                    fileName: images[i].file.name,
                });
            }
        }

        setProgress(100);
        setResults(batchResults);
        setAnalyzing(false);
        addToast(`Batch scan complete! ${batchResults.filter(r => r.prediction).length}/${batchResults.length} analyzed`, 'success');
    };

    const severityColors = {
        Mild: 'text-green-500 bg-green-500/10',
        Moderate: 'text-yellow-500 bg-yellow-500/10',
        Severe: 'text-red-500 bg-red-500/10',
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {t('batchScan') || 'Batch Scan'}
                </h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Upload multiple images for combined field diagnosis ({images.length}/{MAX_IMAGES})
                </p>
            </div>

            {!results ? (
                <>
                    {/* Drop Zone */}
                    <label
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        className={`flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${dragOver
                            ? 'border-primary bg-primary/10 glow-green'
                            : isDark ? 'border-white/10 hover:border-primary/30 hover:bg-white/5' : 'border-green-200/50 hover:border-primary/30 hover:bg-primary/5'
                            }`}
                    >
                        <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
                        <Images size={40} className={`mb-3 ${dragOver ? 'text-primary' : isDark ? 'text-gray-600' : 'text-gray-400'}`} />
                        <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            Drag & drop multiple images or click to select
                        </span>
                        <span className={`text-xs mt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                            PNG, JPG up to 10MB each • Max {MAX_IMAGES} images
                        </span>
                    </label>

                    {/* Image Previews */}
                    {images.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {images.map((img, i) => (
                                <motion.div
                                    key={img.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="relative group rounded-xl overflow-hidden"
                                >
                                    <img src={img.preview} alt={`Image ${i + 1}`} className="w-full h-32 object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => removeImage(img.id)}
                                            className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white"
                                        >
                                            <X size={14} />
                                        </motion.button>
                                    </div>
                                    <span className={`absolute bottom-1 left-1 text-[10px] px-1.5 py-0.5 rounded-md font-medium ${isDark ? 'bg-black/60 text-white' : 'bg-white/80 text-gray-700'}`}>
                                        #{i + 1}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* Analysis Progress or Start Button */}
                    {analyzing ? (
                        <GlassCard hover={false}>
                            <div className="text-center py-6">
                                <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                    className="w-14 h-14 mx-auto mb-4 rounded-2xl gradient-bg flex items-center justify-center">
                                    <Sparkles size={24} className="text-white" />
                                </motion.div>
                                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                                    Analyzing image {currentIdx + 1} of {images.length}...
                                </h3>
                                <div className={`w-full max-w-sm mx-auto h-2 rounded-full overflow-hidden mt-3 ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                                    <motion.div className="h-full gradient-bg rounded-full"
                                        animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
                                </div>
                                <span className={`text-xs mt-2 inline-block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{progress}%</span>
                            </div>
                        </GlassCard>
                    ) : images.length > 0 && (
                        <div className="flex justify-center">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={startBatchAnalysis}
                                className="btn-primary flex items-center gap-3 !px-10 !py-4 text-base"
                            >
                                <Sparkles size={20} /> Analyze {images.length} Image{images.length > 1 ? 's' : ''}
                            </motion.button>
                        </div>
                    )}
                </>
            ) : (
                /* Results View */
                <div className="space-y-4">
                    {/* Summary */}
                    <GlassCard hover={false}>
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                                    <FileCheck size={20} className="text-green-500" />
                                </div>
                                <div>
                                    <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Batch Scan Complete</h3>
                                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {results.filter(r => r.prediction).length} of {results.length} images analyzed successfully
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { setResults(null); setImages([]); }}
                                    className={`text-sm px-4 py-2 rounded-xl ${isDark ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
                                >
                                    New Batch
                                </button>
                            </div>
                        </div>
                    </GlassCard>

                    {/* Individual Results */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {results.map((result, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <GlassCard hover={true}>
                                    <div className="flex gap-3">
                                        <img src={result.imageData} alt={`Image ${i + 1}`}
                                            className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            {result.prediction ? (
                                                <>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className={`font-semibold text-sm truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                            {result.prediction.crop_name}
                                                        </h4>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${severityColors[result.prediction.severity] || 'text-gray-500 bg-gray-500/10'}`}>
                                                            {result.prediction.severity}
                                                        </span>
                                                    </div>
                                                    <p className={`text-xs mt-0.5 ${result.prediction.is_healthy ? 'text-green-500' : isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                                                        {result.prediction.is_healthy ? '✅ Healthy' : `⚠️ ${result.prediction.disease_name}`}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1.5">
                                                        <div className={`flex-1 h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                                                            <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-500"
                                                                style={{ width: `${result.prediction.confidence}%` }} />
                                                        </div>
                                                        <span className={`text-[10px] font-bold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                            {result.prediction.confidence}%
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={() => navigate('/app/result', {
                                                            state: {
                                                                prediction: result.prediction,
                                                                kbMatch: result.kbMatch,
                                                                imageData: result.imageData,
                                                            }
                                                        })}
                                                        className="text-[10px] text-primary font-medium mt-1.5 hover:underline"
                                                    >
                                                        View Full Report →
                                                    </button>
                                                </>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <AlertCircle size={14} className="text-red-500" />
                                                    <span className={`text-xs ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                                                        Analysis failed: {result.error}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>

                    {/* Disease Summary */}
                    {(() => {
                        const diseases = {};
                        results.forEach(r => {
                            if (r.prediction && !r.prediction.is_healthy) {
                                const d = r.prediction.disease_name;
                                diseases[d] = (diseases[d] || 0) + 1;
                            }
                        });
                        const healthy = results.filter(r => r.prediction?.is_healthy).length;
                        if (Object.keys(diseases).length === 0 && healthy === 0) return null;

                        return (
                            <GlassCard hover={false}>
                                <h3 className={`font-bold text-sm mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Field Summary</h3>
                                <div className="flex flex-wrap gap-2">
                                    {healthy > 0 && (
                                        <span className="text-xs px-3 py-1.5 rounded-full bg-green-500/10 text-green-500 font-medium">
                                            ✅ Healthy: {healthy}
                                        </span>
                                    )}
                                    {Object.entries(diseases).map(([name, count]) => (
                                        <span key={name} className="text-xs px-3 py-1.5 rounded-full bg-red-500/10 text-red-500 font-medium">
                                            ⚠️ {name}: {count}
                                        </span>
                                    ))}
                                </div>
                            </GlassCard>
                        );
                    })()}
                </div>
            )}
        </div>
    );
}
