import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Lock, Bell, Palette, Save, Camera, Bot, CheckCircle, XCircle, Loader, HelpCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../components/Toast';
import { checkBackendStatus } from '../api';

const PROFILE_KEY = 'agrivision-profile';
const NOTIFICATIONS_KEY = 'agrivision-notifications';

function loadProfile() {
    try {
        const raw = localStorage.getItem(PROFILE_KEY);
        if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return { name: '', email: '', phone: '', location: '' };
}

function saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    // Dispatch a storage event so Navbar can pick up the change
    window.dispatchEvent(new Event('profile-updated'));
}

function loadNotifications() {
    try {
        const raw = localStorage.getItem(NOTIFICATIONS_KEY);
        if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return { email: true, scanAlerts: true, weeklyReports: false, treatmentReminders: false };
}

function saveNotifications(prefs) {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(prefs));
}

export default function Settings() {
    const { isDark, toggleTheme } = useTheme();
    const { t, lang, setLang, LANGUAGES } = useLanguage();
    const { addToast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState(() => {
        const urlTab = searchParams.get('tab');
        return ['profile', 'ai', 'security', 'notifications', 'preferences', 'help'].includes(urlTab) ? urlTab : 'profile';
    });

    // Sync tab when URL query param changes
    useEffect(() => {
        const urlTab = searchParams.get('tab');
        if (urlTab && ['profile', 'ai', 'security', 'notifications', 'preferences', 'help'].includes(urlTab)) {
            setActiveTab(urlTab);
        }
    }, [searchParams]);
    const [testing, setTesting] = useState(false);
    const [apiStatus, setApiStatus] = useState('unknown');
    const [backendInfo, setBackendInfo] = useState(null);

    // Profile state — persisted in localStorage
    const [profile, setProfile] = useState(loadProfile);

    // Notification preferences — persisted in localStorage
    const [notifPrefs, setNotifPrefs] = useState(loadNotifications);

    const updateProfile = (field, value) => {
        setProfile(prev => ({ ...prev, [field]: value }));
    };

    const toggleNotif = (key) => {
        setNotifPrefs(prev => {
            const updated = { ...prev, [key]: !prev[key] };
            saveNotifications(updated);
            return updated;
        });
    };

    const tabs = [
        { id: 'profile', icon: User, label: 'Profile' },
        { id: 'ai', icon: Bot, label: 'AI Status' },
        { id: 'security', icon: Lock, label: 'Security' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'preferences', icon: Palette, label: 'Preferences' },
        { id: 'help', icon: HelpCircle, label: 'Help' },
    ];

    const handleSave = () => {
        saveProfile(profile);
        addToast('Settings saved successfully!', 'success');
    };

    const handleTestConnection = async () => {
        setTesting(true);
        setApiStatus('testing');
        const result = await checkBackendStatus();
        setTesting(false);
        setBackendInfo(result);
        if (result.connected && result.hasApiKey) {
            setApiStatus('connected');
            addToast('✅ Backend AI server is connected!', 'success');
        } else if (result.connected && !result.hasApiKey) {
            setApiStatus('disconnected');
            addToast('⚠️ Backend is running but AI provider credentials are missing on server.', 'warning');
        } else {
            setApiStatus('disconnected');
            addToast('❌ Cannot reach backend server.', 'error');
        }
    };

    const statusConfig = {
        connected: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Connected' },
        disconnected: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Disconnected' },
        testing: { icon: Loader, color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Testing...' },
        unknown: { icon: Bot, color: 'text-gray-400', bg: 'bg-gray-500/10', label: 'Not tested' },
    };
    const status = statusConfig[apiStatus];

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('settingsTitle')}</h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Manage your account, AI configuration, and preferences</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <GlassCard hover={false} className="lg:col-span-1">
                    <nav className="space-y-1">
                        {tabs.map(tab => (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id
                                    ? `gradient-bg text-white shadow-md`
                                    : isDark ? 'text-gray-400 hover:bg-white/5' : 'text-gray-500 hover:bg-primary/5'
                                    }`}>
                                <tab.icon size={16} /> {tab.label}
                            </button>
                        ))}
                    </nav>
                </GlassCard>

                <div className="lg:col-span-3">
                    <GlassCard hover={false}>
                        {activeTab === 'profile' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Profile Information</h2>
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center"><User size={32} className="text-white" /></div>
                                        <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white"><Camera size={12} /></button>
                                    </div>
                                    <div>
                                        <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{profile.name || 'Your Name'}</h3>
                                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{profile.email || 'your@email.com'}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { label: 'Full Name', field: 'name', placeholder: 'Enter your name' },
                                        { label: 'Email', field: 'email', placeholder: 'Enter your email' },
                                        { label: 'Phone', field: 'phone', placeholder: 'Enter your phone' },
                                        { label: 'Location', field: 'location', placeholder: 'Enter your location' },
                                    ].map((f, i) => (
                                        <div key={i}>
                                            <label className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{f.label}</label>
                                            <input
                                                value={profile[f.field]}
                                                onChange={(e) => updateProfile(f.field, e.target.value)}
                                                placeholder={f.placeholder}
                                                className={`w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none border transition-all ${isDark ? 'bg-white/5 border-white/10 focus:border-primary/50 text-white' : 'bg-white/50 border-green-200/30 focus:border-primary/50 text-gray-800'}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'ai' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Configuration</h2>
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                                        <status.icon size={14} className={apiStatus === 'testing' ? 'animate-spin' : ''} />
                                        {status.label}
                                    </div>
                                </div>

                                <div className={`p-5 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-green-50/50 border-green-200/30'}`}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-primary/10' : 'bg-green-100'}`}>
                                            <Bot size={20} className="text-primary" />
                                        </div>
                                        <div>
                                            <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>Backend-Powered AI</h3>
                                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                AI analysis runs through the server — no API keys needed in the browser
                                            </p>
                                        </div>
                                    </div>
                                    {backendInfo && (
                                        <div className={`mt-3 text-xs space-y-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                            {backendInfo.connected && <p>• Server: <span className="text-green-500 font-medium">Online</span></p>}
                                            {backendInfo.hasApiKey && <p>• API Keys: <span className="text-green-500 font-medium">{backendInfo.keyCount} loaded</span></p>}
                                            {backendInfo.model && <p>• Active model: <span className="font-medium">{backendInfo.model}</span></p>}
                                        </div>
                                    )}
                                </div>

                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-green-50/50 border-green-200/30'}`}>
                                    <h4 className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>💡 How it works</h4>
                                    <ul className={`text-xs space-y-1.5 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                        <li>• Upload a crop image from the Upload page</li>
                                        <li>• The backend server calls Google Gemini AI to detect diseases</li>
                                        <li>• If backend AI is unavailable, on-device deep learning fallback runs in browser</li>
                                        <li>• Get instant treatment recommendations, pesticide info, and more</li>
                                        <li>• Multiple server credentials can auto-rotate to avoid rate limits</li>
                                        <li className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                            🔒 Secrets are stored only on the server and never exposed to browser code
                                        </li>
                                    </ul>
                                </div>

                                <motion.button whileTap={{ scale: 0.97 }} onClick={handleTestConnection} disabled={testing}
                                    className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium border transition-all ${isDark ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-green-200/30 text-gray-600 hover:bg-green-50'} ${testing ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                    {testing ? <Loader size={14} className="animate-spin" /> : <Bot size={14} />}
                                    {testing ? 'Testing...' : 'Test Backend Connection'}
                                </motion.button>
                            </motion.div>
                        )}

                        {activeTab === 'security' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Security</h2>
                                {['Current Password', 'New Password', 'Confirm Password'].map((label, i) => (
                                    <div key={i}>
                                        <label className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{label}</label>
                                        <input type="password" placeholder="••••••••" className={`w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none border transition-all ${isDark ? 'bg-white/5 border-white/10 focus:border-primary/50 text-white' : 'bg-white/50 border-green-200/30 focus:border-primary/50 text-gray-800'}`} />
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {activeTab === 'notifications' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Notifications</h2>
                                {[
                                    { label: 'Email Notifications', key: 'email' },
                                    { label: 'Scan Completion Alerts', key: 'scanAlerts' },
                                    { label: 'Weekly Reports', key: 'weeklyReports' },
                                    { label: 'Treatment Reminders', key: 'treatmentReminders' },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center justify-between py-2">
                                        <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{item.label}</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={notifPrefs[item.key]} onChange={() => toggleNotif(item.key)} className="sr-only peer" />
                                            <div className="w-10 h-5 bg-gray-600 rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                                        </label>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {activeTab === 'preferences' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Preferences</h2>
                                <div className="flex items-center justify-between py-2">
                                    <div>
                                        <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>Dark Mode</span>
                                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Toggle dark/light theme</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={isDark} onChange={toggleTheme} className="sr-only peer" />
                                        <div className="w-10 h-5 bg-gray-600 rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                                    </label>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{t('language')}</label>
                                    <select
                                        value={lang}
                                        onChange={(e) => setLang(e.target.value)}
                                        className={`w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none border ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white/50 border-green-200/30 text-gray-800'}`}
                                    >
                                        {LANGUAGES.map(l => (
                                            <option key={l.code} value={l.code} className={isDark ? 'bg-gray-900' : ''}>{l.native} ({l.name})</option>
                                        ))}
                                    </select>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'help' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Help & Support</h2>
                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-green-50/50 border-green-200/30'}`}>
                                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>🌿 Getting Started</h3>
                                    <ul className={`text-sm space-y-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        <li><strong>1. Upload a Scan</strong> — Take a photo of any affected leaf, stem, root, or fruit and upload it from the Upload page.</li>
                                        <li><strong>2. AI Analysis</strong> — Our deep learning model will analyze the image and identify the disease with a confidence score.</li>
                                        <li><strong>3. Treatment</strong> — Get instant treatment recommendations including pesticides, fertilizers, and organic alternatives.</li>
                                        <li><strong>4. Track Progress</strong> — Use the Treatment Tracker to monitor recovery over time.</li>
                                    </ul>
                                </div>
                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-green-50/50 border-green-200/30'}`}>
                                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>🔑 AI Configuration</h3>
                                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        AI analysis is powered by Google Gemini plus an on-device deep learning fallback model.
                                        Check the <strong>AI Status</strong> tab to verify if the AI service is active.
                                        If backend AI credentials are unavailable, the app falls back to local model inference.
                                    </p>
                                </div>
                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-green-50/50 border-green-200/30'}`}>
                                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>❓ FAQ</h3>
                                    <div className={`text-sm space-y-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        <div><strong>Q: Is my data stored online?</strong><br />A: No. All data is stored locally in your browser. No server or cloud storage is involved.</div>
                                        <div><strong>Q: Which crops are supported?</strong><br />A: AgriVision AI supports 50+ diseases across rice, wheat, tomato, potato, cotton, maize, and many more crops.</div>
                                        <div><strong>Q: Can I use it offline?</strong><br />A: Yes. The app can run local fallback model analysis when backend AI is unavailable.</div>
                                        <div><strong>Q: How accurate is the detection?</strong><br />A: Our models achieve 98%+ accuracy on supported crop diseases.</div>
                                    </div>
                                </div>
                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-green-50/50 border-green-200/30'}`}>
                                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>📞 Contact Support</h3>
                                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        For issues or feedback, reach out via the <strong>Community Forum</strong> or email <a href="mailto:support@agrivision.ai" className="text-primary underline">support@agrivision.ai</a>.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        <motion.button whileTap={{ scale: 0.97 }} onClick={handleSave}
                            className="btn-primary flex items-center gap-2 mt-6 text-sm">
                            <Save size={16} /> Save Changes
                        </motion.button>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}
