import { useState, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Landmark, ExternalLink, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { findSchemes } from '../services/govSchemesService';
import GlassCard from './GlassCard';

export default function GovSchemes({ cropName }) {
    const { isDark } = useTheme();
    const [expandedId, setExpandedId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const schemes = useMemo(() => findSchemes(cropName), [cropName]);

    const filtered = useMemo(() => {
        if (!searchQuery.trim()) return schemes;
        const q = searchQuery.toLowerCase();
        return schemes.filter(s =>
            s.name.toLowerCase().includes(q) ||
            s.fullName.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q)
        );
    }, [schemes, searchQuery]);

    if (!schemes.length) return null;

    return (
        <GlassCard hover={false}>
            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                            <Landmark size={20} className="text-amber-500" />
                        </div>
                        <div>
                            <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                Government Schemes
                            </h3>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {schemes.length} schemes available for {cropName}
                            </p>
                        </div>
                    </div>
                    {/* Search */}
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                        <Search size={14} className="text-gray-400" />
                        <input
                            type="text"
                            placeholder="Filter schemes..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="bg-transparent outline-none text-sm w-32"
                        />
                    </div>
                </div>

                {/* Scheme Cards */}
                <div className="space-y-2">
                    {filtered.map((scheme, idx) => {
                        const isExpanded = expandedId === scheme.id;
                        return (
                            <motion.div
                                key={scheme.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`rounded-xl border overflow-hidden transition-all duration-300 ${isDark
                                    ? 'bg-white/5 border-white/10 hover:bg-white/8'
                                    : 'bg-white/60 border-gray-200 hover:bg-white/80'
                                    }`}
                            >
                                {/* Collapsed Row */}
                                <button
                                    onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-left"
                                >
                                    <span className="text-xl flex-shrink-0">{scheme.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                {scheme.name}
                                            </span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${scheme.colors.bg} ${scheme.colors.text} ${scheme.colors.border} border`}>
                                                {scheme.category}
                                            </span>
                                        </div>
                                        <p className={`text-xs mt-0.5 truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                            {scheme.fullName}
                                        </p>
                                    </div>
                                    <span className={`text-xs font-medium ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                        {scheme.benefit.split('.')[0]}
                                    </span>
                                    {isExpanded ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" />
                                        : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
                                </button>

                                {/* Expanded Details */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                            className="overflow-hidden"
                                        >
                                            <div className={`px-4 pb-4 pt-1 space-y-3 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                                                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                    {scheme.description}
                                                </p>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div className={`p-3 rounded-lg ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                                                        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Eligibility</span>
                                                        <p className={`text-xs mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{scheme.eligibility}</p>
                                                    </div>
                                                    <div className={`p-3 rounded-lg ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                                                        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Benefit</span>
                                                        <p className={`text-xs mt-1 ${isDark ? 'text-green-400' : 'text-green-600'} font-medium`}>{scheme.benefit}</p>
                                                    </div>
                                                </div>
                                                <a
                                                    href={scheme.website}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-all"
                                                >
                                                    <ExternalLink size={12} />
                                                    Apply on Official Website
                                                </a>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>

                {filtered.length === 0 && (
                    <p className={`text-sm text-center py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        No schemes match your search.
                    </p>
                )}
            </div>
        </GlassCard>
    );
}
