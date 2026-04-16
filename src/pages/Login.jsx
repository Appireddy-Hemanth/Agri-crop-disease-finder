import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, Eye, EyeOff, User, ArrowRight, MapPin, Globe, AlertTriangle, CheckCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { registerUser, loginUser } from '../services/userService';

// Indian states grouped by language, with display names
const INDIAN_STATES = [
    { name: 'Andhra Pradesh', lang: 'te' },
    { name: 'Telangana', lang: 'te' },
    { name: 'Tamil Nadu', lang: 'ta' },
    { name: 'Karnataka', lang: 'kn' },
    { name: 'Kerala', lang: 'ml' },
    { name: 'Maharashtra', lang: 'mr' },
    { name: 'Goa', lang: 'mr' },
    { name: 'West Bengal', lang: 'bn' },
    { name: 'Tripura', lang: 'bn' },
    { name: 'Gujarat', lang: 'gu' },
    { name: 'Punjab', lang: 'pa' },
    { name: 'Chandigarh', lang: 'pa' },
    { name: 'Odisha', lang: 'or' },
    { name: 'Uttar Pradesh', lang: 'hi' },
    { name: 'Madhya Pradesh', lang: 'hi' },
    { name: 'Rajasthan', lang: 'hi' },
    { name: 'Bihar', lang: 'hi' },
    { name: 'Jharkhand', lang: 'hi' },
    { name: 'Chhattisgarh', lang: 'hi' },
    { name: 'Uttarakhand', lang: 'hi' },
    { name: 'Himachal Pradesh', lang: 'hi' },
    { name: 'Haryana', lang: 'hi' },
    { name: 'Delhi', lang: 'hi' },
    { name: 'Jammu & Kashmir', lang: 'hi' },
    { name: 'Ladakh', lang: 'hi' },
    { name: 'Assam', lang: 'en' },
    { name: 'Meghalaya', lang: 'en' },
    { name: 'Manipur', lang: 'en' },
    { name: 'Mizoram', lang: 'en' },
    { name: 'Nagaland', lang: 'en' },
    { name: 'Arunachal Pradesh', lang: 'en' },
    { name: 'Sikkim', lang: 'en' },
].sort((a, b) => a.name.localeCompare(b.name));

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [selectedState, setSelectedState] = useState('');
    const [formName, setFormName] = useState('');
    const [formEmail, setFormEmail] = useState('');
    const [formPassword, setFormPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { isDark } = useTheme();
    const { lang, setLang, t, LANGUAGES } = useLanguage();
    const navigate = useNavigate();

    const handleStateChange = (e) => {
        const stateName = e.target.value;
        setSelectedState(stateName);
        if (stateName) {
            const stateObj = INDIAN_STATES.find(s => s.name === stateName);
            if (stateObj) setLang(stateObj.lang);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        setTimeout(() => {
            if (isLogin) {
                // Login
                const result = loginUser(formEmail, formPassword);
                if (result.success) {
                    // Save profile for Navbar display
                    localStorage.setItem('agrivision-profile', JSON.stringify({ name: result.user.name }));
                    window.dispatchEvent(new Event('profile-updated'));
                    navigate('/app');
                } else {
                    setError(result.error);
                }
            } else {
                // Register
                if (!formName.trim()) { setError('Please enter your full name'); setLoading(false); return; }
                if (!formEmail.trim()) { setError('Please enter your email'); setLoading(false); return; }
                if (formPassword.length < 4) { setError('Password must be at least 4 characters'); setLoading(false); return; }

                const result = registerUser({
                    name: formName.trim(),
                    email: formEmail.trim(),
                    password: formPassword,
                    state: selectedState,
                    language: lang,
                });
                if (result.success) {
                    // Auto-login after register
                    loginUser(formEmail.trim(), formPassword);
                    localStorage.setItem('agrivision-profile', JSON.stringify({ name: result.user.name }));
                    window.dispatchEvent(new Event('profile-updated'));
                    navigate('/app');
                } else {
                    setError(result.error);
                }
            }
            setLoading(false);
        }, 500);
    };

    return (
        <div className={`min-h-screen flex items-center justify-center px-4 relative overflow-hidden ${isDark ? 'bg-[#0a1f0a]' : 'bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50'}`}>
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6 }}
                className={`relative z-10 w-full max-w-md p-5 sm:p-8 rounded-3xl ${isDark ? 'glass-dark' : 'glass-light'}`}
            >
                {/* Logo */}
                <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                        <Leaf size={24} className="text-white" />
                    </div>
                    <span className="text-2xl font-bold text-gradient">AgriVision AI</span>
                </div>

                {/* State & Language Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {/* State Selector */}
                    <div className="relative">
                        <MapPin size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-green-500'} pointer-events-none z-10`} />
                        <select
                            value={selectedState}
                            onChange={handleStateChange}
                            className={`w-full pl-9 pr-2 py-2.5 rounded-xl text-xs outline-none border appearance-none cursor-pointer transition-all duration-300 ${isDark
                                ? 'bg-white/5 border-white/10 focus:border-primary/50 text-white'
                                : 'bg-white/60 border-green-200/50 focus:border-primary/50 text-gray-700'
                            }`}
                        >
                            <option value="" className={isDark ? 'bg-gray-900' : ''}>Select State</option>
                            {INDIAN_STATES.map(s => (
                                <option key={s.name} value={s.name} className={isDark ? 'bg-gray-900' : ''}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Language Selector */}
                    <div className="relative">
                        <Globe size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-green-500'} pointer-events-none z-10`} />
                        <select
                            value={lang}
                            onChange={(e) => setLang(e.target.value)}
                            className={`w-full pl-9 pr-2 py-2.5 rounded-xl text-xs outline-none border appearance-none cursor-pointer transition-all duration-300 ${isDark
                                ? 'bg-white/5 border-white/10 focus:border-primary/50 text-white'
                                : 'bg-white/60 border-green-200/50 focus:border-primary/50 text-gray-700'
                            }`}
                        >
                            {LANGUAGES.map(l => (
                                <option key={l.code} value={l.code} className={isDark ? 'bg-gray-900' : ''}>{l.native}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Toggle */}
                <div className={`flex rounded-xl p-1 mb-8 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                    {[{ key: 'login', val: true }, { key: 'register', val: false }].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setIsLogin(tab.val)}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${isLogin === tab.val
                                    ? 'gradient-bg text-white shadow-md'
                                    : isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                        >
                            {t(tab.key)}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl ${isDark ? 'bg-red-500/10 border border-red-500/20' : 'bg-red-50 border border-red-200'}`}
                        >
                            <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
                            <span className={`text-sm ${isDark ? 'text-red-300' : 'text-red-600'}`}>{error}</span>
                        </motion.div>
                    )}
                    <motion.div
                        key={isLogin ? 'login' : 'register'}
                        initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4"
                    >
                        {/* Name field (register only) */}
                        {!isLogin && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="relative"
                            >
                                <User size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                                <input
                                    type="text"
                                    placeholder={t('fullName')}
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all duration-300 border ${isDark
                                            ? 'bg-white/5 border-white/10 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-white placeholder:text-gray-500'
                                            : 'bg-white/60 border-green-200/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-gray-800 placeholder:text-gray-400'
                                        }`}
                                />
                            </motion.div>
                        )}

                        {/* Email */}
                        <div className="relative">
                            <Mail size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                            <input
                                type="email"
                                placeholder={t('emailPlaceholder')}
                                value={formEmail}
                                onChange={(e) => setFormEmail(e.target.value)}
                                required
                                className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all duration-300 border ${isDark
                                        ? 'bg-white/5 border-white/10 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-white placeholder:text-gray-500'
                                        : 'bg-white/60 border-green-200/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-gray-800 placeholder:text-gray-400'
                                    }`}
                            />
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <Lock size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder={t('passwordPlaceholder')}
                                value={formPassword}
                                onChange={(e) => setFormPassword(e.target.value)}
                                required
                                className={`w-full pl-11 pr-11 py-3.5 rounded-xl text-sm outline-none transition-all duration-300 border ${isDark
                                        ? 'bg-white/5 border-white/10 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-white placeholder:text-gray-500'
                                        : 'bg-white/60 border-green-200/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-gray-800 placeholder:text-gray-400'
                                    }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className={`absolute right-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </motion.div>

                    {isLogin && (
                        <div className="text-right">
                            <button type="button" className="text-xs text-primary hover:underline">{t('forgotPassword')}</button>
                        </div>
                    )}

                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full flex items-center justify-center gap-2 !py-3.5 disabled:opacity-60"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>{isLogin ? t('signIn') : t('createAccount')} <ArrowRight size={16} /></>
                        )}
                    </motion.button>
                </form>

                <p className={`text-center text-xs mt-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    {isLogin ? t('noAccount') + ' ' : t('haveAccount') + ' '}
                    <button onClick={() => setIsLogin(!isLogin)} className="text-primary font-medium hover:underline">
                        {isLogin ? t('register') : t('signIn')}
                    </button>
                </p>

                <Link to="/" className={`block text-center text-xs mt-4 ${isDark ? 'text-gray-600' : 'text-gray-400'} hover:text-primary transition-colors`}>
                    ← {t('backHome')}
                </Link>
            </motion.div>
        </div>
    );
}
