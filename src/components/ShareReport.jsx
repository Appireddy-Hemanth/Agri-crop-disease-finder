import { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, MessageCircle, Mail, Copy, Check, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * ShareReport component — share scan results via WhatsApp, Email, or copy text.
 * Uses Web Share API on supported devices, with manual fallbacks.
 */
export default function ShareReport({ detection, treatment }) {
    const { isDark } = useTheme();
    const [showPanel, setShowPanel] = useState(false);
    const [copied, setCopied] = useState(false);

    // Build shareable text summary
    const buildShareText = () => {
        const lines = [
            `🌿 AgriVision AI — Crop Disease Report`,
            `━━━━━━━━━━━━━━━━━━━━━━`,
            `🌾 Crop: ${detection.crop_name}`,
            `🔬 Disease: ${detection.is_healthy ? 'Healthy ✅' : detection.disease_name}`,
            `📊 Confidence: ${detection.confidence}%`,
        ];
        if (!detection.is_healthy) {
            lines.push(`⚠️ Severity: ${detection.severity}`);
        }
        if (detection.symptoms_observed?.length) {
            lines.push(`🔍 Symptoms: ${detection.symptoms_observed.join(', ')}`);
        }
        if (treatment?.pesticide_name) {
            lines.push(`💊 Treatment: ${treatment.pesticide_name} (${treatment.active_ingredient || ''})`);
        }
        if (detection.recommended_actions?.length) {
            lines.push(`\n📋 Recommended Actions:`);
            detection.recommended_actions.forEach((a, i) => {
                lines.push(`  ${i + 1}. ${a}`);
            });
        }
        lines.push(`\n📱 Scanned with AgriVision AI`);
        return lines.join('\n');
    };

    const shareText = buildShareText();

    // Try native Web Share API
    const handleNativeShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `AgriVision AI — ${detection.crop_name} Report`,
                    text: shareText,
                });
            } catch {
                // User cancelled or error — ignore
            }
        } else {
            setShowPanel(true);
        }
    };

    // WhatsApp share
    const handleWhatsApp = () => {
        const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
        window.open(url, '_blank');
        setShowPanel(false);
    };

    // Email share
    const handleEmail = () => {
        const subject = encodeURIComponent(`AgriVision AI — ${detection.crop_name} Disease Report`);
        const body = encodeURIComponent(shareText);
        window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
        setShowPanel(false);
    };

    // Copy text
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shareText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback for older browsers
            const ta = document.createElement('textarea');
            ta.value = shareText;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const shareOptions = [
        { icon: MessageCircle, label: 'WhatsApp', color: 'bg-green-500 hover:bg-green-600', action: handleWhatsApp },
        { icon: Mail, label: 'Email', color: 'bg-blue-500 hover:bg-blue-600', action: handleEmail },
        { icon: copied ? Check : Copy, label: copied ? 'Copied!' : 'Copy Text', color: copied ? 'bg-emerald-500' : 'bg-gray-500 hover:bg-gray-600', action: handleCopy },
    ];

    return (
        <div className="relative">
            <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={navigator.share ? handleNativeShare : () => setShowPanel(!showPanel)}
                className={`flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl font-medium transition-all ${isDark
                    ? 'bg-white/10 hover:bg-white/15 text-white'
                    : 'bg-primary/10 hover:bg-primary/15 text-primary'
                    }`}
            >
                <Share2 size={16} /> Share
            </motion.button>

            {/* Share Panel Dropdown */}
            <AnimatePresence>
                {showPanel && (
                    <>
                        {/* Backdrop */}
                        <div className="fixed inset-0 z-40" onClick={() => setShowPanel(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            className={`absolute right-0 top-full mt-2 z-50 w-56 rounded-2xl overflow-hidden ${isDark ? 'glass-dark' : 'glass-light'} border ${isDark ? 'border-white/10' : 'border-green-200/50'} shadow-xl`}
                        >
                            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
                                <span className={`text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Share Report</span>
                                <button onClick={() => setShowPanel(false)}>
                                    <X size={14} className="text-gray-400" />
                                </button>
                            </div>
                            <div className="p-2 space-y-1">
                                {shareOptions.map((opt) => (
                                    <button
                                        key={opt.label}
                                        onClick={opt.action}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                    >
                                        <div className={`w-8 h-8 rounded-lg ${opt.color} flex items-center justify-center transition-colors`}>
                                            <opt.icon size={14} className="text-white" />
                                        </div>
                                        <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
