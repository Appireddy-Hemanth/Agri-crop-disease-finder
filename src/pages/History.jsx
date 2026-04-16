import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Calendar, ChevronDown, Eye, Trash2, Inbox, Download, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { getScanHistory, deleteScan } from '../services/scanHistoryService';

const severityColors = {
    Severe: 'bg-red-500/10 text-red-500 border-red-500/20',
    Moderate: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    Mild: 'bg-green-500/10 text-green-500 border-green-500/20',
    Healthy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
};

export default function History() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [scanHistory, setScanHistory] = useState([]);
    const [search, setSearch] = useState('');
    const [filterCrop, setFilterCrop] = useState('All');
    const [filterSeverity, setFilterSeverity] = useState('All');

    useEffect(() => {
        setScanHistory(getScanHistory());
    }, []);

    const crops = ['All', ...new Set(scanHistory.map(s => s.crop))];
    const severities = ['All', 'Healthy', 'Mild', 'Moderate', 'Severe'];

    const filtered = scanHistory.filter(s => {
        const q = search.toLowerCase();
        if (q && !s.crop.toLowerCase().includes(q) && !s.disease.toLowerCase().includes(q)) return false;
        if (filterCrop !== 'All' && s.crop !== filterCrop) return false;
        if (filterSeverity !== 'All' && s.severity !== filterSeverity) return false;
        return true;
    });

    const handleView = (scan) => {
        navigate('/app/result', {
            state: {
                prediction: scan.prediction,
                kbMatch: scan.kbMatch,
                imageData: scan.imageData,
            }
        });
    };

    const handleDelete = (id) => {
        const updated = deleteScan(id);
        setScanHistory(updated);
    };

    const handleExportCSV = () => {
        if (filtered.length === 0) return;
        const headers = ['#', 'Crop', 'Disease', 'Part', 'Severity', 'Confidence', 'Date'];
        const rows = filtered.map((s, i) => [i + 1, s.crop, s.disease, s.part, s.severity, `${s.confidence}%`, s.date]);
        const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AgriVision_ScanHistory_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('scanHistory') || 'Scan History'}</h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t('browseScans') || 'Browse and filter your previous crop scans'}</p>
                </div>
                {scanHistory.length > 0 && (
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleExportCSV}
                        className="btn-primary flex items-center gap-2 text-sm w-fit"
                    >
                        <Download size={16} /> Export CSV
                    </motion.button>
                )}
            </motion.div>

            <GlassCard hover={false}>
                <div className="flex flex-col md:flex-row gap-3">
                    <div className={`flex items-center gap-2 flex-1 px-4 py-2.5 rounded-xl ${isDark ? 'bg-white/5' : 'bg-white/50'}`}>
                        <Search size={16} className="text-gray-400" />
                        <input type="text" placeholder={t('searchPlaceholder') || 'Search by crop or disease...'} value={search} onChange={(e) => setSearch(e.target.value)}
                            className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400" />
                    </div>
                    <select value={filterCrop} onChange={(e) => setFilterCrop(e.target.value)}
                        className={`px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 text-white' : 'bg-white/50 text-gray-800'}`}>
                        {crops.map(c => <option key={c} value={c} className={isDark ? 'bg-gray-900' : ''}>{c === 'All' ? (t('allCrops') || 'All Crops') : c}</option>)}
                    </select>
                    <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)}
                        className={`px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 text-white' : 'bg-white/50 text-gray-800'}`}>
                        {severities.map(s => <option key={s} value={s} className={isDark ? 'bg-gray-900' : ''}>{s === 'All' ? (t('allSeverities') || 'All Severities') : s}</option>)}
                    </select>
                </div>
            </GlassCard>

            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {t('showing') || 'Showing'} {filtered.length} {t('of') || 'of'} {scanHistory.length} {t('scans') || 'scans'}
            </p>

            {scanHistory.length === 0 ? (
                <GlassCard hover={false}>
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                        <Inbox size={48} className={`${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                        <p className={`text-lg font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {t('noHistory') || 'No scans yet'}
                        </p>
                        <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {t('noHistoryDesc') || 'Upload and scan a crop image to see your history here'}
                        </p>
                        <button onClick={() => navigate('/app/upload')} className="btn-primary text-sm mt-2">
                            {t('uploadScan') || 'Upload Scan'}
                        </button>
                    </div>
                </GlassCard>
            ) : (
                <GlassCard hover={false}>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'} border-b ${isDark ? 'border-white/5' : 'border-gray-200/50'}`}>
                                    {['#', t('crop') || 'Crop', t('disease') || 'Disease', t('part') || 'Part', t('severityLevel') || 'Severity', t('confidence') || 'Confidence', t('date') || 'Date', t('actions') || 'Actions'].map(h => (
                                        <th key={h} className="text-left pb-3 font-medium">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((scan, i) => (
                                    <motion.tr key={scan.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                                        className={`border-b last:border-b-0 ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-white/50'} transition-colors group`}>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{i + 1}</td>
                                        <td className="py-3 text-sm font-medium">{scan.crop}</td>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{scan.disease}</td>
                                        <td className={`py-3 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{scan.part}</td>
                                        <td className="py-3">
                                            <span className={`text-xs px-2.5 py-1 rounded-full border ${severityColors[scan.severity] || 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>{scan.severity}</span>
                                        </td>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{scan.confidence}%</td>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{scan.date}</td>
                                        <td className="py-3">
                                            <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleView(scan)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-primary/10 text-gray-500'}`}><Eye size={14} /></button>
                                                <button onClick={() => handleDelete(scan.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>
            )}
        </div>
    );
}
