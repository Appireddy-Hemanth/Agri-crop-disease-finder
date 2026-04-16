import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Leaf, Upload, BarChart3, Shield, Microscope, Zap, ArrowRight, Check, ChevronRight, MapPin, Globe } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';

// Indian states mapped to language codes
const INDIAN_STATES = [
    { name: 'Andhra Pradesh', lang: 'te' }, { name: 'Telangana', lang: 'te' },
    { name: 'Tamil Nadu', lang: 'ta' }, { name: 'Karnataka', lang: 'kn' },
    { name: 'Kerala', lang: 'ml' }, { name: 'Maharashtra', lang: 'mr' },
    { name: 'Goa', lang: 'mr' }, { name: 'West Bengal', lang: 'bn' },
    { name: 'Tripura', lang: 'bn' }, { name: 'Gujarat', lang: 'gu' },
    { name: 'Punjab', lang: 'pa' }, { name: 'Chandigarh', lang: 'pa' },
    { name: 'Odisha', lang: 'or' }, { name: 'Uttar Pradesh', lang: 'hi' },
    { name: 'Madhya Pradesh', lang: 'hi' }, { name: 'Rajasthan', lang: 'hi' },
    { name: 'Bihar', lang: 'hi' }, { name: 'Jharkhand', lang: 'hi' },
    { name: 'Chhattisgarh', lang: 'hi' }, { name: 'Uttarakhand', lang: 'hi' },
    { name: 'Himachal Pradesh', lang: 'hi' }, { name: 'Haryana', lang: 'hi' },
    { name: 'Delhi', lang: 'hi' }, { name: 'Jammu & Kashmir', lang: 'hi' },
    { name: 'Ladakh', lang: 'hi' }, { name: 'Assam', lang: 'en' },
    { name: 'Meghalaya', lang: 'en' }, { name: 'Manipur', lang: 'en' },
    { name: 'Mizoram', lang: 'en' }, { name: 'Nagaland', lang: 'en' },
    { name: 'Arunachal Pradesh', lang: 'en' }, { name: 'Sikkim', lang: 'en' },
].sort((a, b) => a.name.localeCompare(b.name));

const fadeUp = {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.7 }
};

const FloatingLeaf = ({ style, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.15 }}
        transition={{ delay }}
        className="absolute pointer-events-none"
        style={style}
    >
        <motion.div
            animate={{ y: [-20, 20, -20], rotate: [-10, 10, -10] }}
            transition={{ duration: 6 + delay * 2, repeat: Infinity, ease: 'easeInOut' }}
        >
            <Leaf size={40 + delay * 20} className="text-green-400" />
        </motion.div>
    </motion.div>
);

export default function Landing() {
    const { isDark } = useTheme();
    const { lang, setLang, t, LANGUAGES } = useLanguage();
    const [selectedState, setSelectedState] = useState('');
    const manualStateRef = useRef(false);

    // Auto-detect location and set state dropdown
    useEffect(() => {
        if (manualStateRef.current) return;
        const detected = localStorage.getItem('agrivision-detected-state');
        if (detected) {
            const match = INDIAN_STATES.find(s =>
                s.name.toLowerCase() === detected.toLowerCase() ||
                detected.toLowerCase().includes(s.name.toLowerCase()) ||
                s.name.toLowerCase().includes(detected.toLowerCase())
            );
            if (match) setSelectedState(match.name);
        }
    }, [lang]);

    const handleStateChange = (e) => {
        const stateName = e.target.value;
        setSelectedState(stateName);
        manualStateRef.current = true;
        if (stateName) {
            const stateObj = INDIAN_STATES.find(s => s.name === stateName);
            if (stateObj) setLang(stateObj.lang);
        }
    };

    const features = [
        { icon: Microscope, title: t('featureAITitle'), desc: t('featureAIDesc') },
        { icon: Shield, title: t('featureTreatTitle'), desc: t('featureTreatDesc') },
        { icon: BarChart3, title: t('featureAnalyticsTitle'), desc: t('featureAnalyticsDesc') },
        { icon: Zap, title: t('featureInstantTitle'), desc: t('featureInstantDesc') },
    ];

    const steps = [
        { num: '01', title: t('step1Title'), desc: t('step1Desc') },
        { num: '02', title: t('step2Title'), desc: t('step2Desc') },
        { num: '03', title: t('step3Title'), desc: t('step3Desc') },
        { num: '04', title: t('step4Title'), desc: t('step4Desc') },
    ];

    return (
        <div className={`min-h-screen overflow-hidden ${isDark ? 'bg-[#0a1f0a]' : 'bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50'}`}>
            {/* Navbar */}
            <nav className={`fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 py-3 sm:py-4 ${isDark ? 'glass-dark' : 'glass-light'}`}>
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl gradient-bg flex items-center justify-center">
                            <Leaf size={18} className="text-white sm:w-[22px] sm:h-[22px]" />
                        </div>
                        <span className="text-base sm:text-xl font-bold text-gradient">AgriVision AI</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-3">
                        {/* State Selector */}
                        <div className="relative hidden md:block">
                            <MapPin size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-green-500 pointer-events-none z-10" />
                            <select
                                value={selectedState}
                                onChange={handleStateChange}
                                className={`pl-8 pr-2 py-2 rounded-lg text-xs outline-none border appearance-none cursor-pointer transition-all ${isDark
                                    ? 'bg-white/10 border-white/10 text-white'
                                    : 'bg-white/70 border-green-200/50 text-gray-700'
                                }`}
                            >
                                <option value="" className={isDark ? 'bg-gray-900' : ''}>{t('selectState')}</option>
                                {INDIAN_STATES.map(s => (
                                    <option key={s.name} value={s.name} className={isDark ? 'bg-gray-900' : ''}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                        {/* Language Selector */}
                        <div className="relative hidden sm:block">
                            <Globe size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-green-500 pointer-events-none z-10" />
                            <select
                                value={lang}
                                onChange={(e) => setLang(e.target.value)}
                                className={`pl-8 pr-2 py-2 rounded-lg text-xs outline-none border appearance-none cursor-pointer transition-all ${isDark
                                    ? 'bg-white/10 border-white/10 text-white'
                                    : 'bg-white/70 border-green-200/50 text-gray-700'
                                }`}
                            >
                                {LANGUAGES.map(l => (
                                    <option key={l.code} value={l.code} className={isDark ? 'bg-gray-900' : ''}>{l.native}</option>
                                ))}
                            </select>
                        </div>
                        <Link to="/login" className={`text-sm font-medium transition-colors hidden sm:block ${isDark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-primary'}`}>
                            {t('login')}
                        </Link>
                        <Link to="/login" className="btn-primary text-xs sm:text-sm !py-2 !px-3 sm:!px-5 whitespace-nowrap flex-shrink-0">
                            {t('getStarted')}
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 pt-20">
                <div className="absolute inset-0 gradient-bg opacity-10" />
                <FloatingLeaf style={{ top: '10%', left: '5%' }} delay={0} />
                <FloatingLeaf style={{ top: '20%', right: '10%' }} delay={1} />
                <FloatingLeaf style={{ bottom: '20%', left: '15%' }} delay={2} />
                <FloatingLeaf style={{ top: '60%', right: '5%' }} delay={0.5} />
                <FloatingLeaf style={{ top: '40%', left: '50%' }} delay={1.5} />

                <div className="relative z-10 text-center max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8"
                    >
                        <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <span className="text-sm text-primary font-medium">{t('poweredByAI')}</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className={`text-3xl sm:text-5xl md:text-7xl font-bold leading-tight mb-4 sm:mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}
                    >
                        {t('heroPrefix')}{' '}
                        <span className="text-gradient">{t('heroHighlight')}</span>{' '}
                        {t('heroSuffix')}
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className={`text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-6 sm:mb-10 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
                    >
                        {t('heroDescription')}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <Link to="/login" className="btn-primary text-base flex items-center gap-2 !px-8 !py-4">
                            <Upload size={18} /> {t('scanYourCrop')}
                        </Link>
                        <a href="#how-it-works" className={`flex items-center gap-2 text-sm font-medium px-6 py-4 rounded-xl transition-all ${isDark ? 'text-gray-300 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-100'}`}>
                            {t('seeHowItWorks')} <ChevronRight size={16} />
                        </a>
                    </motion.div>

                    {/* Stats Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.8 }}
                        className={`mt-10 sm:mt-16 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg mx-auto ${isDark ? 'glass-dark' : 'glass-light'} rounded-2xl p-4 sm:p-6`}
                    >
                        {[{ val: '98%', label: t('accuracy') }, { val: '50+', label: t('diseases') }, { val: '10K+', label: t('scans') }].map((s, i) => (
                            <div key={i} className="text-center">
                                <div className="text-2xl font-bold text-gradient">{s.val}</div>
                                <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{s.label}</div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-12 sm:py-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div {...fadeUp} className="text-center mb-16">
                        <span className="text-sm font-semibold text-primary uppercase tracking-wider">{t('processLabel')}</span>
                        <h2 className={`text-2xl sm:text-4xl font-bold mt-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('howItWorks')}</h2>
                    </motion.div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
                        {steps.map((step, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.15 }}
                                className={`relative p-6 rounded-2xl text-center ${isDark ? 'glass-dark' : 'glass-light'}`}
                            >
                                <div className="text-5xl font-bold text-primary/20 mb-3">{step.num}</div>
                                <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>{step.title}</h3>
                                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{step.desc}</p>
                                {i < 3 && <ArrowRight size={20} className="hidden md:block absolute top-1/2 -right-3 text-primary/30" />}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-12 sm:py-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div {...fadeUp} className="text-center mb-10 sm:mb-16">
                        <span className="text-sm font-semibold text-primary uppercase tracking-wider">{t('featuresLabel')}</span>
                        <h2 className={`text-2xl sm:text-4xl font-bold mt-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('whyChoose')}</h2>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                whileHover={{ y: -4 }}
                                className={`flex gap-5 p-6 rounded-2xl transition-all ${isDark ? 'glass-dark' : 'glass-light'}`}
                            >
                                <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center flex-shrink-0">
                                    <f.icon size={22} className="text-white" />
                                </div>
                                <div>
                                    <h3 className={`text-lg font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>{f.title}</h3>
                                    <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{f.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* AI Innovation Section */}
            <section className="py-12 sm:py-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className={`rounded-3xl p-5 sm:p-8 md:p-14 relative overflow-hidden ${isDark ? 'glass-dark' : 'glass-light'}`}
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-3xl" />
                        <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
                            <div>
                                <span className="text-sm font-semibold text-primary uppercase tracking-wider">{t('innovationLabel')}</span>
                                <h2 className={`text-2xl sm:text-4xl font-bold mt-3 mb-5 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {t('cuttingEdgeTitle')}
                                </h2>
                                <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {t('cuttingEdgeDesc')}
                                </p>
                                <ul className="space-y-3">
                                    {[t('aiFeat1'), t('aiFeat2'), t('aiFeat3'), t('aiFeat4')].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3 text-sm">
                                            <Check size={16} className="text-primary flex-shrink-0" />
                                            <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex justify-center">
                                <div className="relative w-64 h-64">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                                        className="absolute inset-0 rounded-full border-2 border-dashed border-primary/20"
                                    />
                                    <motion.div
                                        animate={{ rotate: -360 }}
                                        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                                        className="absolute inset-4 rounded-full border-2 border-dashed border-accent/20"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-28 h-28 rounded-2xl gradient-bg flex items-center justify-center pulse-glow">
                                            <Leaf size={48} className="text-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-12 sm:py-24 px-4 sm:px-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="max-w-3xl mx-auto text-center gradient-bg rounded-3xl p-6 sm:p-12"
                >
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4">{t('readyToProtect')}</h2>
                    <p className="text-green-200 mb-8 text-lg">{t('ctaDescription')}</p>
                    <Link to="/login" className="inline-flex items-center gap-2 bg-white text-primary font-semibold px-8 py-4 rounded-xl hover:bg-green-50 transition-all shadow-lg">
                        {t('getStartedFree')} <ArrowRight size={18} />
                    </Link>
                </motion.div>
            </section>

            {/* Footer */}
            <footer className={`py-8 sm:py-12 px-4 sm:px-6 border-t ${isDark ? 'border-white/10' : 'border-green-200/30'}`}>
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Leaf size={20} className="text-primary" />
                        <span className="font-bold text-gradient">AgriVision AI</span>
                    </div>
                    <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        {t('allRightsReserved')}
                    </p>
                </div>
            </footer>
        </div>
    );
}
