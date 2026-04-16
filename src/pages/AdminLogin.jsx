import { useState } from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, Eye, EyeOff, ArrowRight, AlertTriangle } from 'lucide-react';

const ADMIN_CREDENTIALS = {
    email: 'admin@agrivision.ai',
    password: 'admin@123'
};

export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        setTimeout(() => {
            if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
                localStorage.setItem('agrivision-admin', JSON.stringify({
                    loggedIn: true,
                    loginTime: new Date().toISOString(),
                    email
                }));
                navigate('/admin/dashboard');
            } else {
                setError('Invalid admin credentials. Access denied.');
            }
            setLoading(false);
        }, 800);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')] opacity-50" />

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 w-full max-w-md p-8 rounded-3xl bg-gray-800/80 backdrop-blur-xl border border-white/10 shadow-2xl"
            >
                {/* Logo */}
                <div className="flex items-center justify-center gap-3 mb-2">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/20">
                        <Shield size={28} className="text-white" />
                    </div>
                </div>
                <h1 className="text-xl font-bold text-white text-center mb-1">Admin Panel</h1>
                <p className="text-xs text-gray-400 text-center mb-8">AgriVision AI — Authorized Personnel Only</p>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 mb-6"
                    >
                        <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
                        <span className="text-sm text-red-300">{error}</span>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email */}
                    <div>
                        <label className="text-xs font-medium text-gray-400 mb-1.5 block">Admin Email</label>
                        <div className="relative">
                            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@agrivision.ai"
                                required
                                className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all duration-300 border bg-white/5 border-white/10 focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 text-white placeholder:text-gray-600"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="text-xs font-medium text-gray-400 mb-1.5 block">Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full pl-11 pr-11 py-3.5 rounded-xl text-sm outline-none transition-all duration-300 border bg-white/5 border-white/10 focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 text-white placeholder:text-gray-600"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 transition-all duration-300 shadow-lg shadow-red-500/20 disabled:opacity-60"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>Access Admin Panel <ArrowRight size={16} /></>
                        )}
                    </motion.button>
                </form>

                <div className="mt-6 p-3 rounded-xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-gray-500 text-center">
                        🔒 This area is restricted to authorized administrators.
                        All access attempts are logged and monitored.
                    </p>
                </div>

                <Link to="/" className="block text-center text-xs mt-4 text-gray-600 hover:text-gray-400 transition-colors">
                    ← Back to Home
                </Link>
            </motion.div>
        </div>
    );
}
