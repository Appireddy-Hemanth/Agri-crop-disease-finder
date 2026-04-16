import { useState, useMemo, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Leaf, Plus, X, Bell, CheckCircle2, Circle, Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import {
    getAllCrops, getUserCrops, setUserCrops,
    getCropCalendar, getUpcomingTasks,
    toggleTask, isTaskCompleted,
    MONTHS, TASK_COLORS, CROP_CATEGORIES,
} from '../services/cropCalendarService';

export default function CropCalendar() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [selectedCrops, setSelectedCrops] = useState(() => getUserCrops());
    const [showSelector, setShowSelector] = useState(false);
    const [activeCrop, setActiveCrop] = useState(null);
    const [completedTasks, setCompletedTasks] = useState({});
    const [cropSearch, setCropSearch] = useState('');
    const [cropCategory, setCropCategory] = useState('all');
    const allCrops = useMemo(() => getAllCrops(), []);

    // Filtered crops for the selector modal
    const filteredCrops = useMemo(() => {
        let list = allCrops;
        if (cropCategory !== 'all') {
            list = list.filter(c => c.category === cropCategory);
        }
        if (cropSearch.trim()) {
            const q = cropSearch.toLowerCase();
            list = list.filter(c => c.name.toLowerCase().includes(q));
        }
        return list;
    }, [allCrops, cropSearch, cropCategory]);

    // User's state from profile (for zone detection)
    const userState = useMemo(() => {
        try {
            const p = JSON.parse(localStorage.getItem('agrivision-profile') || '{}');
            return p.state || p.location || '';
        } catch { return ''; }
    }, []);

    const currentMonth = new Date().getMonth() + 1; // 1-indexed

    // Upcoming tasks across all selected crops
    const upcoming = useMemo(() => {
        return getUpcomingTasks(userState, selectedCrops, 3);
    }, [selectedCrops, userState]);

    // Calendar for the active crop
    const calendar = useMemo(() => {
        if (!activeCrop) return null;
        return getCropCalendar(activeCrop, userState);
    }, [activeCrop, userState]);

    const handleAddCrop = useCallback((cropName) => {
        if (selectedCrops.includes(cropName)) return;
        const updated = [...selectedCrops, cropName];
        setSelectedCrops(updated);
        setUserCrops(updated);
        if (!activeCrop) setActiveCrop(cropName);
    }, [selectedCrops, activeCrop]);

    const handleRemoveCrop = useCallback((cropName) => {
        const updated = selectedCrops.filter(c => c !== cropName);
        setSelectedCrops(updated);
        setUserCrops(updated);
        if (activeCrop === cropName) setActiveCrop(updated[0] || null);
    }, [selectedCrops, activeCrop]);

    const handleToggleTask = useCallback((cropName, month, idx) => {
        const updated = toggleTask(cropName, month, idx);
        setCompletedTasks({ ...updated });
    }, []);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {t('cropCalendar') || 'Crop Calendar'}
                    </h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        Seasonal planner with sowing, fertilizing & harvesting schedules
                    </p>
                </div>
                <button
                    onClick={() => setShowSelector(true)}
                    className="btn-primary flex items-center gap-2 text-sm"
                >
                    <Plus size={16} /> Add Crop
                </button>
            </div>

            {/* Crop Selector Modal */}
            <AnimatePresence>
                {showSelector && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                        onClick={() => { setShowSelector(false); setCropSearch(''); setCropCategory('all'); }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className={`w-full max-w-lg rounded-2xl p-6 ${isDark ? 'glass-dark' : 'glass-light'} border ${isDark ? 'border-white/10' : 'border-gray-200'}`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Select Crops to Track</h3>
                                <button onClick={() => { setShowSelector(false); setCropSearch(''); setCropCategory('all'); }}>
                                    <X size={18} className="text-gray-400" />
                                </button>
                            </div>

                            {/* Search Input */}
                            <div className={`relative mb-3`}>
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={cropSearch}
                                    onChange={e => setCropSearch(e.target.value)}
                                    placeholder="Search crops..."
                                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all border ${isDark
                                        ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-primary/50'
                                        : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-primary/50'
                                        }`}
                                    autoFocus
                                />
                            </div>

                            {/* Category Tabs */}
                            <div className="flex gap-1.5 overflow-x-auto pb-3 mb-3 scrollbar-hide">
                                {Object.entries(CROP_CATEGORIES).map(([key, label]) => (
                                    <button
                                        key={key}
                                        onClick={() => setCropCategory(key)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${cropCategory === key
                                            ? 'bg-primary/15 text-primary border border-primary/30'
                                            : isDark
                                                ? 'bg-white/5 text-gray-400 hover:bg-white/10'
                                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                            }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>

                            {/* Crop Grid */}
                            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                                {filteredCrops.length === 0 ? (
                                    <p className={`col-span-2 text-center py-8 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                        No crops found for "{cropSearch}"
                                    </p>
                                ) : filteredCrops.map(crop => {
                                    const isSelected = selectedCrops.includes(crop.name);
                                    return (
                                        <button
                                            key={crop.name}
                                            onClick={() => isSelected ? handleRemoveCrop(crop.name) : handleAddCrop(crop.name)}
                                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${isSelected
                                                ? 'bg-primary/15 text-primary font-semibold border border-primary/30'
                                                : isDark
                                                    ? 'bg-white/5 hover:bg-white/10 text-gray-300'
                                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-600'
                                                }`}
                                        >
                                            <span className="text-lg">{crop.icon}</span>
                                            {crop.name}
                                            {isSelected && <CheckCircle2 size={14} className="ml-auto text-primary" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {selectedCrops.length === 0 ? (
                <GlassCard hover={false}>
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                            <CalendarDays size={28} className="text-primary" />
                        </div>
                        <div className="text-center">
                            <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>No Crops Selected</h3>
                            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                Add crops to see their seasonal calendar and upcoming tasks.
                            </p>
                        </div>
                        <button onClick={() => setShowSelector(true)} className="btn-primary flex items-center gap-2 text-sm">
                            <Plus size={16} /> Add Your First Crop
                        </button>
                    </div>
                </GlassCard>
            ) : (
                <>
                    {/* Crop Tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {selectedCrops.map(cropName => {
                            const crop = allCrops.find(c => c.name === cropName);
                            const isActive = activeCrop === cropName;
                            return (
                                <button
                                    key={cropName}
                                    onClick={() => setActiveCrop(cropName)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${isActive
                                        ? 'bg-primary/15 text-primary border border-primary/30'
                                        : isDark
                                            ? 'bg-white/5 hover:bg-white/10 text-gray-400'
                                            : 'bg-white/60 hover:bg-white/80 text-gray-500'
                                        }`}
                                >
                                    <span>{crop?.icon}</span>
                                    {cropName}
                                    <button
                                        onClick={e => { e.stopPropagation(); handleRemoveCrop(cropName); }}
                                        className="ml-1 hover:text-red-500"
                                    >
                                        <X size={12} />
                                    </button>
                                </button>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Upcoming Alerts */}
                        <div className="lg:col-span-1 space-y-4">
                            <GlassCard hover={false}>
                                <div className="flex items-center gap-2 mb-4">
                                    <Bell size={18} className="text-amber-500" />
                                    <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Upcoming Tasks</h3>
                                </div>
                                {upcoming.length > 0 ? (
                                    <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                                        {upcoming.slice(0, 12).map((task, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.03 }}
                                                className={`flex items-start gap-3 px-3 py-2.5 rounded-lg ${task.urgent
                                                    ? isDark ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-amber-50 border border-amber-200'
                                                    : isDark ? 'bg-white/5' : 'bg-gray-50'
                                                    }`}
                                            >
                                                <span className="text-lg mt-0.5">{task.typeConfig.icon}</span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs">{task.icon}</span>
                                                        <span className={`text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{task.crop}</span>
                                                        {task.urgent && (
                                                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-500 font-bold">NOW</span>
                                                        )}
                                                    </div>
                                                    <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{task.task}</p>
                                                    <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{task.month}</span>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className={`text-sm text-center py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                        No upcoming tasks in the next 3 months.
                                    </p>
                                )}
                            </GlassCard>
                        </div>

                        {/* Calendar View */}
                        <div className="lg:col-span-2">
                            {calendar ? (
                                <GlassCard hover={false}>
                                    <div className="space-y-4">
                                        {/* Calendar Header */}
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{calendar.icon}</span>
                                            <div>
                                                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{calendar.name}</h3>
                                                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                    Zone: {calendar.zone} {userState && `• ${userState}`}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Month Bar */}
                                        <div className="grid grid-cols-12 gap-1">
                                            {MONTHS.map((m, i) => {
                                                const month = i + 1;
                                                const isSow = calendar.seasons.sow?.includes(month);
                                                const isFert = calendar.seasons.fertilize?.includes(month);
                                                const isHarvest = calendar.seasons.harvest?.includes(month);
                                                const isCurrent = month === currentMonth;

                                                let bgClass = isDark ? 'bg-white/5' : 'bg-gray-50';
                                                if (isSow) bgClass = 'bg-green-500/15';
                                                else if (isHarvest) bgClass = 'bg-orange-500/15';
                                                else if (isFert) bgClass = 'bg-amber-500/15';

                                                return (
                                                    <div
                                                        key={m}
                                                        className={`text-center py-2 rounded-lg text-[10px] font-medium transition-all ${bgClass} ${isCurrent ? 'ring-2 ring-primary' : ''}`}
                                                    >
                                                        <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{m}</span>
                                                        <div className="flex justify-center gap-0.5 mt-1">
                                                            {isSow && <span className="w-1.5 h-1.5 rounded-full bg-green-500" />}
                                                            {isFert && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                                                            {isHarvest && <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Legend */}
                                        <div className="flex flex-wrap gap-4 text-xs">
                                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Sowing</span>
                                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Fertilizing</span>
                                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Harvesting</span>
                                        </div>

                                        {/* Task Checklist */}
                                        <div>
                                            <h4 className={`text-sm font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Task Timeline</h4>
                                            <div className="space-y-2">
                                                {calendar.tasks.map((task, idx) => {
                                                    const tc = TASK_COLORS[task.type] || TASK_COLORS.prep;
                                                    const completed = isTaskCompleted(activeCrop, task.month, idx) || completedTasks[`${activeCrop}__${task.month}__${idx}`];
                                                    const isCurrent = task.month === currentMonth;

                                                    return (
                                                        <motion.button
                                                            key={idx}
                                                            initial={{ opacity: 0, y: 5 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: idx * 0.04 }}
                                                            onClick={() => handleToggleTask(activeCrop, task.month, idx)}
                                                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${completed ? 'opacity-60' : ''} ${isCurrent
                                                                ? isDark ? 'bg-primary/10 border border-primary/20' : 'bg-primary/5 border border-primary/20'
                                                                : isDark ? 'bg-white/5 hover:bg-white/8' : 'bg-gray-50 hover:bg-gray-100'
                                                                }`}
                                                        >
                                                            {completed
                                                                ? <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
                                                                : <Circle size={16} className="text-gray-400 flex-shrink-0" />
                                                            }
                                                            <span className={`text-xs font-medium w-8 ${tc.text}`}>
                                                                {MONTHS[task.month - 1]}
                                                            </span>
                                                            <span className="text-sm">{tc.icon}</span>
                                                            <span className={`text-xs flex-1 ${completed ? 'line-through' : ''} ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                                                {task.task}
                                                            </span>
                                                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${tc.bg} ${tc.text} font-medium`}>
                                                                {task.type}
                                                            </span>
                                                        </motion.button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </GlassCard>
                            ) : (
                                <GlassCard hover={false}>
                                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                                        <Leaf size={32} className="text-primary" />
                                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                            Select a crop tab to view its calendar.
                                        </p>
                                    </div>
                                </GlassCard>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
