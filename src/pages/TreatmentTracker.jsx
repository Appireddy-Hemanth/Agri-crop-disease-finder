import { useState, useEffect, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardCheck, Plus, X, Camera, ChevronRight,
    Activity, Trash2, CircleCheck, Ban, Clock, Calendar
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import {
    getTreatmentPlans, createTreatmentPlan, addLog,
    updatePlanStatus, deleteTreatmentPlan, getTreatmentStats
} from '../services/treatmentTrackerService';

const SEVERITY_COLORS = {
    low: { bg: 'bg-green-500/10', text: 'text-green-500', bar: 'bg-green-500' },
    medium: { bg: 'bg-yellow-500/10', text: 'text-yellow-500', bar: 'bg-yellow-500' },
    high: { bg: 'bg-orange-500/10', text: 'text-orange-500', bar: 'bg-orange-500' },
    critical: { bg: 'bg-red-500/10', text: 'text-red-500', bar: 'bg-red-500' },
};

const STATUS_COLORS = {
    active: { bg: 'bg-blue-500/10', text: 'text-blue-500' },
    recovered: { bg: 'bg-green-500/10', text: 'text-green-500' },
    abandoned: { bg: 'bg-gray-500/10', text: 'text-gray-400' },
};

function daysSince(dateStr) {
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export default function TreatmentTracker() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [plans, setPlans] = useState(() => getTreatmentPlans());
    const [stats, setStats] = useState(() => getTreatmentStats());
    const [activeTab, setActiveTab] = useState('active');
    const [showNewPlan, setShowNewPlan] = useState(false);
    const [showLogModal, setShowLogModal] = useState(null); // planId or null
    const [detailPlan, setDetailPlan] = useState(null);

    // New plan form
    const [newCrop, setNewCrop] = useState('');
    const [newDisease, setNewDisease] = useState('');
    const [newSeverity, setNewSeverity] = useState('medium');
    const [newTreatment, setNewTreatment] = useState('');

    // Add log form
    const [logNote, setLogNote] = useState('');
    const [logAction, setLogAction] = useState('');
    const [logRecovery, setLogRecovery] = useState(0);
    const [logPhoto, setLogPhoto] = useState(null);

    const reload = useCallback(() => {
        setPlans(getTreatmentPlans());
        setStats(getTreatmentStats());
    }, []);

    useEffect(() => {
        const handler = () => reload();
        window.addEventListener('treatment-updated', handler);
        return () => window.removeEventListener('treatment-updated', handler);
    }, [reload]);

    const filteredPlans = plans.filter(p => p.status === activeTab);

    const handleCreatePlan = () => {
        if (!newCrop.trim() || !newDisease.trim()) return;
        createTreatmentPlan({
            crop: newCrop.trim(),
            disease: newDisease.trim(),
            severity: newSeverity,
            treatment: newTreatment.trim(),
        });
        setNewCrop(''); setNewDisease(''); setNewSeverity('medium'); setNewTreatment('');
        setShowNewPlan(false);
        reload();
    };

    const handleAddLog = () => {
        if (!logNote.trim() && !logAction.trim()) return;
        addLog(showLogModal, {
            note: logNote.trim(),
            action: logAction.trim(),
            recoveryPercent: logRecovery,
            photo: logPhoto,
        });
        setLogNote(''); setLogAction(''); setLogRecovery(0); setLogPhoto(null);
        setShowLogModal(null);
        reload();
        if (detailPlan) {
            setDetailPlan(getTreatmentPlans().find(p => p.id === detailPlan.id) || null);
        }
    };

    const handlePhotoUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setLogPhoto(reader.result);
        reader.readAsDataURL(file);
    };

    const handleStatusChange = (planId, status) => {
        updatePlanStatus(planId, status);
        reload();
        if (detailPlan?.id === planId) {
            setDetailPlan(getTreatmentPlans().find(p => p.id === planId) || null);
        }
    };

    const handleDelete = (planId) => {
        deleteTreatmentPlan(planId);
        reload();
        if (detailPlan?.id === planId) setDetailPlan(null);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {t('treatmentTracker') || 'Treatment Tracker'}
                    </h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        Track your crop treatment plans and recovery progress
                    </p>
                </div>
                <button
                    onClick={() => setShowNewPlan(true)}
                    className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/80 transition-colors"
                >
                    <Plus size={16} /> New Plan
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { label: 'Active', value: stats.active, color: 'text-blue-500', icon: Activity },
                    { label: 'Recovered', value: stats.recovered, color: 'text-green-500', icon: CircleCheck },
                    { label: 'Abandoned', value: stats.abandoned, color: 'text-gray-400', icon: Ban },
                    { label: 'Avg Recovery', value: `${stats.avgRecovery}%`, color: 'text-primary', icon: ClipboardCheck },
                ].map(s => (
                    <GlassCard key={s.label}>
                        <div className="flex items-center gap-3">
                            <s.icon size={20} className={s.color} />
                            <div>
                                <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{s.label}</p>
                                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                            </div>
                        </div>
                    </GlassCard>
                ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                {['active', 'recovered', 'abandoned'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => { setActiveTab(tab); setDetailPlan(null); }}
                        className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${activeTab === tab
                            ? `${STATUS_COLORS[tab].bg} ${STATUS_COLORS[tab].text} border border-current/20`
                            : isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="flex gap-6 flex-col lg:flex-row">
                {/* Plans List */}
                <div className={`${detailPlan ? 'lg:w-1/2' : 'w-full'} space-y-3`}>
                    {filteredPlans.length === 0 && (
                        <GlassCard>
                            <p className={`text-sm text-center py-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                No {activeTab} treatment plans.
                            </p>
                        </GlassCard>
                    )}
                    {filteredPlans.map(plan => (
                        <motion.div key={plan.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <GlassCard hover>
                                <button
                                    className="w-full text-left"
                                    onClick={() => setDetailPlan(detailPlan?.id === plan.id ? null : plan)}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                {plan.crop}
                                            </h3>
                                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{plan.disease}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${SEVERITY_COLORS[plan.severity]?.bg} ${SEVERITY_COLORS[plan.severity]?.text}`}>
                                                {plan.severity}
                                            </span>
                                            <ChevronRight size={14} className={`transition-transform ${detailPlan?.id === plan.id ? 'rotate-90' : ''} ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                                        </div>
                                    </div>

                                    {/* Recovery Bar */}
                                    <div className="mb-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Recovery</span>
                                            <span className={`text-xs font-bold ${plan.recoveryPercent > 70 ? 'text-green-500' : plan.recoveryPercent > 30 ? 'text-yellow-500' : 'text-red-500'}`}>
                                                {plan.recoveryPercent}%
                                            </span>
                                        </div>
                                        <div className={`h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                                            <div
                                                className={`h-full rounded-full transition-all ${plan.recoveryPercent > 70 ? 'bg-green-500' : plan.recoveryPercent > 30 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                                style={{ width: `${plan.recoveryPercent}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Meta */}
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[10px] flex items-center gap-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                            <Clock size={10} /> {daysSince(plan.startedAt)} days
                                        </span>
                                        <span className={`text-[10px] flex items-center gap-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                            <Calendar size={10} /> {plan.logs.length} logs
                                        </span>
                                    </div>
                                </button>

                                {/* Action buttons */}
                                {plan.status === 'active' && (
                                    <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setShowLogModal(plan.id); setLogRecovery(plan.recoveryPercent); }}
                                            className="flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-lg bg-primary/15 text-primary hover:bg-primary/25 transition-colors"
                                        >
                                            <Plus size={12} /> Add Log
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleStatusChange(plan.id, 'recovered'); }}
                                            className="flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors"
                                        >
                                            <CircleCheck size={12} /> Recovered
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDelete(plan.id); }}
                                            className="flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors ml-auto"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                )}
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>

                {/* Detail Panel */}
                {detailPlan && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:w-1/2"
                    >
                        <GlassCard>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {detailPlan.crop} — {detailPlan.disease}
                                </h3>
                                <button onClick={() => setDetailPlan(null)}>
                                    <X size={18} className={isDark ? 'text-gray-500' : 'text-gray-400'} />
                                </button>
                            </div>

                            {detailPlan.treatment && (
                                <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                    <strong>Treatment:</strong> {detailPlan.treatment}
                                </p>
                            )}

                            {/* Timeline */}
                            <h4 className={`text-xs font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Activity Timeline</h4>
                            <div className="space-y-4 relative">
                                <div className={`absolute left-3 top-0 bottom-0 w-0.5 ${isDark ? 'bg-white/10' : 'bg-gray-200'}`} />
                                {[...detailPlan.logs].reverse().map((log, i) => (
                                    <div key={i} className="flex gap-3 relative">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${i === 0 ? 'bg-primary' : isDark ? 'bg-white/20' : 'bg-gray-300'}`}>
                                            <Activity size={10} className="text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                                    {new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                                {log.recoveryPercent != null && (
                                                    <span className={`text-[10px] font-medium ${log.recoveryPercent > 70 ? 'text-green-500' : log.recoveryPercent > 30 ? 'text-yellow-500' : 'text-red-500'}`}>
                                                        {log.recoveryPercent}%
                                                    </span>
                                                )}
                                            </div>
                                            {log.action && (
                                                <p className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{log.action}</p>
                                            )}
                                            {log.note && (
                                                <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{log.note}</p>
                                            )}
                                            {log.photo && (
                                                <img src={log.photo} alt="Progress" className="mt-1 w-32 h-24 object-cover rounded-lg" />
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {detailPlan.logs.length === 0 && (
                                    <p className={`text-xs ml-10 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>No logs yet. Add your first log!</p>
                                )}
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </div>

            {/* New Plan Modal */}
            <AnimatePresence>
                {showNewPlan && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowNewPlan(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            className={`w-full max-w-md rounded-2xl p-6 ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white border border-gray-200'}`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>New Treatment Plan</h3>
                                <button onClick={() => setShowNewPlan(false)}><X size={18} className="text-gray-400" /></button>
                            </div>

                            <div className="space-y-3">
                                <input
                                    type="text" placeholder="Crop name (e.g., Tomato)"
                                    value={newCrop} onChange={e => setNewCrop(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`}
                                />
                                <input
                                    type="text" placeholder="Disease (e.g., Early Blight)"
                                    value={newDisease} onChange={e => setNewDisease(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`}
                                />
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Severity</label>
                                    <div className="flex gap-2 mt-1">
                                        {['low', 'medium', 'high', 'critical'].map(s => (
                                            <button
                                                key={s}
                                                onClick={() => setNewSeverity(s)}
                                                className={`px-3 py-1.5 rounded-lg text-xs capitalize font-medium transition-colors ${newSeverity === s
                                                    ? `${SEVERITY_COLORS[s].bg} ${SEVERITY_COLORS[s].text} border border-current/30`
                                                    : isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'
                                                    }`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <textarea
                                    placeholder="Treatment plan (optional)"
                                    value={newTreatment} onChange={e => setNewTreatment(e.target.value)}
                                    rows={3}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`}
                                />
                                <button
                                    onClick={handleCreatePlan}
                                    disabled={!newCrop.trim() || !newDisease.trim()}
                                    className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-40 hover:bg-primary/80 transition-colors"
                                >
                                    Create Plan
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Add Log Modal */}
            <AnimatePresence>
                {showLogModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowLogModal(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            className={`w-full max-w-md rounded-2xl p-6 ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white border border-gray-200'}`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Add Progress Log</h3>
                                <button onClick={() => setShowLogModal(null)}><X size={18} className="text-gray-400" /></button>
                            </div>

                            <div className="space-y-3">
                                <input
                                    type="text" placeholder="Action taken (e.g., Applied fungicide)"
                                    value={logAction} onChange={e => setLogAction(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`}
                                />
                                <textarea
                                    placeholder="Notes or observations..."
                                    value={logNote} onChange={e => setLogNote(e.target.value)}
                                    rows={2}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`}
                                />

                                {/* Recovery Slider */}
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Recovery</label>
                                        <span className={`text-sm font-bold ${logRecovery > 70 ? 'text-green-500' : logRecovery > 30 ? 'text-yellow-500' : 'text-red-500'}`}>{logRecovery}%</span>
                                    </div>
                                    <input
                                        type="range" min={0} max={100} step={5}
                                        value={logRecovery}
                                        onChange={e => setLogRecovery(Number(e.target.value))}
                                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-primary"
                                    />
                                </div>

                                {/* Photo Upload */}
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Progress Photo</label>
                                    {logPhoto ? (
                                        <div className="relative mt-1">
                                            <img src={logPhoto} alt="preview" className="w-full h-32 object-cover rounded-xl" />
                                            <button onClick={() => setLogPhoto(null)} className="absolute top-1 right-1 bg-black/60 rounded-full p-1">
                                                <X size={12} className="text-white" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className={`flex items-center justify-center gap-2 mt-1 w-full py-6 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${isDark ? 'border-white/10 text-gray-500 hover:border-white/20' : 'border-gray-200 text-gray-400 hover:border-gray-300'}`}>
                                            <Camera size={16} />
                                            <span className="text-xs">Upload Photo</span>
                                            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                                        </label>
                                    )}
                                </div>

                                <button
                                    onClick={handleAddLog}
                                    disabled={!logNote.trim() && !logAction.trim()}
                                    className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-40 hover:bg-primary/80 transition-colors"
                                >
                                    Save Log
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
