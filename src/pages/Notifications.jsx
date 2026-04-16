import { useState, useEffect, useCallback, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell, BellOff, Check, CheckCheck, Trash2, Settings, CloudRain,
    Bug, Pill, TrendingUp, CalendarDays, AlertCircle, RefreshCw
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import {
    getNotifications, refreshNotifications, markAsRead, markAllAsRead,
    clearNotifications, getUnreadCount, getPreferences, savePreferences,
    requestBrowserPermission
} from '../services/notificationService';

const TYPE_CONFIG = {
    weather: { icon: CloudRain, color: 'text-blue-500', bg: 'bg-blue-500/15' },
    pest: { icon: Bug, color: 'text-red-500', bg: 'bg-red-500/15' },
    treatment: { icon: Pill, color: 'text-purple-500', bg: 'bg-purple-500/15' },
    mandi: { icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/15' },
    calendar: { icon: CalendarDays, color: 'text-orange-500', bg: 'bg-orange-500/15' },
    system: { icon: AlertCircle, color: 'text-gray-400', bg: 'bg-gray-500/15' },
};

function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

function groupByDate(notifications) {
    const groups = {};
    notifications.forEach(n => {
        const d = new Date(n.timestamp);
        const today = new Date();
        const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
        let label;
        if (d.toDateString() === today.toDateString()) label = 'Today';
        else if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday';
        else label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

        if (!groups[label]) groups[label] = [];
        groups[label].push(n);
    });
    return groups;
}

export default function Notifications() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [notifications, setNotifications] = useState(() => {
        refreshNotifications();
        return getNotifications();
    });
    const [unreadCount, setUnreadCount] = useState(() => getUnreadCount());
    const [prefs, setPrefs] = useState(() => getPreferences());
    const [tab, setTab] = useState('notifications'); // notifications | settings
    const [filterType, setFilterType] = useState('all');
    const [browserPermission, setBrowserPermission] = useState(
        typeof Notification !== 'undefined' ? Notification.permission : 'denied'
    );

    const reload = useCallback(() => {
        setNotifications(getNotifications());
        setUnreadCount(getUnreadCount());
        setPrefs(getPreferences());
    }, []);

    // Listen for external changes (e.g. markAsRead dispatches event)
    useEffect(() => {
        const onUpdate = () => reload();
        window.addEventListener('notifications-updated', onUpdate);
        return () => window.removeEventListener('notifications-updated', onUpdate);
    }, [reload]);

    useEffect(() => {
        const interval = setInterval(() => {
            refreshNotifications();
            reload();
        }, 60000); // Refresh every minute
        return () => clearInterval(interval);
    }, [reload]);

    const filtered = useMemo(() => {
        if (filterType === 'all') return notifications;
        if (filterType === 'unread') return notifications.filter(n => !n.read);
        return notifications.filter(n => n.type === filterType);
    }, [notifications, filterType]);

    const grouped = useMemo(() => groupByDate(filtered), [filtered]);

    const handleMarkRead = (id) => {
        markAsRead(id);
        reload();
    };

    const handleMarkAllRead = () => {
        markAllAsRead();
        reload();
    };

    const handleClear = () => {
        clearNotifications();
        reload();
    };

    const handleTogglePref = (key) => {
        const updated = { ...prefs, [key]: !prefs[key] };
        savePreferences(updated);
        setPrefs(updated);
    };

    const handleRequestPermission = async () => {
        const perm = await requestBrowserPermission();
        setBrowserPermission(perm);
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {t('notifications') || 'Notifications'}
                    </h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={reload}
                        className={`p-2.5 rounded-xl transition-colors ${isDark ? 'bg-white/5 hover:bg-white/10 text-gray-400' : 'bg-gray-50 hover:bg-gray-100 text-gray-500'}`}>
                        <RefreshCw size={16} />
                    </button>
                    {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead}
                            className="flex items-center gap-1 text-sm px-3 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 transition-colors">
                            <CheckCheck size={14} /> Mark All Read
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1">
                {[
                    { id: 'notifications', label: 'Notifications', icon: Bell },
                    { id: 'settings', label: 'Preferences', icon: Settings },
                ].map(tb => (
                    <button key={tb.id} onClick={() => setTab(tb.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === tb.id
                            ? 'bg-primary/15 text-primary border border-primary/30'
                            : isDark ? 'text-gray-400 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-50'
                        }`}><tb.icon size={14} /> {tb.label}</button>
                ))}
            </div>

            {tab === 'notifications' && (
                <>
                    {/* Filter chips */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {['all', 'unread', 'weather', 'pest', 'treatment', 'mandi', 'calendar', 'system'].map(type => {
                            const cfg = TYPE_CONFIG[type];
                            return (
                                <button key={type} onClick={() => setFilterType(type)}
                                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-medium capitalize whitespace-nowrap transition-colors ${filterType === type
                                        ? cfg
                                            ? `${cfg.bg} ${cfg.color}`
                                            : 'bg-primary/15 text-primary border border-primary/30'
                                        : isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'
                                    }`}>
                                    {type}
                                    {type === 'unread' && unreadCount > 0 && (
                                        <span className="ml-1 bg-red-500 text-white text-[8px] px-1 rounded-full">{unreadCount}</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Notifications grouped by date */}
                    <div className="space-y-4">
                        {Object.entries(grouped).map(([date, items]) => (
                            <div key={date}>
                                <h3 className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{date}</h3>
                                <div className="space-y-1.5">
                                    {items.map((notif, i) => {
                                        const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.system;
                                        const Icon = cfg.icon;
                                        return (
                                            <motion.div key={notif.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}>
                                                <button className="w-full text-left" onClick={() => !notif.read && handleMarkRead(notif.id)}>
                                                    <div className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${notif.read
                                                        ? isDark ? 'bg-white/[0.02]' : 'bg-gray-50/50'
                                                        : isDark ? 'bg-white/5 border border-white/10' : 'bg-white border border-gray-200 shadow-sm'
                                                    }`}>
                                                        <div className={`p-2 rounded-lg shrink-0 ${cfg.bg}`}>
                                                            <Icon size={14} className={cfg.color} />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <h4 className={`text-xs font-semibold ${notif.read
                                                                    ? isDark ? 'text-gray-400' : 'text-gray-500'
                                                                    : isDark ? 'text-white' : 'text-gray-900'
                                                                }`}>{notif.title}</h4>
                                                                {!notif.read && <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                                                            </div>
                                                            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{notif.body}</p>
                                                            <span className={`text-[9px] mt-1 block ${isDark ? 'text-gray-700' : 'text-gray-300'}`}>
                                                                {timeAgo(notif.timestamp)}
                                                            </span>
                                                        </div>
                                                        {notif.read && (
                                                            <Check size={12} className={isDark ? 'text-gray-700' : 'text-gray-300'} />
                                                        )}
                                                    </div>
                                                </button>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>

                    {filtered.length === 0 && (
                        <div className="text-center py-10">
                            <BellOff size={36} className={`mx-auto mb-3 ${isDark ? 'text-gray-700' : 'text-gray-300'}`} />
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                {filterType === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                            </p>
                        </div>
                    )}

                    {notifications.length > 0 && (
                        <div className="flex justify-center">
                            <button onClick={handleClear}
                                className="flex items-center gap-1 text-xs text-red-400 hover:text-red-500 transition-colors px-3 py-2 rounded-lg hover:bg-red-500/10">
                                <Trash2 size={12} /> Clear All Notifications
                            </button>
                        </div>
                    )}
                </>
            )}

            {tab === 'settings' && (
                <div className="space-y-4">
                    {/* Browser Permission */}
                    <GlassCard>
                        <h3 className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Browser Notifications</h3>
                        <p className={`text-[11px] mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            Allow browser push notifications for real-time alerts even when the app is in background.
                        </p>
                        {browserPermission === 'granted' ? (
                            <div className="flex items-center gap-2 text-green-500 text-xs">
                                <Check size={14} /> Browser notifications enabled
                            </div>
                        ) : browserPermission === 'denied' ? (
                            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                Notifications blocked. Please enable in browser settings.
                            </p>
                        ) : (
                            <button onClick={handleRequestPermission}
                                className="px-4 py-2 rounded-xl bg-primary/15 text-primary text-xs font-medium hover:bg-primary/25 transition-colors">
                                <Bell size={12} className="inline mr-1" /> Enable Notifications
                            </button>
                        )}
                    </GlassCard>

                    {/* Notification Types */}
                    <GlassCard>
                        <h3 className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Notification Preferences</h3>
                        <div className="space-y-2">
                            {[
                                { key: 'weather', label: 'Weather Alerts', desc: 'Rain, temperature & humidity warnings' },
                                { key: 'pest', label: 'Pest & Disease Alerts', desc: 'Outbreak warnings in your region' },
                                { key: 'treatment', label: 'Treatment Reminders', desc: 'Scheduled spray & fertilizer reminders' },
                                { key: 'mandi', label: 'Mandi Price Updates', desc: 'Daily market price changes' },
                                { key: 'calendar', label: 'Crop Calendar', desc: 'Planting & harvesting reminders' },
                                { key: 'system', label: 'System Updates', desc: 'App updates & announcements' },
                            ].map(item => {
                                const cfg = TYPE_CONFIG[item.key];
                                const Icon = cfg.icon;
                                return (
                                    <div key={item.key} className={`flex items-center justify-between p-3 rounded-xl ${isDark ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${cfg.bg}`}>
                                                <Icon size={14} className={cfg.color} />
                                            </div>
                                            <div>
                                                <span className={`text-xs font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.label}</span>
                                                <p className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{item.desc}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => handleTogglePref(item.key)}
                                            className={`w-10 h-6 rounded-full transition-colors relative ${prefs[item.key] !== false ? 'bg-primary' : isDark ? 'bg-gray-700' : 'bg-gray-300'}`}>
                                            <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${prefs[item.key] !== false ? 'translate-x-5' : 'translate-x-1'}`} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    );
}
