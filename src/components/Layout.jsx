import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useTheme } from '../context/ThemeContext';
import { heartbeat } from '../services/userService';

export default function Layout() {
    const [collapsed, setCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
    const { isDark } = useTheme();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Heartbeat - keeps the user marked as online in admin panel
    useEffect(() => {
        heartbeat();
        const hb = setInterval(heartbeat, 30000);
        return () => clearInterval(hb);
    }, []);

    const sidebarWidth = isMobile ? 0 : (collapsed ? 72 : 260);

    return (
        <div className={`min-h-screen overflow-x-hidden ${isDark ? 'gradient-bg-dark' : 'gradient-bg-light'}`}>
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
            <motion.div
                animate={{ marginLeft: sidebarWidth }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="flex flex-col min-h-screen pb-20 md:pb-0 overflow-x-hidden"
            >
                <Navbar />
                <main className="flex-1 p-3 sm:p-4 md:p-6 w-full max-w-full overflow-x-hidden">
                    <Outlet />
                </main>
            </motion.div>
        </div>
    );
}
