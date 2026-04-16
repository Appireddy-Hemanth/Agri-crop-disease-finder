import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import GlassCard from '../components/GlassCard';
import AnimatedCounter from '../components/AnimatedCounter';
import { useTheme } from '../context/ThemeContext';
import { TrendingUp, TrendingDown, Activity, Target, Scan, Bug } from 'lucide-react';
import { getScanHistory, getStats } from '../services/scanHistoryService';

export default function Analytics() {
    const { isDark } = useTheme();
    const allScans = getScanHistory();
    const historyStats = getStats();

    // Build monthly trend from real scans
    const monthlyData = useMemo(() => {
        const monthMap = {};
        allScans.forEach(s => {
            const d = new Date(s.date);
            const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
            if (!monthMap[key]) monthMap[key] = { month: key, scans: 0, diseased: 0 };
            monthMap[key].scans++;
            if (s.severity !== 'Healthy' && s.disease !== 'Healthy') monthMap[key].diseased++;
        });
        return Object.values(monthMap).slice(-6);
    }, [allScans]);

    // Disease distribution from real scans
    const diseaseDistribution = useMemo(() => {
        const counts = {};
        const colors = ['#E53935', '#FFB300', '#FF7043', '#66BB6A', '#42A5F5', '#AB47BC', '#26C6DA', '#8D6E63'];
        allScans.forEach(s => {
            if (s.disease && s.disease !== 'Healthy') {
                counts[s.disease] = (counts[s.disease] || 0) + 1;
            }
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }));
    }, [allScans]);

    // Severity distribution from real scans
    const severityData = useMemo(() => {
        const counts = { Healthy: 0, Mild: 0, Moderate: 0, Severe: 0 };
        allScans.forEach(s => {
            const sev = s.severity || 'Unknown';
            if (counts[sev] !== undefined) counts[sev]++;
        });
        return [
            { name: 'Healthy', count: counts.Healthy, color: '#43A047' },
            { name: 'Mild', count: counts.Mild, color: '#66BB6A' },
            { name: 'Moderate', count: counts.Moderate, color: '#FFB300' },
            { name: 'Severe', count: counts.Severe, color: '#E53935' },
        ];
    }, [allScans]);

    const stats = [
        { icon: Scan, label: 'Total Scans', value: historyStats.total, trend: '', up: true },
        { icon: Bug, label: 'Diseases Detected', value: historyStats.diseased, trend: '', up: true },
        { icon: Target, label: 'Avg Confidence', value: historyStats.avgConfidence, suffix: '%', decimals: 1, trend: '', up: true },
        { icon: Activity, label: 'Healthy Rate', value: historyStats.healthy, suffix: '%', decimals: 0, trend: '', up: true },
    ];

    const tooltipStyle = {
        backgroundColor: isDark ? 'rgba(15, 26, 15, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
        borderRadius: '12px',
        fontSize: '12px',
        color: isDark ? '#e8f5e9' : '#1b1b1b',
        padding: '8px 12px',
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Analytics</h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Disease trends, model performance, and scan insights</p>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <GlassCard key={i} delay={i * 0.1}>
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center">
                                <stat.icon size={16} className="text-white" />
                            </div>
                            <span className={`text-xs font-medium flex items-center gap-0.5 ${stat.up ? 'text-green-500' : 'text-blue-500'}`}>
                                {stat.value > 0 && (stat.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />)}
                            </span>
                        </div>
                        <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <AnimatedCounter end={stat.value} suffix={stat.suffix || ''} decimals={stat.decimals || 0} />
                        </div>
                        <div className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{stat.label}</div>
                    </GlassCard>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Monthly Trend */}
                <GlassCard hover={false} delay={0.2}>
                    <h3 className={`text-base font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Monthly Scan Trends</h3>
                    {monthlyData.length === 0 ? (
                        <div className={`flex items-center justify-center h-[260px] text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            No scan data yet — upload images to see trends
                        </div>
                    ) : (
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'} />
                            <XAxis dataKey="month" tick={{ fontSize: 12, fill: isDark ? '#9ca3af' : '#6b7280' }} axisLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: isDark ? '#9ca3af' : '#6b7280' }} axisLine={false} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Legend />
                            <Line type="monotone" dataKey="scans" stroke="#42A5F5" strokeWidth={2} dot={{ fill: '#42A5F5', r: 4 }} name="Total Scans" />
                            <Line type="monotone" dataKey="diseased" stroke="#E53935" strokeWidth={2} dot={{ fill: '#E53935', r: 4 }} name="Diseased" />
                        </LineChart>
                    </ResponsiveContainer>
                    )}
                </GlassCard>

                {/* Disease Pie Chart */}
                <GlassCard hover={false} delay={0.3}>
                    <h3 className={`text-base font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Disease Distribution</h3>
                    {diseaseDistribution.length === 0 ? (
                        <div className={`flex items-center justify-center h-[260px] text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            No disease data yet
                        </div>
                    ) : (
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie
                                data={diseaseDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={3}
                                dataKey="value"
                            >
                                {diseaseDistribution.map((entry, i) => (
                                    <Cell key={i} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={tooltipStyle} />
                            <Legend
                                verticalAlign="bottom"
                                formatter={(value) => <span className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{value}</span>}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    )}
                </GlassCard>
            </div>

            {/* Severity Bar Chart */}
            <GlassCard hover={false} delay={0.4}>
                <h3 className={`text-base font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Severity Distribution</h3>
                <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={severityData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'} />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: isDark ? '#9ca3af' : '#6b7280' }} axisLine={false} />
                        <YAxis tick={{ fontSize: 12, fill: isDark ? '#9ca3af' : '#6b7280' }} axisLine={false} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]} name="Scans">
                            {severityData.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </GlassCard>

            {/* AI Model Stats */}
            <GlassCard hover={false} delay={0.5}>
                <h3 className={`text-base font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Model Performance</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Precision', value: 97.2 },
                        { label: 'Recall', value: 96.8 },
                        { label: 'F1 Score', value: 97.0 },
                        { label: 'AUC-ROC', value: 99.1 },
                    ].map((metric, i) => (
                        <div key={i} className={`p-4 rounded-xl text-center ${isDark ? 'bg-white/5' : 'bg-green-50'}`}>
                            <div className={`text-2xl font-bold text-gradient`}>
                                <AnimatedCounter end={metric.value} suffix="%" decimals={1} />
                            </div>
                            <div className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{metric.label}</div>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    );
}
