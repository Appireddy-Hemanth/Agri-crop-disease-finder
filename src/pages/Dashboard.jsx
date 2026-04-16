import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Scan, Bug, CheckCircle, TrendingUp, Upload, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import AnimatedCounter from '../components/AnimatedCounter';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { getScanHistory, getStats } from '../services/scanHistoryService';
import WeatherWidget from '../components/WeatherWidget';

export default function Dashboard() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [historyStats, setHistoryStats] = useState({ total: 0, diseased: 0, healthy: 0, avgConfidence: 0 });
    const [recentScans, setRecentScans] = useState([]);

    useEffect(() => {
        setHistoryStats(getStats());
        setRecentScans(getScanHistory().slice(0, 5));
    }, []);

    const stats = [
        { icon: Scan, labelKey: 'totalScans', value: historyStats.total, suffix: '', color: 'from-blue-500 to-cyan-500' },
        { icon: Bug, labelKey: 'diseasesFound', value: historyStats.diseased, suffix: '', color: 'from-red-500 to-orange-500' },
        { icon: CheckCircle, labelKey: 'healthyCrops', value: historyStats.healthy, suffix: '%', color: 'from-green-500 to-emerald-500' },
        { icon: Activity, labelKey: 'aiAccuracy', value: historyStats.avgConfidence, suffix: '%', decimals: 1, color: 'from-purple-500 to-pink-500' },
    ];

    const severityColors = {
        Severe: 'bg-red-500/10 text-red-500 border-red-500/20',
        Moderate: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
        Mild: 'bg-green-500/10 text-green-500 border-green-500/20',
        Healthy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('dashboard')}</h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t('resultDesc')}</p>
                </div>
                <Link to="/app/upload" className="btn-primary flex items-center gap-2 text-sm w-fit">
                    <Upload size={16} /> {t('newScan')}
                </Link>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <GlassCard key={i} delay={i * 0.1} className="relative overflow-hidden">
                        <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-3xl`} />
                        <div className="flex items-start justify-between">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                <stat.icon size={18} className="text-white" />
                            </div>
                        </div>
                        <div className={`text-3xl font-bold mt-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <AnimatedCounter end={stat.value} suffix={stat.suffix} decimals={stat.decimals || 0} />
                        </div>
                        <div className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t(stat.labelKey)}</div>
                    </GlassCard>
                ))}
            </div>

            {/* Recent Scans & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Recent Scans Table */}
                <GlassCard hover={false} className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('recentScans')}</h2>
                        <Link to="/app/history" className="text-xs text-primary hover:underline flex items-center gap-1">
                            View All <ArrowRight size={12} />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'} border-b ${isDark ? 'border-white/5' : 'border-gray-200/50'}`}>
                                    <th className="text-left pb-3 font-medium">Crop</th>
                                    <th className="text-left pb-3 font-medium">Disease</th>
                                    <th className="text-left pb-3 font-medium">Severity</th>
                                    <th className="text-left pb-3 font-medium">Confidence</th>
                                    <th className="text-left pb-3 font-medium">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentScans.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className={`py-8 text-center text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                            {t('noHistory') || 'No scans yet — upload an image to get started'}
                                        </td>
                                    </tr>
                                ) : recentScans.map((scan, i) => (
                                    <motion.tr
                                        key={scan.id || i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 + i * 0.1 }}
                                        onClick={() => navigate('/app/result', { state: { prediction: scan.prediction, kbMatch: scan.kbMatch, imageData: scan.imageData } })}
                                        className={`border-b last:border-b-0 ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-white/50'} transition-colors cursor-pointer`}
                                    >
                                        <td className="py-3 text-sm font-medium">{scan.crop}</td>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{scan.disease}</td>
                                        <td className="py-3">
                                            <span className={`text-xs px-2.5 py-1 rounded-full border ${severityColors[scan.severity] || 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>
                                                {scan.severity}
                                            </span>
                                        </td>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{scan.confidence}%</td>
                                        <td className={`py-3 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{scan.date}</td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>

                {/* Weather & Quick Actions */}
                <div className="space-y-6">
                    <WeatherWidget />

                <GlassCard hover={false}>
                    <h2 className={`text-lg font-semibold mb-5 ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('quickActions')}</h2>
                    <div className="space-y-3">
                        {[
                            { icon: Upload, label: 'Upload New Scan', path: '/app/upload', desc: 'Analyze a new crop image' },
                            { icon: Activity, label: 'View Analytics', path: '/app/analytics', desc: 'Check disease trends' },
                            { icon: Bug, label: 'Disease Library', path: '/app/result', desc: 'Browse known diseases' },
                        ].map((action, i) => (
                            <Link key={i} to={action.path}>
                                <motion.div
                                    whileHover={{ x: 4 }}
                                    className={`flex items-center gap-3 p-3 rounded-xl transition-all ${isDark ? 'hover:bg-white/5' : 'hover:bg-primary/5'}`}
                                >
                                    <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center flex-shrink-0">
                                        <action.icon size={16} className="text-white" />
                                    </div>
                                    <div>
                                        <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>{action.label}</div>
                                        <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{action.desc}</div>
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </GlassCard>
                </div>
            </div>
        </div>
    );
}
