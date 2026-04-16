import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Upload, FileSearch, BarChart3, History,
    Settings, LogOut, ChevronLeft, ChevronRight, Leaf, BookOpen,
    CalendarDays, Images, TrendingUp, ClipboardCheck,
    Calculator, MapPin, UserCheck, MessageCircle, Bell,
    Menu, X
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { logoutUser } from '../services/userService';

const menuKeys = [
    { path: '/app', icon: LayoutDashboard, key: 'dashboard', end: true },
    { path: '/app/upload', icon: Upload, key: 'uploadScan' },
    { path: '/app/result', icon: FileSearch, key: 'scanResults' },
    { path: '/app/analytics', icon: BarChart3, key: 'analytics' },
    { path: '/app/history', icon: History, key: 'history' },
    { path: '/app/encyclopedia', icon: BookOpen, key: 'encyclopedia' },
    { path: '/app/calendar', icon: CalendarDays, key: 'cropCalendar' },
    { path: '/app/batch-scan', icon: Images, key: 'batchScan' },
    { path: '/app/mandi', icon: TrendingUp, key: 'mandiPrices' },
    { path: '/app/treatment-tracker', icon: ClipboardCheck, key: 'treatmentTracker' },
    { path: '/app/cost-calculator', icon: Calculator, key: 'costCalculator' },
    { path: '/app/alerts', icon: MapPin, key: 'alertMap' },
    { path: '/app/experts', icon: UserCheck, key: 'expertConsult' },
    { path: '/app/forum', icon: MessageCircle, key: 'forum' },
    { path: '/app/notifications', icon: Bell, key: 'notifications' },
    { path: '/app/settings', icon: Settings, key: 'settings' },
];

// Bottom nav shows first 4 + a "More" button
const BOTTOM_NAV_COUNT = 4;

export default function Sidebar({ collapsed, setCollapsed }) {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const [moreOpen, setMoreOpen] = useState(false);
    const drawerRef = useRef(null);
    const menuItems = menuKeys.map(item => ({ ...item, label: t(item.key) }));

    const bottomNavItems = menuItems.slice(0, BOTTOM_NAV_COUNT);
    const moreItems = menuItems.slice(BOTTOM_NAV_COUNT);

    // Is current route in the "more" section?
    const isMoreActive = moreItems.some(item =>
        item.end ? location.pathname === item.path : location.pathname.startsWith(item.path)
    );

    // Close drawer on route change
    useEffect(() => {
        setMoreOpen(false);
    }, [location.pathname]);

    // Close drawer on outside click
    useEffect(() => {
        if (!moreOpen) return;
        const handleClick = (e) => {
            if (drawerRef.current && !drawerRef.current.contains(e.target)) {
                setMoreOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('touchstart', handleClick);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('touchstart', handleClick);
        };
    }, [moreOpen]);

    return (
        <>
            {/* Mobile Bottom Nav */}
            <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-50 ${isDark ? 'glass-dark' : 'glass-light'} border-t ${isDark ? 'border-white/10' : 'border-green-200/50'} safe-area-bottom`}>
                <div className="flex justify-around items-center py-1.5 sm:py-2 px-1">
                    {bottomNavItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `flex flex-col items-center gap-0.5 p-1.5 sm:p-2 rounded-xl transition-all duration-300 ${isActive
                                    ? 'text-primary bg-primary/10'
                                    : isDark ? 'text-gray-400 hover:text-primary-light' : 'text-gray-500 hover:text-primary'
                                }`
                            }
                        >
                            <item.icon size={18} />
                            <span className="text-[9px] sm:text-[10px] font-medium leading-tight">{item.label.split(' ')[0]}</span>
                        </NavLink>
                    ))}
                    {/* More button */}
                    <button
                        onClick={() => setMoreOpen(!moreOpen)}
                        className={`flex flex-col items-center gap-0.5 p-1.5 sm:p-2 rounded-xl transition-all duration-300 ${
                            moreOpen || isMoreActive
                                ? 'text-primary bg-primary/10'
                                : isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}
                    >
                        <Menu size={18} />
                        <span className="text-[9px] sm:text-[10px] font-medium leading-tight">More</span>
                    </button>
                </div>
            </nav>

            {/* Mobile "More" Drawer */}
            <AnimatePresence>
                {moreOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="md:hidden fixed inset-0 bg-black/50 z-[55]"
                            onClick={() => setMoreOpen(false)}
                        />
                        {/* Drawer */}
                        <motion.div
                            ref={drawerRef}
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className={`md:hidden fixed bottom-0 left-0 right-0 z-[60] rounded-t-2xl max-h-[75vh] overflow-y-auto ${isDark ? 'glass-dark' : 'glass-light'} border-t ${isDark ? 'border-white/10' : 'border-green-200/50'}`}
                        >
                            {/* Handle bar */}
                            <div className="flex justify-center pt-3 pb-1">
                                <div className={`w-10 h-1 rounded-full ${isDark ? 'bg-white/20' : 'bg-gray-300'}`} />
                            </div>
                            {/* Header */}
                            <div className="flex items-center justify-between px-4 pb-2">
                                <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>All Features</h3>
                                <button onClick={() => setMoreOpen(false)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                                    <X size={16} />
                                </button>
                            </div>
                            {/* Grid of items */}
                            <div className="grid grid-cols-4 gap-1 px-3 pb-6">
                                {moreItems.map((item) => {
                                    const isActive = item.end
                                        ? location.pathname === item.path
                                        : location.pathname.startsWith(item.path);
                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            className={`flex flex-col items-center gap-1 py-3 px-1 rounded-xl transition-all ${
                                                isActive
                                                    ? 'text-primary bg-primary/10'
                                                    : isDark ? 'text-gray-400 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-50'
                                            }`}
                                        >
                                            <item.icon size={20} />
                                            <span className="text-[10px] font-medium text-center leading-tight">{item.label}</span>
                                        </NavLink>
                                    );
                                })}
                            </div>
                            {/* Logout */}
                            <div className={`px-3 pb-4 pt-1 border-t ${isDark ? 'border-white/10' : 'border-gray-200/50'}`}>
                                <button
                                    onClick={() => { logoutUser(); setMoreOpen(false); navigate('/'); }}
                                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium ${isDark ? 'text-red-400 hover:bg-red-500/10' : 'text-red-500 hover:bg-red-50'}`}
                                >
                                    <LogOut size={16} /> {t('logout')}
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Desktop Sidebar */}
            <motion.aside
                animate={{ width: collapsed ? 72 : 260 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className={`hidden md:flex flex-col fixed left-0 top-0 h-screen z-40 ${isDark ? 'glass-dark' : 'glass-light'} border-r ${isDark ? 'border-white/10' : 'border-green-200/50'}`}
            >
                {/* Logo */}
                <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
                    <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center flex-shrink-0">
                        <Leaf size={22} className="text-white" />
                    </div>
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h1 className="text-lg font-bold text-gradient whitespace-nowrap">AgriVision AI</h1>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Menu Items */}
                <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `group flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 relative ${isActive
                                    ? `${isDark ? 'bg-primary/20 text-primary-light' : 'bg-primary/10 text-primary'} shadow-lg shadow-primary/10`
                                    : `${isDark ? 'text-gray-400 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-primary hover:bg-primary/5'}`
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive && (
                                        <motion.div
                                            layoutId="sidebar-active"
                                            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full"
                                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <item.icon size={20} className="flex-shrink-0" />
                                    <AnimatePresence>
                                        {!collapsed && (
                                            <motion.span
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -10 }}
                                                className="text-sm font-medium whitespace-nowrap"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Collapse Toggle */}
                <div className="p-3 border-t border-white/10">
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-300 ${isDark ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-primary/5 text-gray-500'}`}
                    >
                        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-sm"
                                >
                                    {t('collapse')}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    <button
                        onClick={() => { logoutUser(); navigate('/'); }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl transition-all duration-300 ${isDark ? 'text-red-400 hover:bg-red-500/10' : 'text-red-500 hover:bg-red-50'}`}
                    >
                        <LogOut size={20} className="flex-shrink-0" />
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="text-sm font-medium"
                                >
                                    {t('logout')}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </motion.aside>
        </>
    );
}
