import { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { MapPin, Droplets, Wind, AlertTriangle, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import GlassCard from './GlassCard';
import { useTheme } from '../context/ThemeContext';
import { getWeather } from '../services/weatherService';

const riskConfig = {
    low: { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: ShieldCheck, label: 'Low Risk' },
    medium: { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: Shield, label: 'Medium Risk' },
    high: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: ShieldAlert, label: 'High Risk' },
};

export default function WeatherWidget() {
    const { isDark } = useTheme();
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        getWeather()
            .then(data => {
                setWeather(data);
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <GlassCard hover={false}>
                <div className="flex items-center justify-center py-8 gap-3">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Fetching weather...</span>
                </div>
            </GlassCard>
        );
    }

    if (error || !weather) {
        return (
            <GlassCard hover={false}>
                <div className={`text-center py-6 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    Unable to load weather data
                </div>
            </GlassCard>
        );
    }

    const risk = riskConfig[weather.diseaseRisk.level] || riskConfig.low;
    const RiskIcon = risk.icon;

    return (
        <GlassCard hover={false}>
            {/* Current Weather */}
            <div className="flex items-start justify-between mb-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <MapPin size={14} className="text-primary" />
                        <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {weather.city}
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-4xl">{weather.icon}</span>
                        <div>
                            <span className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {weather.temperature}°C
                            </span>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{weather.description}</p>
                        </div>
                    </div>
                </div>
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${risk.color} ${risk.bg} ${risk.border}`}
                >
                    <RiskIcon size={14} />
                    {risk.label}
                </motion.div>
            </div>

            {/* Weather Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                <div className={`flex items-center gap-2 p-2.5 rounded-xl ${isDark ? 'bg-white/5' : 'bg-green-50/50'}`}>
                    <Droplets size={16} className="text-blue-400" />
                    <div>
                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Humidity</p>
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>{weather.humidity}%</p>
                    </div>
                </div>
                <div className={`flex items-center gap-2 p-2.5 rounded-xl ${isDark ? 'bg-white/5' : 'bg-green-50/50'}`}>
                    <Wind size={16} className="text-cyan-400" />
                    <div>
                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Wind</p>
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>{weather.windSpeed} km/h</p>
                    </div>
                </div>
            </div>

            {/* Disease Risk Alerts */}
            {weather.diseaseRisk.alerts.length > 0 && (
                <div className={`p-3 rounded-xl border mb-4 ${
                    weather.diseaseRisk.level === 'high' ? 'bg-red-500/5 border-red-500/20' :
                    weather.diseaseRisk.level === 'medium' ? 'bg-yellow-500/5 border-yellow-500/20' :
                    'bg-green-500/5 border-green-500/20'
                }`}>
                    <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle size={14} className={risk.color} />
                        <span className={`text-xs font-semibold ${risk.color}`}>Disease Risk Alerts</span>
                    </div>
                    <ul className="space-y-1">
                        {weather.diseaseRisk.alerts.map((alert, i) => (
                            <li key={i} className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                • {alert}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* 3-Day Forecast */}
            <div>
                <h4 className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>3-DAY FORECAST</h4>
                <div className="grid grid-cols-3 gap-2">
                    {weather.forecast.map((day, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i }}
                            className={`text-center p-2.5 rounded-xl ${isDark ? 'bg-white/5' : 'bg-green-50/50'}`}
                        >
                            <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{day.day}</p>
                            <span className="text-xl">{day.icon}</span>
                            <p className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                                {day.maxTemp}° / {day.minTemp}°
                            </p>
                            {day.precipitation > 0 && (
                                <p className="text-xs text-blue-400">{day.precipitation}mm</p>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </GlassCard>
    );
}
