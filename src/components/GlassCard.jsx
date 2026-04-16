import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export default function GlassCard({ children, className = '', hover = true, delay = 0, ...props }) {
    const { isDark } = useTheme();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
            className={`${isDark ? 'glass-dark' : 'glass-light'} rounded-2xl p-4 sm:p-6 transition-all duration-300 ${hover ? 'cursor-pointer' : ''} ${className}`}
            {...props}
        >
            {children}
        </motion.div>
    );
}
