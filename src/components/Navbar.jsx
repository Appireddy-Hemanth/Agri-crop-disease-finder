import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, User, Sun, Moon, ChevronDown, X, Globe, Settings, HelpCircle, LogOut, UserCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { logoutUser } from '../services/userService';
import { getNotifications, refreshNotifications, markAsRead, getUnreadCount } from '../services/notificationService';
import VoiceSearch from './VoiceSearch';

export default function Navbar() {
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const { lang, setLang, t, LANGUAGES } = useLanguage();
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showLang, setShowLang] = useState(false);
    const [searchFocused, setSearchFocused] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [profileName, setProfileName] = useState('');
    const notifRef = useRef(null);
    const profRef = useRef(null);

    // Load profile name from localStorage and listen for updates
    useEffect(() => {
        const loadName = () => {
            try {
                const raw = localStorage.getItem('agrivision-profile');
                if (raw) {
                    const p = JSON.parse(raw);
                    setProfileName(p.name || '');
                }
            } catch { /* ignore */ }
        };
        loadName();
        window.addEventListener('profile-updated', loadName);
        return () => window.removeEventListener('profile-updated', loadName);
    }, []);
    const langRef = useRef(null);

    // Live notifications from service
    const [notifications, setNotifications] = useState(() => {
        refreshNotifications();
        return getNotifications().slice(0, 5);
    });
    const [unreadCount, setUnreadCount] = useState(() => getUnreadCount());

    useEffect(() => {
        const onUpdate = () => {
            setNotifications(getNotifications().slice(0, 5));
            setUnreadCount(getUnreadCount());
        };
        window.addEventListener('notifications-updated', onUpdate);
        return () => window.removeEventListener('notifications-updated', onUpdate);
    }, []);

    const handleNotifClick = (notif) => {
        markAsRead(notif.id);
        setShowNotifications(false);
        navigate('/app/notifications');
    };

    const timeAgo = (dateStr) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `${days}d ago`;
    };

    useEffect(() => {
        const handleClick = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
            if (profRef.current && !profRef.current.contains(e.target)) setShowProfile(false);
            if (langRef.current && !langRef.current.contains(e.target)) setShowLang(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <header className={`sticky top-0 z-30 px-2 sm:px-4 md:px-6 py-2 sm:py-3 ${isDark ? 'glass-dark' : 'glass-light'} border-b ${isDark ? 'border-white/10' : 'border-green-200/50'}`}>
            <div className="flex items-center justify-between gap-2 sm:gap-4 w-full max-w-full">
                {/* Search */}
                <div className="flex-1 min-w-0 max-w-md">
                    <div className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all duration-300 ${searchFocused
                            ? `ring-2 ring-primary/50 ${isDark ? 'bg-white/10' : 'bg-white/80'}`
                            : `${isDark ? 'bg-white/5' : 'bg-white/50'}`
                        }`}>
                        <Search size={16} className={`flex-shrink-0 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                        <input
                            type="text"
                            placeholder={t('searchPlaceholder')}
                            value={searchText}
                            onChange={e => setSearchText(e.target.value)}
                            className="flex-1 min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-400"
                            onFocus={() => setSearchFocused(true)}
                            onBlur={() => setSearchFocused(false)}
                        />
                        <VoiceSearch onResult={(text) => setSearchText(text)} />
                    </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    {/* Language Selector */}
                    <div ref={langRef} className="relative">
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => { setShowLang(!showLang); setShowNotifications(false); setShowProfile(false); }}
                            className={`p-2 sm:p-2.5 rounded-xl transition-all duration-300 ${isDark ? 'bg-white/5 hover:bg-white/10 text-gray-300' : 'bg-primary/5 hover:bg-primary/10 text-gray-600'}`}
                            title={t('language')}
                        >
                            <Globe size={16} className="sm:w-[18px] sm:h-[18px]" />
                        </motion.button>
                        <AnimatePresence>
                            {showLang && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                    className={`absolute right-0 mt-2 w-44 sm:w-48 rounded-2xl overflow-hidden ${isDark ? 'bg-gray-900 border-white/10' : 'bg-white border-green-200/50'} border max-h-72 overflow-y-auto z-50 shadow-xl`}
                                >
                                    <div className="px-3 py-2 border-b border-white/10">
                                        <span className="text-xs font-semibold text-gray-400">{t('language')}</span>
                                    </div>
                                    {LANGUAGES.map((l) => (
                                        <button
                                            key={l.code}
                                            onClick={() => { setLang(l.code); setShowLang(false); }}
                                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-white/5 transition-colors flex items-center justify-between ${
                                                lang === l.code ? 'text-primary font-semibold' : ''
                                            }`}
                                        >
                                            <span>{l.native}</span>
                                            {lang === l.code && <span className="text-primary">✓</span>}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Theme Toggle */}
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={toggleTheme}
                        className={`p-2 sm:p-2.5 rounded-xl transition-all duration-300 ${isDark ? 'bg-white/5 hover:bg-white/10 text-yellow-400' : 'bg-primary/5 hover:bg-primary/10 text-primary'}`}
                    >
                        <AnimatePresence mode="wait">
                            {isDark ? (
                                <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                    <Sun size={18} />
                                </motion.div>
                            ) : (
                                <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                    <Moon size={18} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.button>

                    {/* Notifications */}
                    <div ref={notifRef} className="relative">
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
                            className={`p-2 sm:p-2.5 rounded-xl transition-all duration-300 relative ${isDark ? 'bg-white/5 hover:bg-white/10 text-gray-300' : 'bg-primary/5 hover:bg-primary/10 text-gray-600'}`}
                        >
                            <Bell size={16} className="sm:w-[18px] sm:h-[18px]" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-error rounded-full flex items-center justify-center">
                                    <span className="text-[10px] font-bold text-white leading-none">{unreadCount > 9 ? '9+' : unreadCount}</span>
                                </span>
                            )}
                        </motion.button>

                        <AnimatePresence>
                            {showNotifications && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                    className={`absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl overflow-hidden ${isDark ? 'bg-gray-900 border-white/10' : 'bg-white border-green-200/50'} border z-50 shadow-xl`}
                                >
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                                        <h3 className="font-semibold text-sm">Notifications</h3>
                                        <button onClick={() => setShowNotifications(false)}>
                                            <X size={16} className="text-gray-400" />
                                        </button>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <div className="px-4 py-6 text-center text-sm text-gray-400">No notifications</div>
                                        ) : (
                                            notifications.map((n) => (
                                                <div
                                                    key={n.id}
                                                    onClick={() => handleNotifClick(n)}
                                                    className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${!n.read ? '' : 'opacity-60'}`}
                                                >
                                                    <div className="flex items-start gap-2">
                                                        {n.icon && <span className="text-base flex-shrink-0 mt-0.5">{n.icon}</span>}
                                                        <div className="min-w-0">
                                                            <p className={`text-sm font-medium ${!n.read ? '' : 'font-normal'}`}>{n.title}</p>
                                                            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.body}</p>
                                                            <span className="text-xs text-gray-500 mt-1 block">{n.timestamp ? timeAgo(n.timestamp) : ''}</span>
                                                        </div>
                                                        {!n.read && <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    {notifications.length > 0 && (
                                        <button
                                            onClick={() => { setShowNotifications(false); navigate('/app/notifications'); }}
                                            className={`w-full text-center text-xs font-medium py-2.5 transition-colors ${isDark ? 'text-primary hover:bg-white/5' : 'text-primary hover:bg-green-50'}`}
                                        >
                                            View All Notifications
                                        </button>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Profile */}
                    <div ref={profRef} className="relative">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
                            className={`flex items-center gap-1 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-xl transition-all duration-300 ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-primary/5 hover:bg-primary/10'}`}
                        >
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg gradient-bg flex items-center justify-center">
                                <User size={14} className="text-white sm:w-[16px] sm:h-[16px]" />
                            </div>
                            <span className="text-sm font-medium hidden md:block max-w-[80px] truncate">{profileName || t('farmer')}</span>
                            <ChevronDown size={12} className="text-gray-400 hidden sm:block" />
                        </motion.button>

                        <AnimatePresence>
                            {showProfile && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                    className={`absolute right-0 mt-2 w-48 rounded-2xl overflow-hidden ${isDark ? 'bg-gray-900 border-white/10' : 'bg-white border-green-200/50'} border z-50 shadow-xl`}
                                >
                                    <button onClick={() => { navigate('/app/settings?tab=profile'); setShowProfile(false); }} className={`w-full text-left px-4 py-2.5 text-sm ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors flex items-center gap-2`}>
                                        <UserCircle size={16} className="text-gray-400" /> Profile
                                    </button>
                                    <button onClick={() => { navigate('/app/settings'); setShowProfile(false); }} className={`w-full text-left px-4 py-2.5 text-sm ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors flex items-center gap-2`}>
                                        <Settings size={16} className="text-gray-400" /> Settings
                                    </button>
                                    <button onClick={() => { navigate('/app/settings?tab=help'); setShowProfile(false); }} className={`w-full text-left px-4 py-2.5 text-sm ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors flex items-center gap-2`}>
                                        <HelpCircle size={16} className="text-gray-400" /> Help
                                    </button>
                                    <div className={`border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                                        <button onClick={() => { logoutUser(); navigate('/'); setShowProfile(false); }} className={`w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2`}>
                                            <LogOut size={16} /> Logout
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
}
