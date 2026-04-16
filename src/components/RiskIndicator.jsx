import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export default function RiskIndicator({ level = 'Medium', percentage = 65 }) {
    const { isDark } = useTheme();
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    const colors = {
        Low: { stroke: '#43A047', bg: 'rgba(67,160,71,0.1)', text: 'text-green-500' },
        Medium: { stroke: '#FFB300', bg: 'rgba(255,179,0,0.1)', text: 'text-yellow-500' },
        High: { stroke: '#E53935', bg: 'rgba(229,57,53,0.1)', text: 'text-red-500' },
    };

    const color = colors[level] || colors.Medium;

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative w-32 h-32">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                    <circle
                        cx="60" cy="60" r={radius}
                        fill="none"
                        stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}
                        strokeWidth="8"
                    />
                    <motion.circle
                        cx="60" cy="60" r={radius}
                        fill="none"
                        stroke={color.stroke}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-2xl font-bold ${color.text}`}>{percentage}%</span>
                    <span className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Risk</span>
                </div>
            </div>
            <div className={`px-4 py-1.5 rounded-full text-xs font-semibold ${color.text}`} style={{ background: color.bg }}>
                {level} Risk
            </div>
        </div>
    );
}
