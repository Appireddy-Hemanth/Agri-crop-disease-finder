import { useState, useEffect, useCallback, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, AlertTriangle, Plus, X, Filter, Activity
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import { getAlerts, getSeverityStats, submitReport } from '../services/alertMapService';

const SEVERITY_CONFIG = {
    critical: { color: 'text-red-600', bg: 'bg-red-500/15', border: 'border-red-500/30', dot: 'bg-red-500' },
    high: { color: 'text-orange-500', bg: 'bg-orange-500/15', border: 'border-orange-500/30', dot: 'bg-orange-500' },
    medium: { color: 'text-yellow-500', bg: 'bg-yellow-500/15', border: 'border-yellow-500/30', dot: 'bg-yellow-500' },
    low: { color: 'text-green-500', bg: 'bg-green-500/15', border: 'border-green-500/30', dot: 'bg-green-500' },
};

const INDIA_STATES_MAP = [
    { name: 'Punjab', x: 32, y: 18 }, { name: 'Haryana', x: 34, y: 22 },
    { name: 'Uttar Pradesh', x: 45, y: 28 }, { name: 'Bihar', x: 57, y: 28 },
    { name: 'Rajasthan', x: 27, y: 30 }, { name: 'Gujarat', x: 20, y: 38 },
    { name: 'Madhya Pradesh', x: 38, y: 38 }, { name: 'Maharashtra', x: 35, y: 50 },
    { name: 'Telangana', x: 42, y: 55 }, { name: 'Andhra Pradesh', x: 45, y: 62 },
    { name: 'Karnataka', x: 35, y: 65 }, { name: 'Tamil Nadu', x: 42, y: 75 },
    { name: 'Kerala', x: 35, y: 78 }, { name: 'West Bengal', x: 62, y: 32 },
    { name: 'Odisha', x: 56, y: 42 }, { name: 'Himachal Pradesh', x: 34, y: 13 },
    { name: 'Delhi', x: 36, y: 24 },
];

function daysSinceReport(dateStr) {
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export default function AlertMap() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [alerts, setAlerts] = useState(() => getAlerts());
    const [stats, setStats] = useState(() => getSeverityStats());
    const [filterSeverity, setFilterSeverity] = useState('all');
    const [filterState, setFilterState] = useState('');
    const [showReportModal, setShowReportModal] = useState(false);
    const [selectedAlert, setSelectedAlert] = useState(null);

    // Report form
    const [reportDisease, setReportDisease] = useState('');
    const [reportCrop, setReportCrop] = useState('');
    const [reportSeverity, setReportSeverity] = useState('medium');
    const [reportState, setReportState] = useState('');
    const [reportDesc, setReportDesc] = useState('');

    const reload = useCallback(() => {
        setAlerts(getAlerts());
        setStats(getSeverityStats());
    }, []);

    useEffect(() => {
        window.addEventListener('alerts-updated', reload);
        return () => window.removeEventListener('alerts-updated', reload);
    }, [reload]);

    const filtered = useMemo(() => {
        let list = alerts;
        if (filterSeverity !== 'all') {
            list = list.filter(a => a.severity === filterSeverity);
        }
        if (filterState) {
            list = list.filter(a => a.state.toLowerCase().includes(filterState.toLowerCase()));
        }
        return list;
    }, [alerts, filterSeverity, filterState]);

    // Build heatmap data: aggregate alerts per state
    const stateHeatmap = useMemo(() => {
        const map = {};
        alerts.forEach(a => {
            if (!map[a.state]) map[a.state] = { count: 0, maxSeverity: 'low', diseases: new Set() };
            map[a.state].count++;
            map[a.state].diseases.add(a.disease);
            const sevOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            if (sevOrder[a.severity] > sevOrder[map[a.state].maxSeverity]) {
                map[a.state].maxSeverity = a.severity;
            }
        });
        Object.keys(map).forEach(k => { map[k].diseases = Array.from(map[k].diseases); });
        return map;
    }, [alerts]);

    const handleSubmitReport = () => {
        if (!reportDisease.trim() || !reportCrop.trim()) return;
        submitReport({
            disease: reportDisease.trim(),
            crop: reportCrop.trim(),
            severity: reportSeverity,
            state: reportState.trim() || 'Unknown',
            region: reportState.trim() || 'Unknown',
            description: reportDesc.trim(),
        });
        setReportDisease(''); setReportCrop(''); setReportSeverity('medium');
        setReportState(''); setReportDesc('');
        setShowReportModal(false);
        reload();
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {t('alertMap') || 'Pest & Disease Alert Map'}
                    </h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        Crowdsourced disease outbreaks across India — {stats.season.toUpperCase()} Season
                    </p>
                </div>
                <button onClick={() => setShowReportModal(true)}
                    className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl bg-red-500/15 text-red-500 hover:bg-red-500/25 transition-colors">
                    <AlertTriangle size={16} /> Report Outbreak
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { label: 'Critical', value: stats.stats.critical, config: SEVERITY_CONFIG.critical },
                    { label: 'High', value: stats.stats.high, config: SEVERITY_CONFIG.high },
                    { label: 'Medium', value: stats.stats.medium, config: SEVERITY_CONFIG.medium },
                    { label: 'Total Alerts', value: stats.total, config: { color: 'text-primary', bg: 'bg-primary/10' } },
                ].map(s => (
                    <GlassCard key={s.label}>
                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{s.label}</p>
                        <p className={`text-2xl font-bold ${s.config.color}`}>{s.value}</p>
                    </GlassCard>
                ))}
            </div>

            {/* Map + Alert List */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
                {/* India Map (CSS-based) */}
                <div className="lg:col-span-3">
                    <GlassCard>
                        <h3 className={`font-bold text-sm mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <MapPin size={14} className="inline mr-1" /> India Disease Heatmap
                        </h3>
                        <div className={`relative w-full rounded-xl overflow-hidden ${isDark ? 'bg-gray-900/50' : 'bg-green-50'}`} style={{ paddingBottom: '100%' }}>
                            {/* State dots on approximate positions */}
                            {INDIA_STATES_MAP.map(state => {
                                const data = stateHeatmap[state.name];
                                const sev = data?.maxSeverity || null;
                                const config = sev ? SEVERITY_CONFIG[sev] : null;
                                const size = data ? Math.min(8 + data.count * 2, 28) : 6;

                                return (
                                    <button
                                        key={state.name}
                                        onClick={() => setFilterState(filterState === state.name ? '' : state.name)}
                                        className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                                        style={{ left: `${state.x}%`, top: `${state.y}%` }}
                                        title={`${state.name}: ${data?.count || 0} alerts`}
                                    >
                                        <div
                                            className={`rounded-full transition-all ${config ? `${config.dot} animate-pulse` : isDark ? 'bg-gray-600' : 'bg-gray-300'} ${filterState === state.name ? 'ring-2 ring-white' : ''}`}
                                            style={{ width: `${size}px`, height: `${size}px` }}
                                        />
                                        <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded-lg text-[9px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 ${isDark ? 'bg-gray-800 text-white' : 'bg-white text-gray-800 shadow-md'}`}>
                                            {state.name} {data ? `(${data.count})` : ''}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        {/* Legend */}
                        <div className="flex items-center gap-4 mt-3 justify-center">
                            {Object.entries(SEVERITY_CONFIG).map(([key, cfg]) => (
                                <div key={key} className="flex items-center gap-1">
                                    <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                                    <span className={`text-[10px] capitalize ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{key}</span>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>

                {/* Alert Feed */}
                <div className="lg:col-span-2 space-y-3">
                    {/* Filters */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {['all', 'critical', 'high', 'medium', 'low'].map(sev => (
                            <button key={sev} onClick={() => setFilterSeverity(sev)}
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-medium capitalize whitespace-nowrap transition-colors ${filterSeverity === sev
                                    ? sev === 'all'
                                        ? 'bg-primary/15 text-primary border border-primary/30'
                                        : `${SEVERITY_CONFIG[sev]?.bg} ${SEVERITY_CONFIG[sev]?.color} border ${SEVERITY_CONFIG[sev]?.border}`
                                    : isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'
                                }`}>
                                {sev}
                            </button>
                        ))}
                    </div>

                    {filterState && (
                        <button onClick={() => setFilterState('')}
                            className={`text-xs px-3 py-1 rounded-full flex items-center gap-1 ${isDark ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                            <Filter size={10} /> {filterState} <X size={10} />
                        </button>
                    )}

                    <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                        {filtered.slice(0, 20).map((alert, i) => {
                            const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.medium;
                            return (
                                <motion.div key={alert.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                                    <button className="w-full text-left" onClick={() => setSelectedAlert(selectedAlert?.id === alert.id ? null : alert)}>
                                        <GlassCard hover>
                                            <div className="flex items-start gap-2">
                                                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${cfg.dot}`} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h4 className={`text-xs font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{alert.disease}</h4>
                                                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full capitalize ${cfg.bg} ${cfg.color}`}>{alert.severity}</span>
                                                    </div>
                                                    <p className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                        {alert.crop} · {alert.region}, {alert.state}
                                                    </p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className={`text-[9px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                                            📊 {alert.reportCount} reports
                                                        </span>
                                                        <span className={`text-[9px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                                            🕐 {daysSinceReport(alert.lastReported)}d ago
                                                        </span>
                                                    </div>

                                                    {selectedAlert?.id === alert.id && alert.source === 'user' && alert.description && (
                                                        <p className={`text-[10px] mt-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{alert.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </GlassCard>
                                    </button>
                                </motion.div>
                            );
                        })}
                        {filtered.length === 0 && (
                            <p className={`text-xs text-center py-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>No alerts match filters</p>
                        )}
                    </div>
                </div>
            </div>

            {/* State-wise Summary */}
            {Object.keys(stats.byRegion).length > 0 && (
                <GlassCard>
                    <h3 className={`font-bold text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        <Activity size={14} className="text-primary" /> State-wise Summary
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {Object.entries(stats.byRegion).sort((a, b) => b[1].alerts - a[1].alerts).map(([state, data]) => (
                            <button key={state} onClick={() => setFilterState(state)}
                                className={`text-left px-3 py-2 rounded-lg transition-colors ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'}`}>
                                <div className="flex items-center justify-between">
                                    <span className={`text-xs font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>{state}</span>
                                    <span className={`text-[10px] font-bold ${data.critical > 0 ? 'text-red-500' : 'text-primary'}`}>{data.alerts}</span>
                                </div>
                                <p className={`text-[9px] mt-0.5 truncate ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                    {data.diseases.slice(0, 2).join(', ')}
                                </p>
                            </button>
                        ))}
                    </div>
                </GlassCard>
            )}

            {/* Report Modal */}
            <AnimatePresence>
                {showReportModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowReportModal(false)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            className={`w-full max-w-md rounded-2xl p-6 ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white border border-gray-200'}`}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Report Disease Outbreak</h3>
                                <button onClick={() => setShowReportModal(false)}><X size={18} className="text-gray-400" /></button>
                            </div>
                            <div className="space-y-3">
                                <input type="text" placeholder="Disease name (e.g., Rice Blast)"
                                    value={reportDisease} onChange={e => setReportDisease(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <input type="text" placeholder="Crop affected (e.g., Rice)"
                                    value={reportCrop} onChange={e => setReportCrop(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <input type="text" placeholder="State / Region"
                                    value={reportState} onChange={e => setReportState(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Severity</label>
                                    <div className="flex gap-2 mt-1">
                                        {['low', 'medium', 'high', 'critical'].map(s => (
                                            <button key={s} onClick={() => setReportSeverity(s)}
                                                className={`px-3 py-1.5 rounded-lg text-xs capitalize font-medium transition-colors ${reportSeverity === s
                                                    ? `${SEVERITY_CONFIG[s].bg} ${SEVERITY_CONFIG[s].color} border ${SEVERITY_CONFIG[s].border}`
                                                    : isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'
                                                }`}>{s}</button>
                                        ))}
                                    </div>
                                </div>
                                <textarea placeholder="Additional description (optional)"
                                    value={reportDesc} onChange={e => setReportDesc(e.target.value)} rows={2}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <button onClick={handleSubmitReport}
                                    disabled={!reportDisease.trim() || !reportCrop.trim()}
                                    className="w-full py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium disabled:opacity-40 hover:bg-red-600 transition-colors">
                                    Submit Report
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
