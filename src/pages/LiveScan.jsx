import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, Sparkles, CheckCircle, Loader, VideoOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';
import { analyzeImage } from '../api';

export default function LiveScan() {
    const [streaming, setStreaming] = useState(false);
    const [cameraError, setCameraError] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const startCamera = useCallback(async () => {
        try {
            setCameraError(null);
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setStreaming(true);
        } catch (err) {
            setCameraError(err.name === 'NotAllowedError' ? 'Camera permission denied. Please allow camera access.' : 'Could not access camera. Please check your device.');
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        setStreaming(false);
    }, []);

    useEffect(() => { return () => stopCamera(); }, [stopCamera]);

    const captureAndAnalyze = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);

        setAnalyzing(true);
        setResult(null);

        try {
            // Convert canvas to blob then to file
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
            const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
            const analysisResult = await analyzeImage(file);
            setResult({
                ...analysisResult,
                capturedImage: canvas.toDataURL('image/jpeg', 0.9)
            });
            addToast('Analysis complete!', 'success');
        } catch (err) {
            addToast(`Analysis failed: ${err.message}`, 'error');
        } finally {
            setAnalyzing(false);
        }
    };

    const viewFullResult = () => {
        if (!result) return;
        navigate('/app/result', {
            state: {
                prediction: result.prediction,
                kbMatch: result.kbMatch,
                imageData: result.capturedImage,
                allImages: { camera: result.capturedImage }
            }
        });
    };

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Live Scan</h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Point your camera at a crop leaf for instant AI disease detection</p>
            </motion.div>

            {/* Camera Feed */}
            <GlassCard hover={false}>
                <div className="relative rounded-xl overflow-hidden bg-black" style={{ minHeight: 350 }}>
                    <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${streaming ? '' : 'hidden'}`}
                        style={{ minHeight: 350, maxHeight: 500 }} />
                    <canvas ref={canvasRef} className="hidden" />

                    {!streaming && (
                        <div className="flex flex-col items-center justify-center h-full py-16 gap-4">
                            {cameraError ? (
                                <>
                                    <VideoOff size={48} className="text-red-400" />
                                    <p className="text-red-400 text-sm text-center px-6">{cameraError}</p>
                                    <motion.button whileTap={{ scale: 0.95 }} onClick={startCamera}
                                        className="btn-primary !py-2 !px-6 text-sm">Try Again</motion.button>
                                </>
                            ) : (
                                <>
                                    <Camera size={48} className="text-gray-500" />
                                    <p className="text-gray-400 text-sm">Camera not started</p>
                                    <motion.button whileTap={{ scale: 0.95 }} onClick={startCamera}
                                        className="btn-primary flex items-center gap-2 !py-3 !px-6">
                                        <Camera size={18} /> Start Camera
                                    </motion.button>
                                </>
                            )}
                        </div>
                    )}

                    {/* Scan overlay */}
                    {streaming && !analyzing && (
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute inset-8 border-2 border-primary/40 rounded-2xl" />
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/60 text-white text-xs font-medium">
                                📷 Point at a crop leaf, then capture
                            </div>
                        </div>
                    )}

                    {analyzing && (
                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                                <Sparkles size={36} className="text-primary" />
                            </motion.div>
                            <p className="text-white text-sm font-medium">Analyzing with AI model pipeline...</p>
                        </div>
                    )}
                </div>

                {/* Controls */}
                {streaming && (
                    <div className="flex items-center justify-center gap-4 mt-4">
                        <motion.button whileTap={{ scale: 0.95 }} onClick={stopCamera}
                            className={`px-5 py-2.5 rounded-xl text-sm font-medium border ${isDark ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
                            <X size={16} className="inline mr-2" />Stop Camera
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }} onClick={captureAndAnalyze}
                            disabled={analyzing}
                            className={`btn-primary flex items-center gap-2 !py-3 !px-8 ${analyzing ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            {analyzing ? <Loader size={18} className="animate-spin" /> : <Camera size={18} />}
                            {analyzing ? 'Analyzing...' : 'Capture & Analyze'}
                        </motion.button>
                    </div>
                )}
            </GlassCard>

            {/* Inline Result */}
            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        <GlassCard hover={false}>
                            <div className="flex items-start gap-4">
                                {result.capturedImage && (
                                    <img src={result.capturedImage} alt="Captured" className="w-24 h-24 rounded-xl object-cover" />
                                )}
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle size={18} className="text-green-500" />
                                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                                            {result.prediction.crop_name}
                                        </span>
                                    </div>
                                    <p className={`text-sm font-medium ${result.prediction.is_healthy ? 'text-green-500' : 'text-amber-500'}`}>
                                        {result.prediction.disease_name}
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${result.prediction.severity === 'Severe' ? 'bg-red-500/10 text-red-500' :
                                                result.prediction.severity === 'Moderate' ? 'bg-yellow-500/10 text-yellow-500' :
                                                    'bg-green-500/10 text-green-500'
                                            }`}>{result.prediction.severity}</span>
                                        <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                            Confidence: {result.prediction.confidence}%
                                        </span>
                                    </div>
                                    <motion.button whileTap={{ scale: 0.95 }} onClick={viewFullResult}
                                        className="btn-primary !py-2 !px-4 text-xs mt-2">
                                        View Full Report →
                                    </motion.button>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
