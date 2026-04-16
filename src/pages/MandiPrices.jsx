import { useState, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, RefreshCw, Search, IndianRupee } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import { getMandiPrices, getCategories, refreshPrices } from '../services/mandiPriceService';

export default function MandiPrices() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [prices, setPrices] = useState(() => getMandiPrices());
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedItem, setExpandedItem] = useState(null);
    const categories = useMemo(() => ['All', ...getCategories()], []);

    const filtered = useMemo(() => {
        let list = prices;
        if (activeCategory !== 'All') {
            list = list.filter(p => p.category === activeCategory);
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(p => p.name.toLowerCase().includes(q));
        }
        return list;
    }, [prices, activeCategory, searchQuery]);

    const handleRefresh = () => {
        const fresh = refreshPrices();
        setPrices(fresh);
    };

    const TrendIcon = ({ value }) => {
        if (value > 0) return <TrendingUp size={14} className="text-green-500" />;
        if (value < 0) return <TrendingDown size={14} className="text-red-500" />;
        return <Minus size={14} className="text-gray-400" />;
    };

    const trendColor = (v) => v > 0 ? 'text-green-500' : v < 0 ? 'text-red-500' : 'text-gray-400';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {t('mandiPrices') || 'Mandi Prices'}
                    </h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        Live market prices for agricultural commodities (₹ per quintal)
                    </p>
                </div>
                <button
                    onClick={handleRefresh}
                    className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl transition-colors ${isDark ? 'bg-white/10 hover:bg-white/15 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                >
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl flex-1 ${isDark ? 'bg-white/5 border border-white/10' : 'bg-white/70 border border-gray-200'}`}>
                    <Search size={16} className="text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search commodity..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                    />
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${activeCategory === cat
                                ? 'bg-primary/15 text-primary border border-primary/30'
                                : isDark
                                    ? 'bg-white/5 text-gray-400 hover:bg-white/10'
                                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Price Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((item, idx) => {
                    const isExpanded = expandedItem === item.name;
                    return (
                        <motion.div
                            key={item.name}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                        >
                            <GlassCard hover={true}>
                                <button
                                    onClick={() => setExpandedItem(isExpanded ? null : item.name)}
                                    className="w-full text-left"
                                >
                                    {/* Header Row */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">{item.icon}</span>
                                            <div>
                                                <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.name}</h3>
                                                <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{item.category}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-1">
                                                <IndianRupee size={14} className={isDark ? 'text-white' : 'text-gray-900'} />
                                                <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                    {item.modalPrice.toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>/{item.unit}</span>
                                        </div>
                                    </div>

                                    {/* Price Range Bar */}
                                    <div className="mb-3">
                                        <div className={`h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-gray-200'} relative`}>
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-400"
                                                style={{
                                                    width: `${((item.modalPrice - item.lowPrice) / (item.highPrice - item.lowPrice)) * 100}%`,
                                                    marginLeft: '0',
                                                }}
                                            />
                                        </div>
                                        <div className="flex justify-between mt-1">
                                            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>₹{item.lowPrice.toLocaleString('en-IN')}</span>
                                            <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>₹{item.highPrice.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>

                                    {/* Trend */}
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1">
                                            <TrendIcon value={item.dailyChange} />
                                            <span className={`text-xs font-medium ${trendColor(item.dailyChange)}`}>
                                                {item.dailyChange > 0 ? '+' : ''}{item.dailyChange}%
                                            </span>
                                            <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>1D</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <TrendIcon value={item.weeklyChange} />
                                            <span className={`text-xs font-medium ${trendColor(item.weeklyChange)}`}>
                                                {item.weeklyChange > 0 ? '+' : ''}{item.weeklyChange}%
                                            </span>
                                            <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>7D</span>
                                        </div>
                                        {item.msp && (
                                            <span className={`text-[10px] ml-auto px-2 py-0.5 rounded-full font-medium ${item.modalPrice >= item.msp
                                                ? 'bg-green-500/10 text-green-500'
                                                : 'bg-red-500/10 text-red-500'
                                                }`}>
                                                MSP: ₹{item.msp.toLocaleString('en-IN')}
                                            </span>
                                        )}
                                    </div>
                                </button>

                                {/* Expanded Details */}
                                {isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        className="mt-3 pt-3 border-t border-white/10 space-y-3"
                                    >
                                        {/* Mini Chart */}
                                        <div>
                                            <h4 className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>7-Day Trend</h4>
                                            <div className="flex items-end gap-1 h-16">
                                                {item.history.map((h, i) => {
                                                    const maxP = Math.max(...item.history.map(x => x.price));
                                                    const minP = Math.min(...item.history.map(x => x.price));
                                                    const range = maxP - minP || 1;
                                                    const height = ((h.price - minP) / range) * 100;
                                                    return (
                                                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                                            <div
                                                                className={`w-full rounded-t-sm ${i === item.history.length - 1 ? 'bg-primary' : isDark ? 'bg-white/20' : 'bg-gray-300'}`}
                                                                style={{ height: `${Math.max(height, 8)}%` }}
                                                            />
                                                            <span className={`text-[8px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{h.day}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Mandi Prices */}
                                        <div>
                                            <h4 className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Mandi-wise Prices</h4>
                                            <div className="space-y-1">
                                                {item.mandis.map((m, mi) => (
                                                    <div key={mi} className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                                                        <div>
                                                            <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{m.name}</span>
                                                            <span className={`ml-2 text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{m.state}</span>
                                                        </div>
                                                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>₹{m.price.toLocaleString('en-IN')}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </GlassCard>
                        </motion.div>
                    );
                })}
            </div>

            {filtered.length === 0 && (
                <p className={`text-sm text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    No commodities match your search.
                </p>
            )}
        </div>
    );
}
