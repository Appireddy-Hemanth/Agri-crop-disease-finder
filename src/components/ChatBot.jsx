import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, Loader } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { chatWithGemini } from '../services/geminiService';

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { from: 'bot', text: 'Hello! 🌱 I\'m AgriBot powered by Gemini AI. Ask me about crop diseases, treatments, or farming tips!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const { isDark } = useTheme();
    const messagesEnd = useRef(null);

    const quickReplies = ['Common tomato diseases', 'Organic pesticides', 'Best practices for rice'];

    useEffect(() => {
        messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const getLocalResponse = (msg) => {
        const lower = msg.toLowerCase();
        if (lower.includes('tomato')) return '🍅 Common tomato diseases include Late Blight, Early Blight, Leaf Curl Virus, and Septoria Leaf Spot. Upload a leaf image for accurate AI detection!';
        if (lower.includes('rice')) return '🌾 Rice diseases: Blast, Bacterial Leaf Blight, Sheath Blight, Brown Spot. Use Tricyclazole for blast and Streptocycline for BLB.';
        if (lower.includes('potato')) return '🥔 Potato diseases: Late Blight (Ridomil Gold), Early Blight (Mancozeb), Black Scurf (Bavistin seed treatment).';
        if (lower.includes('organic')) return '🌿 Organic solutions: Neem oil spray, Trichoderma viride, Pseudomonas fluorescens, Bordeaux mixture, Vermicompost, and Panchagavya.';
        if (lower.includes('best') || lower.includes('practice')) return '✅ Best practices: Rotate crops yearly, ensure proper spacing, water at soil level, use disease-free seeds, and monitor for early signs of disease.';
        if (lower.includes('wheat')) return '🌾 Wheat diseases: Yellow Rust (Propiconazole/Tilt), Powdery Mildew (Sulfex), Karnal Bunt (seed treatment).';
        if (lower.includes('cotton')) return '🏵️ Cotton diseases: Bacterial Blight (Blitox), Fusarium Wilt (Bavistin soil drench), Grey Mildew (Carbendazim).';
        return '🌾 I can help with crop disease identification, treatment plans, and farming tips. Try asking about a specific crop or uploading an image!';
    };

    const handleSend = async () => {
        if (!input.trim() || loading) return;
        const userMsg = input;
        setMessages(prev => [...prev, { from: 'user', text: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            // Try backend AI first, fallback to local
            let response = await chatWithGemini(userMsg, messages.slice(-10));
            // Fallback to local
            if (!response) {
                await new Promise(r => setTimeout(r, 500));
                response = getLocalResponse(userMsg);
            }
            setMessages(prev => [...prev, { from: 'bot', text: response }]);
        } catch {
            setMessages(prev => [...prev, { from: 'bot', text: getLocalResponse(userMsg) }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-20 md:bottom-6 right-6 z-50 w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-primary/30 text-white">
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><X size={22} /></motion.div>
                    ) : (
                        <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}><MessageCircle size={22} /></motion.div>
                    )}
                </AnimatePresence>
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className={`fixed bottom-36 md:bottom-24 right-6 z-50 w-[340px] rounded-2xl overflow-hidden ${isDark ? 'glass-dark' : 'glass-light'} border ${isDark ? 'border-white/10' : 'border-green-200/50'} shadow-2xl`}>
                        <div className="gradient-bg px-4 py-3 flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center"><Bot size={18} className="text-white" /></div>
                            <div>
                                <h3 className="text-white font-semibold text-sm">AgriBot AI</h3>
                                <span className="text-green-200 text-xs flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse" />
                                    Hybrid AI Mode
                                </span>
                            </div>
                        </div>

                        <div className="h-64 overflow-y-auto p-3 space-y-3">
                            {messages.map((msg, i) => (
                                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${msg.from === 'user'
                                        ? 'bg-primary text-white rounded-br-md'
                                        : `${isDark ? 'bg-white/10 text-gray-200' : 'bg-white/80 text-gray-700'} rounded-bl-md`
                                        }`}>{msg.text}</div>
                                </motion.div>
                            ))}
                            {loading && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                                    <div className={`px-4 py-3 rounded-2xl rounded-bl-md ${isDark ? 'bg-white/10' : 'bg-white/80'}`}>
                                        <div className="flex gap-1">
                                            {[0, 1, 2].map(i => (
                                                <motion.div key={i} className="w-2 h-2 rounded-full bg-primary"
                                                    animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEnd} />
                        </div>

                        <div className="px-3 pb-2 flex gap-1.5 flex-wrap">
                            {quickReplies.map((q, i) => (
                                <button key={i} onClick={() => { setInput(q); }}
                                    className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${isDark ? 'border-white/10 text-gray-400 hover:bg-white/5' : 'border-green-200/50 text-gray-500 hover:bg-green-50'}`}>
                                    {q}
                                </button>
                            ))}
                        </div>

                        <div className={`p-3 border-t ${isDark ? 'border-white/10' : 'border-green-200/30'}`}>
                            <div className="flex items-center gap-2">
                                <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type a message..." disabled={loading}
                                    className={`flex-1 px-3 py-2 rounded-xl text-sm bg-transparent outline-none ${isDark ? 'bg-white/5 placeholder:text-gray-500' : 'bg-white/50 placeholder:text-gray-400'}`} />
                                <motion.button whileTap={{ scale: 0.85 }} onClick={handleSend} disabled={loading}
                                    className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center text-white">
                                    {loading ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
