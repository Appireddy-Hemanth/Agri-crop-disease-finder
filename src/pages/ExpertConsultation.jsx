import { useState, useEffect, useCallback, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    UserCheck, Calendar, Clock, Star, Phone, Video, MessageCircle, MapPin,
    Search, X, ChevronDown, Filter
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import {
    getExperts, getAvailableSlots, bookConsultation,
    getBookings, cancelBooking, CONSULTATION_TYPES
} from '../services/expertService';

const CONSULTATION_ICONS = { video: Video, chat: MessageCircle, phone: Phone, 'field-visit': MapPin };
const CONSULT_TYPE_IDS = CONSULTATION_TYPES.map(c => c.id);

const SPECIALIZATIONS = ['All', 'Plant Pathology', 'Entomology', 'Soil Science', 'Horticulture', 'Agronomy', 'Organic Farming'];

const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

function getExpertConsultTypes(expert) {
    // Derive from expert data or return defaults
    return expert.consultationTypes || CONSULT_TYPE_IDS;
}

function formatDate(d) {
    return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ExpertConsultation() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [specFilter, setSpecFilter] = useState('All');
    const [freeOnly, setFreeOnly] = useState(false);
    const [_refreshKey, setRefreshKey] = useState(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const experts = useMemo(() => getExperts({ specialization: specFilter === 'All' ? '' : specFilter, freeOnly }), [specFilter, freeOnly, _refreshKey]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const bookings = useMemo(() => getBookings(), [_refreshKey]);
    const [searchTerm, setSearchTerm] = useState('');
    const [tab, setTab] = useState('experts'); // experts | my-bookings

    // Booking modal state
    const [bookingExpert, setBookingExpert] = useState(null);
    const [bookingDate, setBookingDate] = useState(() => {
        const d = new Date(); d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    });
    const bookingSlots = useMemo(() => {
        if (bookingExpert && bookingDate) {
            return getAvailableSlots(bookingExpert.id, bookingDate);
        }
        return [];
    }, [bookingExpert, bookingDate]);

    const [selectedSlot, setSelectedSlot] = useState('');
    const [consultType, setConsultType] = useState('video');
    const [cropIssue, setCropIssue] = useState('');

    const reload = useCallback(() => {
        setRefreshKey(k => k + 1);
    }, []);

    useEffect(() => {
        window.addEventListener('consultation-updated', reload);
        return () => window.removeEventListener('consultation-updated', reload);
    }, [reload]);

    const filteredExperts = useMemo(() => {
        if (!searchTerm) return experts;
        const q = searchTerm.toLowerCase();
        return experts.filter(e =>
            e.name.toLowerCase().includes(q) ||
            e.specialization.toLowerCase().includes(q) ||
            e.institution.toLowerCase().includes(q) ||
            e.languages.some(l => l.toLowerCase().includes(q))
        );
    }, [experts, searchTerm]);

    const upcomingBookings = useMemo(() => bookings.filter(b => b.status === 'confirmed'), [bookings]);
    const pastBookings = useMemo(() => bookings.filter(b => b.status !== 'confirmed'), [bookings]);

    const handleBook = () => {
        if (!selectedSlot || !bookingExpert) return;
        bookConsultation({
            expertId: bookingExpert.id,
            date: bookingDate,
            timeSlot: selectedSlot,
            type: consultType,
            cropIssue: cropIssue.trim(),
        });
        setBookingExpert(null);
        setCropIssue('');
        reload();
    };

    const handleCancel = (bookingId) => {
        cancelBooking(bookingId);
        reload();
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {t('expertConsult') || 'Expert Consultation'}
                </h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Connect with agricultural scientists from top Indian research institutions
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1">
                {[{ id: 'experts', label: 'Find Experts' }, { id: 'my-bookings', label: `My Bookings (${bookings.length})` }].map(tb => (
                    <button key={tb.id} onClick={() => setTab(tb.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === tb.id
                            ? 'bg-primary/15 text-primary border border-primary/30'
                            : isDark ? 'text-gray-400 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-50'
                        }`}>{tb.label}</button>
                ))}
            </div>

            {tab === 'experts' && (
                <>
                    {/* Filters */}
                    <div className="flex flex-wrap gap-2">
                        <div className={`relative flex-1 min-w-[200px] ${isDark ? '' : ''}`}>
                            <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                placeholder="Search experts, institution..."
                                className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                        </div>
                        <div className="relative">
                            <select value={specFilter} onChange={e => setSpecFilter(e.target.value)}
                                className={`px-3 py-2.5 rounded-xl text-sm appearance-none pr-8 outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white' : 'bg-gray-50 border border-gray-200 text-gray-900'}`}>
                                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
                        </div>
                        <button onClick={() => setFreeOnly(!freeOnly)}
                            className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${freeOnly
                                ? 'bg-green-500/15 text-green-500 border border-green-500/30'
                                : isDark ? 'bg-white/5 text-gray-400 border border-white/10' : 'bg-gray-50 text-gray-500 border border-gray-200'
                            }`}>
                            <Filter size={14} className="inline mr-1" /> Free Only
                        </button>
                    </div>

                    {/* Expert Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredExperts.map((expert, i) => (
                            <motion.div key={expert.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                <GlassCard hover>
                                    <div className="flex items-start gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                                            {expert.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{expert.name}</h3>
                                            <p className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{expert.title}</p>
                                            <p className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{expert.institution}</p>

                                            <div className="flex items-center gap-3 mt-2">
                                                <span className="flex items-center gap-0.5 text-yellow-500 text-[11px]">
                                                    <Star size={11} fill="currentColor" /> {expert.rating}
                                                </span>
                                                <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    {expert.experience}yr exp
                                                </span>
                                                <span className={`text-[10px] font-semibold ${expert.fee === 0 ? 'text-green-500' : 'text-primary'}`}>
                                                    {expert.fee === 0 ? 'FREE' : `₹${expert.fee}`}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-1 mt-2">
                                                {getExpertConsultTypes(expert).map(ct => {
                                                    const Icon = CONSULTATION_ICONS[ct] || MessageCircle;
                                                    return (
                                                        <span key={ct} className={`inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full ${isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                                                            <Icon size={9} /> {ct}
                                                        </span>
                                                    );
                                                })}
                                            </div>

                                            <div className="flex flex-wrap gap-1 mt-1.5">
                                                {expert.languages.map(l => (
                                                    <span key={l} className={`text-[8px] px-1.5 py-0.5 rounded-full ${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>{l}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <button onClick={() => setBookingExpert(expert)}
                                        className="w-full mt-3 py-2 rounded-xl bg-primary/15 text-primary text-xs font-medium hover:bg-primary/25 transition-colors">
                                        <Calendar size={12} className="inline mr-1" /> Book Consultation
                                    </button>
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>
                    {filteredExperts.length === 0 && (
                        <p className={`text-sm text-center py-6 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>No experts match your filters</p>
                    )}
                </>
            )}

            {tab === 'my-bookings' && (
                <div className="space-y-4">
                    {upcomingBookings.length > 0 && (
                        <div>
                            <h3 className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Upcoming</h3>
                            <div className="space-y-2">
                                {upcomingBookings.map(b => {
                                    const Icon = CONSULTATION_ICONS[b.type] || MessageCircle;
                                    return (
                                        <GlassCard key={b.id}>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{b.expertName}</h4>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className={`text-[11px] flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                            <Calendar size={11} /> {formatDate(b.date)}
                                                        </span>
                                                        <span className={`text-[11px] flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                            <Clock size={11} /> {b.timeSlot}
                                                        </span>
                                                        <span className={`text-[11px] flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                            <Icon size={11} /> {b.type}
                                                        </span>
                                                    </div>
                                                    {b.cropIssue && <p className={`text-[10px] mt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>Issue: {b.cropIssue}</p>}
                                                </div>
                                                <button onClick={() => handleCancel(b.id)}
                                                    className="text-red-400 hover:text-red-500 text-xs px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors">
                                                    Cancel
                                                </button>
                                            </div>
                                        </GlassCard>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {pastBookings.length > 0 && (
                        <div>
                            <h3 className={`text-sm font-bold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Past / Cancelled</h3>
                            <div className="space-y-2">
                                {pastBookings.map(b => (
                                    <GlassCard key={b.id}>
                                        <div className="flex items-center justify-between opacity-60">
                                            <div>
                                                <h4 className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{b.expertName}</h4>
                                                <p className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    {formatDate(b.date)} · {b.timeSlot} · <span className="capitalize">{b.status}</span>
                                                </p>
                                            </div>
                                        </div>
                                    </GlassCard>
                                ))}
                            </div>
                        </div>
                    )}

                    {bookings.length === 0 && (
                        <div className="text-center py-10">
                            <UserCheck size={36} className={`mx-auto mb-3 ${isDark ? 'text-gray-700' : 'text-gray-300'}`} />
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No bookings yet. Find an expert and book a consultation!</p>
                        </div>
                    )}
                </div>
            )}

            {/* Booking Modal */}
            <AnimatePresence>
                {bookingExpert && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setBookingExpert(null)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            className={`w-full max-w-md rounded-2xl p-6 max-h-[85vh] overflow-y-auto ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white border border-gray-200'}`}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Book Consultation</h3>
                                <button onClick={() => setBookingExpert(null)}><X size={18} className="text-gray-400" /></button>
                            </div>

                            <div className={`p-3 rounded-xl mb-4 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                                <h4 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{bookingExpert.name}</h4>
                                <p className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{bookingExpert.title} · {bookingExpert.institution}</p>
                                <p className={`text-xs font-medium mt-1 ${bookingExpert.fee === 0 ? 'text-green-500' : 'text-primary'}`}>
                                    {bookingExpert.fee === 0 ? 'FREE Consultation' : `Fee: ₹${bookingExpert.fee}`}
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Date</label>
                                    <input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)}
                                        min={tomorrow}
                                        className={`w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white' : 'bg-gray-50 border border-gray-200 text-gray-900'}`} />
                                </div>

                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Available Slots</label>
                                    <div className="grid grid-cols-3 gap-1.5 mt-1">
                                        {bookingSlots.length > 0 ? bookingSlots.map(slot => (
                                            <button key={slot} onClick={() => setSelectedSlot(slot)}
                                                className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${selectedSlot === slot
                                                    ? 'bg-primary/15 text-primary border border-primary/30'
                                                    : isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'
                                                }`}>{slot}</button>
                                        )) : (
                                            <p className={`col-span-3 text-[11px] py-2 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>No slots available for this date</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Consultation Type</label>
                                    <div className="flex gap-2 mt-1">
                                        {getExpertConsultTypes(bookingExpert).map(ct => {
                                            const Icon = CONSULTATION_ICONS[ct] || MessageCircle;
                                            return (
                                                <button key={ct} onClick={() => setConsultType(ct)}
                                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs capitalize font-medium transition-colors ${consultType === ct
                                                        ? 'bg-primary/15 text-primary border border-primary/30'
                                                        : isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'
                                                    }`}><Icon size={12} /> {ct}</button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Describe your crop issue</label>
                                    <textarea value={cropIssue} onChange={e => setCropIssue(e.target.value)}
                                        placeholder="Brief description of the problem..."
                                        rows={2}
                                        className={`w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none resize-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                </div>

                                <button onClick={handleBook} disabled={!selectedSlot}
                                    className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-40 hover:opacity-90 transition-opacity">
                                    Confirm Booking {bookingExpert.fee > 0 ? `(₹${bookingExpert.fee})` : '(Free)'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
