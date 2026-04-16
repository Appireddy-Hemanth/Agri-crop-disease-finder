import { useState, useRef, useCallback, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

// Detect support once at module level (no setState needed)
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const isSpeechSupported = Boolean(SpeechRecognitionAPI);

/**
 * VoiceSearch — microphone button that uses the Web Speech API
 * to convert voice to text and pass it to the search input.
 */
export default function VoiceSearch({ onResult }) {
    const { isDark } = useTheme();
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);
    const onResultRef = useRef(onResult);
    useEffect(() => { onResultRef.current = onResult; }, [onResult]);

    // Lazily create the recognition instance on first use
    const getRecognition = useCallback(() => {
        if (recognitionRef.current) return recognitionRef.current;
        if (!SpeechRecognitionAPI) return null;

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (transcript && onResultRef.current) {
                onResultRef.current(transcript);
            }
            setIsListening(false);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;
        return recognition;
    }, []);

    const toggleListening = useCallback(() => {
        const recognition = getRecognition();
        if (!recognition) return;
        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            try {
                recognition.start();
                setIsListening(true);
            } catch {
                setIsListening(false);
            }
        }
    }, [isListening, getRecognition]);

    if (!isSpeechSupported) return null;

    return (
        <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleListening}
            className={`p-1.5 rounded-lg transition-all duration-300 relative ${isListening
                ? 'bg-red-500/20 text-red-500'
                : isDark
                    ? 'hover:bg-white/10 text-gray-400 hover:text-gray-200'
                    : 'hover:bg-gray-200 text-gray-400 hover:text-gray-600'
                }`}
            title={isListening ? 'Stop listening' : 'Voice search'}
        >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            {/* Pulsing ring when listening */}
            <AnimatePresence>
                {isListening && (
                    <motion.span
                        initial={{ scale: 0.8, opacity: 0.8 }}
                        animate={{ scale: 1.8, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.2 }}
                        className="absolute inset-0 rounded-lg border-2 border-red-500"
                    />
                )}
            </AnimatePresence>
        </motion.button>
    );
}
