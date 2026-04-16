import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Leaf, Home } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function NotFound() {
    const { isDark } = useTheme();

    return (
        <div className={`min-h-screen flex items-center justify-center px-4 ${isDark ? 'bg-[#0a1f0a]' : 'bg-gradient-to-br from-green-50 to-lime-50'}`}>
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
            >
                <motion.div
                    animate={{ y: [-10, 10, -10] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-24 h-24 mx-auto mb-6 rounded-3xl gradient-bg flex items-center justify-center"
                >
                    <Leaf size={48} className="text-white" />
                </motion.div>
                <h1 className={`text-7xl font-bold mb-2 text-gradient`}>404</h1>
                <h2 className={`text-2xl font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Page Not Found</h2>
                <p className={`text-sm mb-8 max-w-sm mx-auto ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Looks like this crop field hasn't been planted yet. Let's get you back to familiar ground.
                </p>
                <Link to="/" className="btn-primary inline-flex items-center gap-2">
                    <Home size={16} /> Back to Home
                </Link>
            </motion.div>
        </div>
    );
}
