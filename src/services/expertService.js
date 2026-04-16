/**
 * Expert Consultation Service
 * Booking system for agricultural expert consultations.
 * Uses localStorage for appointments and expert directory.
 */

const STORAGE_KEY = 'agrivision-consultations';

// Expert directory with real Indian agricultural institution types
const EXPERTS = [
    { id: 'e1', name: 'Dr. Ramesh Sharma', title: 'Plant Pathologist', institution: 'KVK Ludhiana', specialization: ['Rice Diseases', 'Wheat Diseases', 'Pest Management'], experience: 18, rating: 4.8, languages: ['Hindi', 'Punjabi', 'English'], available: true, fee: 0, avatar: '👨‍🔬', state: 'Punjab' },
    { id: 'e2', name: 'Dr. Priya Mehta', title: 'Entomologist', institution: 'IARI New Delhi', specialization: ['Insect Pest Control', 'IPM', 'Bio-Control'], experience: 12, rating: 4.9, languages: ['Hindi', 'English'], available: true, fee: 200, avatar: '👩‍🔬', state: 'Delhi' },
    { id: 'e3', name: 'Dr. K. Venkatesh', title: 'Agronomist', institution: 'ANGRAU Guntur', specialization: ['Cotton', 'Chilli', 'Soil Health'], experience: 22, rating: 4.6, languages: ['Telugu', 'English', 'Hindi'], available: true, fee: 150, avatar: '👨‍🌾', state: 'Andhra Pradesh' },
    { id: 'e4', name: 'Dr. Lakshmi Devi', title: 'Horticulturist', institution: 'IIHR Bangalore', specialization: ['Fruit Crops', 'Mango', 'Banana', 'Grape'], experience: 15, rating: 4.7, languages: ['Kannada', 'English', 'Hindi'], available: true, fee: 100, avatar: '👩‍🌾', state: 'Karnataka' },
    { id: 'e5', name: 'Mr. Suresh Patel', title: 'Agricultural Extension Officer', institution: 'KVK Anand', specialization: ['General Crop Advisory', 'Organic Farming', 'Government Schemes'], experience: 10, rating: 4.4, languages: ['Gujarati', 'Hindi', 'English'], available: true, fee: 0, avatar: '👨‍💼', state: 'Gujarat' },
    { id: 'e6', name: 'Dr. Anitha Kumari', title: 'Plant Virologist', institution: 'TNAU Coimbatore', specialization: ['Viral Diseases', 'Tomato', 'Chilli', 'Banana'], experience: 20, rating: 4.8, languages: ['Tamil', 'English'], available: false, fee: 250, avatar: '👩‍🔬', state: 'Tamil Nadu' },
    { id: 'e7', name: 'Dr. Manoj Kumar', title: 'Soil Scientist', institution: 'ICAR-NBSS Nagpur', specialization: ['Soil Health', 'Nutrient Management', 'Organic Carbon'], experience: 16, rating: 4.5, languages: ['Hindi', 'Marathi', 'English'], available: true, fee: 0, avatar: '🧑‍🔬', state: 'Maharashtra' },
    { id: 'e8', name: 'Dr. Sujata Das', title: 'Mycologist', institution: 'OUAT Bhubaneswar', specialization: ['Fungal Diseases', 'Rice', 'Vegetables'], experience: 14, rating: 4.6, languages: ['Odia', 'Hindi', 'English'], available: true, fee: 100, avatar: '👩‍🔬', state: 'Odisha' },
    { id: 'e9', name: 'Mr. Baldev Singh', title: 'Krishi Mitra', institution: 'State Agriculture Dept - Punjab', specialization: ['Wheat', 'Rice', 'Sugarcane', 'Farm Mechanization'], experience: 8, rating: 4.2, languages: ['Punjabi', 'Hindi'], available: true, fee: 0, avatar: '👨‍🌾', state: 'Punjab' },
    { id: 'e10', name: 'Dr. Meera Nair', title: 'Nematologist', institution: 'CTCRI Trivandrum', specialization: ['Root Diseases', 'Banana', 'Tuber Crops', 'Coconut'], experience: 19, rating: 4.7, languages: ['Malayalam', 'English'], available: true, fee: 150, avatar: '👩‍🔬', state: 'Kerala' },
];

const TIME_SLOTS = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM', '05:00 PM',
];

const CONSULTATION_TYPES = [
    { id: 'video', label: 'Video Call', icon: '📹', description: '30 min face-to-face via video' },
    { id: 'chat', label: 'Chat Consultation', icon: '💬', description: 'Text-based Q&A for 24 hours' },
    { id: 'phone', label: 'Phone Call', icon: '📞', description: '15 min phone consultation' },
    { id: 'field-visit', label: 'Field Visit', icon: '🚜', description: 'Expert visits your field (if nearby)' },
];

/** Get all experts, optionally filtered */
export function getExperts(filter = {}) {
    let list = [...EXPERTS];

    if (filter.specialization) {
        const spec = filter.specialization.toLowerCase();
        list = list.filter(e => e.specialization.some(s => s.toLowerCase().includes(spec)));
    }
    if (filter.state) {
        const st = filter.state.toLowerCase();
        list = list.filter(e => e.state.toLowerCase().includes(st));
    }
    if (filter.freeOnly) {
        list = list.filter(e => e.fee === 0);
    }
    if (filter.availableOnly) {
        list = list.filter(e => e.available);
    }
    if (filter.language) {
        const lang = filter.language.toLowerCase();
        list = list.filter(e => e.languages.some(l => l.toLowerCase().includes(lang)));
    }

    return list;
}

/** Get available time slots for a date */
export function getAvailableSlots(expertId, date) {
    const bookings = getBookings();
    const dateStr = typeof date === 'string' ? date : date.toISOString().slice(0, 10);

    const bookedSlots = bookings
        .filter(b => b.expertId === expertId && b.date === dateStr && b.status !== 'cancelled')
        .map(b => b.timeSlot);

    return TIME_SLOTS.filter(slot => !bookedSlots.includes(slot));
}

/** Book a consultation */
export function bookConsultation({ expertId, date, timeSlot, type, cropIssue, description, imageData }) {
    const expert = EXPERTS.find(e => e.id === expertId);
    if (!expert) throw new Error('Expert not found');

    const bookings = getBookings();
    const booking = {
        id: `booking_${Date.now()}`,
        expertId,
        expertName: expert.name,
        expertTitle: expert.title,
        institution: expert.institution,
        avatar: expert.avatar,
        date: typeof date === 'string' ? date : date.toISOString().slice(0, 10),
        timeSlot,
        type: type || 'video',
        cropIssue: cropIssue || '',
        description: description || '',
        imageData: imageData || null,
        fee: expert.fee,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
    };

    bookings.unshift(booking);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    window.dispatchEvent(new Event('consultation-updated'));
    return booking;
}

/** Cancel a booking */
export function cancelBooking(bookingId) {
    const bookings = getBookings();
    const idx = bookings.findIndex(b => b.id === bookingId);
    if (idx !== -1) {
        bookings[idx].status = 'cancelled';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
        window.dispatchEvent(new Event('consultation-updated'));
    }
}

/** Get all bookings */
export function getBookings() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

/** Get upcoming (future) bookings */
export function getUpcomingBookings() {
    const today = new Date().toISOString().slice(0, 10);
    return getBookings().filter(b => b.date >= today && b.status === 'confirmed');
}

export function getConsultationTypes() {
    return CONSULTATION_TYPES;
}

export { EXPERTS, TIME_SLOTS, CONSULTATION_TYPES };
