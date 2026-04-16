import { useState, useEffect } from 'react';
import LanguageContext from './languageContextValue';

// Supported languages with their native names
const LANGUAGES = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
    { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
];

// Supported language codes for quick lookup
const SUPPORTED_CODES = new Set(LANGUAGES.map(l => l.code));

// Map Indian states/UTs to their primary language
const STATE_LANG_MAP = {
    'andhra pradesh': 'te', 'telangana': 'te',
    'tamil nadu': 'ta',
    'karnataka': 'kn',
    'kerala': 'ml',
    'maharashtra': 'mr', 'goa': 'mr',
    'west bengal': 'bn', 'tripura': 'bn',
    'gujarat': 'gu', 'dadra and nagar haveli': 'gu', 'daman and diu': 'gu',
    'punjab': 'pa', 'chandigarh': 'pa',
    'odisha': 'or',
    'uttar pradesh': 'hi', 'madhya pradesh': 'hi', 'rajasthan': 'hi',
    'bihar': 'hi', 'jharkhand': 'hi', 'chhattisgarh': 'hi',
    'uttarakhand': 'hi', 'himachal pradesh': 'hi', 'haryana': 'hi',
    'delhi': 'hi', 'jammu and kashmir': 'hi', 'ladakh': 'hi',
};

// Detect language from browser navigator.language / navigator.languages
function detectFromBrowser() {
    try {
        const langs = navigator.languages || [navigator.language || ''];
        for (const rawLang of langs) {
            const code = rawLang.split('-')[0].toLowerCase();
            if (SUPPORTED_CODES.has(code)) return code;
        }
    } catch { /* ignore */ }
    return null;
}

// Detect language from geolocation (async) via free IP-based API
async function detectFromLocation() {
    try {
        // Try ipapi.co first (free, no key needed, returns region)
        const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(4000) });
        if (res.ok) {
            const data = await res.json();
            if (data.country_code === 'IN' && data.region) {
                const region = data.region.toLowerCase();
                for (const [state, langCode] of Object.entries(STATE_LANG_MAP)) {
                    if (region.includes(state) || state.includes(region)) {
                        localStorage.setItem('agrivision-detected-state', data.region);
                        return langCode;
                    }
                }
                // If region is in India but state not mapped, default to Hindi
                localStorage.setItem('agrivision-detected-state', data.region);
                return 'hi';
            }
        }
    } catch { /* network error or timeout — ignore */ }
    return null;
}


// All UI translations — English uses simple, easy-to-read words
const translations = {
    en: {
        // Sidebar
        dashboard: 'Dashboard',
        uploadScan: 'Upload Scan',
        liveScan: 'Live Scan',
        scanResults: 'Scan Results',
        analytics: 'Analytics',
        history: 'History',
        settings: 'Settings',
        encyclopedia: 'Encyclopedia',
        cropCalendar: 'Crop Calendar',
        batchScan: 'Batch Scan',
        mandiPrices: 'Mandi Prices',
        treatmentTracker: 'Treatment Tracker',
        costCalculator: 'Cost Calculator',
        alertMap: 'Disease Alerts',
        expertConsult: 'Expert Consult',
        forum: 'Community Forum',
        collapse: 'Collapse',
        logout: 'Logout',

        // Navbar
        searchPlaceholder: 'Search scans, diseases...',
        notifications: 'Notifications',
        profile: 'Profile',
        help: 'Help',
        farmer: 'Farmer',

        // Upload page
        uploadTitle: 'Upload Scan',
        uploadDesc: 'Upload leaf, stem, root, or fruit pictures for AI disease check',
        leafImage: 'Leaf Picture',
        leafDesc: 'Upload a clear photo of the sick leaf',
        stemImage: 'Stem Picture',
        stemDesc: 'Upload a photo showing stem problem',
        rootImage: 'Root Picture',
        rootDesc: 'Upload a photo of the root area',
        fruitImage: 'Fruit Picture',
        fruitDesc: 'Upload a photo of the bad fruit',
        dragDrop: 'Drag & drop or click',
        fileLimit: 'PNG, JPG up to 10MB',
        uploaded: 'Uploaded',
        startAnalysis: 'Start AI Check',
        analyzing: 'Checking...',
        apiKeyNeeded: 'Backend AI Unavailable',
        apiKeyDesc: 'Server AI credentials are missing. Local fallback model will be used.',
        goToSettings: 'Go to Settings',
        retry: 'Try Again',
        rateLimited: 'Too many tries. Please wait and try again.',
        noImage: 'Please upload at least one picture',

        // Result page
        resultTitle: 'Scan Results',
        resultDesc: 'AI check done — see results below',
        cropFound: 'Crop Found',
        diseaseFound: 'Disease Found',
        confidence: 'How Sure',
        severityLevel: 'How Bad:',
        symptomsFound: 'Signs Found',
        aiActions: 'What To Do (AI Advice)',
        noResults: 'No scan results found.',
        goToUpload: 'Go to Upload',
        offlineNote: '(Fallback mode - used local model inference)',

        // Treatment
        treatmentTitle: 'Medicine to Use',
        pesticide: 'Pesticide',
        activeIngredient: 'Active Chemical',
        dosage: 'How Much to Use',
        sprayFrequency: 'How Often to Spray',
        duration: 'For How Long',
        safetyPeriod: 'Wait Before Harvest',
        estimatedCost: 'Estimated Cost',

        // Fertilizer
        fertilizerTitle: 'Fertilizer to Use',
        recommendedFert: 'Best Fertilizer',
        nutrientType: 'Nutrient Type',
        soilCorrection: 'Soil Fix',
        organicOption: 'Natural Option',

        // Precaution
        precautionTitle: 'Safety Tips',

        // Compare
        compareTitle: 'Compare Options',
        chemical: 'Chemical',
        organic: 'Natural',
        cost: 'Cost',
        recoverySpeed: 'How Fast It Works',
        fast: 'Fast',
        slow: 'Slow',
        envImpact: 'Effect on Nature',
        moderate: 'Some',
        low: 'Little',

        // Dashboard
        totalScans: 'Total Scans',
        diseasesFound: 'Diseases Found',
        healthyCrops: 'Healthy Crops',
        aiAccuracy: 'AI Accuracy',
        recentScans: 'Recent Scans',
        quickActions: 'Quick Actions',
        newScan: 'New Scan',
        viewAnalytics: 'See Reports',
        scanHistory: 'Past Scans',

        // Landing
        heroTitle: 'Smart Crop Disease Finder',
        heroDesc: 'Use AI to find plant diseases fast. Upload a picture and get answers in seconds.',
        getStarted: 'Get Started',
        learnMore: 'Learn More',
        howItWorks: 'How It Works',
        uploadStep: 'Upload Picture',
        uploadStepDesc: 'Take a photo of the sick leaf, stem, or root',
        aiStep: 'AI Check',
        aiStepDesc: 'Our smart system looks at the picture',
        resultStep: 'Get Results',
        resultStepDesc: 'See what disease it is and how sure we are',
        actionStep: 'Take Action',
        actionStepDesc: 'Follow the treatment plan and watch progress',

        // Settings
        settingsTitle: 'Settings',
        apiKeyLabel: 'AI Backend Status',
        language: 'Language',

        // Severity
        mild: 'Mild',
        moderateSev: 'Medium',
        severe: 'Bad',
        healthy: 'Healthy',

        // Store
        storeTitle: 'Find Nearby Stores',

        // LiveScan
        liveScanTitle: 'Live Camera Scan',
        liveScanDesc: 'Point your camera at the plant to scan',
        capture: 'Take Photo',
        startCamera: 'Start Camera',
        stopCamera: 'Stop Camera',

        // Analysis stages
        stage1: 'Sending picture to AI...',
        stage2: 'Finding crop type...',
        stage3: 'Looking for disease signs...',
        stage4: 'Finding best treatment...',
        stage5: 'Making report...',
        stage6: 'Waiting for AI... Please hold...',

        // Login page
        login: 'Login',
        register: 'Register',
        signIn: 'Sign In',
        createAccount: 'Create Account',
        emailPlaceholder: 'Email Address',
        passwordPlaceholder: 'Password',
        fullName: 'Full Name',
        forgotPassword: 'Forgot password?',
        noAccount: "Don't have account?",
        haveAccount: 'Already have account?',
        backHome: 'Back to Home',
        selectState: 'Select State',

        // Landing page
        poweredByAI: 'Powered by Deep Learning AI',
        heroPrefix: 'AI-Powered',
        heroHighlight: 'Crop Disease',
        heroSuffix: 'Detection',
        heroDescription: 'Detect diseases from leaf, stem, and root images instantly. Get AI-powered treatment recommendations, organic solutions, and risk predictions.',
        scanYourCrop: 'Scan Your Crop Now',
        seeHowItWorks: 'See How It Works',
        accuracy: 'Accuracy',
        diseases: 'Diseases',
        scans: 'Scans',
        processLabel: 'Process',
        step1Title: 'Upload Image',
        step1Desc: 'Take a photo of the affected leaf, stem, or root',
        step2Title: 'AI Analysis',
        step2Desc: 'Our deep learning model analyzes the image',
        step3Title: 'Get Results',
        step3Desc: 'Receive disease diagnosis with confidence score',
        step4Title: 'Take Action',
        step4Desc: 'Follow treatment plan and monitor progress',
        featuresLabel: 'Features',
        whyChoose: 'Why Choose AgriVision AI?',
        featureAITitle: 'AI Disease Detection',
        featureAIDesc: 'Advanced CNN models analyze leaf, stem, and root images with 98%+ accuracy',
        featureTreatTitle: 'Treatment Plans',
        featureTreatDesc: 'Instant organic & chemical treatment recommendations tailored to your crop',
        featureAnalyticsTitle: 'Smart Analytics',
        featureAnalyticsDesc: 'Track disease trends, seasonal patterns, and crop health over time',
        featureInstantTitle: 'Instant Results',
        featureInstantDesc: 'Get detailed diagnosis in under 5 seconds with our optimized AI pipeline',
        innovationLabel: 'Innovation',
        cuttingEdgeTitle: 'Cutting-Edge AI Technology',
        cuttingEdgeDesc: 'Our deep learning pipeline utilizes ResNet-50 and EfficientNet architectures trained on 100,000+ annotated plant images, covering 50+ crop diseases across multiple plant parts.',
        aiFeat1: 'Multi-part detection (leaf, stem, root)',
        aiFeat2: 'Real-time severity assessment',
        aiFeat3: 'Personalized treatment plans',
        aiFeat4: 'Seasonal risk predictions',
        readyToProtect: 'Ready to Protect Your Crops?',
        ctaDescription: 'Start detecting diseases today with our AI-powered platform. Free to get started.',
        getStartedFree: 'Get Started Free',
        allRightsReserved: '© 2026 AgriVision AI. All rights reserved.',
    },
    hi: {
        dashboard: 'डैशबोर्ड', uploadScan: 'स्कैन अपलोड', liveScan: 'लाइव स्कैन',
        scanResults: 'स्कैन परिणाम', analytics: 'विश्लेषण', history: 'इतिहास',
        settings: 'सेटिंग्स', encyclopedia: 'विश्वकोश', cropCalendar: 'फसल कैलेंडर', batchScan: 'बैच स्कैन', mandiPrices: 'मंडी भाव', treatmentTracker: 'उपचार ट्रैकर', collapse: 'छोटा करें', logout: 'लॉगआउट',
        searchPlaceholder: 'स्कैन, बीमारी खोजें...', notifications: 'सूचनाएं',
        profile: 'प्रोफ़ाइल', help: 'मदद', farmer: 'किसान',
        uploadTitle: 'स्कैन अपलोड करें', uploadDesc: 'AI बीमारी जांच के लिए पत्ती, तना, जड़ या फल की तस्वीर अपलोड करें',
        leafImage: 'पत्ती की तस्वीर', leafDesc: 'बीमार पत्ती की साफ तस्वीर अपलोड करें',
        stemImage: 'तने की तस्वीर', stemDesc: 'तने की समस्या दिखाने वाली तस्वीर अपलोड करें',
        rootImage: 'जड़ की तस्वीर', rootDesc: 'जड़ क्षेत्र की तस्वीर अपलोड करें',
        fruitImage: 'फल की तस्वीर', fruitDesc: 'खराब फल की तस्वीर अपलोड करें',
        dragDrop: 'खींचें और छोड़ें या क्लिक करें', fileLimit: 'PNG, JPG 10MB तक',
        uploaded: 'अपलोड हो गया', startAnalysis: 'AI जांच शुरू करें', analyzing: 'जांच हो रही है...',
        apiKeyNeeded: 'API कुंजी चाहिए', apiKeyDesc: 'AI जांच के लिए सेटिंग्स में API कुंजी सेट करें',
        goToSettings: 'सेटिंग्स पर जाएं', retry: 'फिर से कोशिश करें',
        rateLimited: 'बहुत ज्यादा कोशिश। कृपया रुकें और फिर कोशिश करें।',
        noImage: 'कृपया कम से कम एक तस्वीर अपलोड करें',
        resultTitle: 'स्कैन परिणाम', resultDesc: 'AI जांच पूरी — नीचे परिणाम देखें',
        cropFound: 'फसल पहचानी', diseaseFound: 'बीमारी मिली', confidence: 'कितना पक्का',
        severityLevel: 'कितना गंभीर:', symptomsFound: 'लक्षण मिले', aiActions: 'क्या करें (AI सलाह)',
        noResults: 'कोई स्कैन परिणाम नहीं मिला।', goToUpload: 'अपलोड पर जाएं',
        offlineNote: '(ऑफ़लाइन मोड — असली AI जांच के लिए सेटिंग्स में API कुंजी सेट करें)',
        treatmentTitle: 'इलाज / दवाई', pesticide: 'कीटनाशक', activeIngredient: 'सक्रिय रसायन',
        dosage: 'कितना उपयोग करें', sprayFrequency: 'कितनी बार छिड़काव', duration: 'कितने दिन',
        safetyPeriod: 'कटाई से पहले रुकें', estimatedCost: 'अनुमानित लागत',
        fertilizerTitle: 'खाद की सिफारिश', recommendedFert: 'सबसे अच्छा खाद',
        nutrientType: 'पोषक तत्व', soilCorrection: 'मिट्टी सुधार', organicOption: 'जैविक विकल्प',
        precautionTitle: 'सुरक्षा सावधानियां', compareTitle: 'विकल्प तुलना',
        chemical: 'रासायनिक', organic: 'जैविक', cost: 'लागत',
        recoverySpeed: 'कितनी जल्दी असर', fast: 'तेज़', slow: 'धीमा',
        envImpact: 'प्रकृति पर असर', moderate: 'मध्यम', low: 'कम',
        totalScans: 'कुल स्कैन', diseasesFound: 'बीमारियां मिलीं', healthyCrops: 'स्वस्थ फसलें',
        aiAccuracy: 'AI सटीकता', recentScans: 'हाल के स्कैन', quickActions: 'त्वरित कार्य',
        newScan: 'नया स्कैन', viewAnalytics: 'रिपोर्ट देखें', scanHistory: 'पुराने स्कैन',
        heroTitle: 'स्मार्ट फसल रोग पहचान', heroDesc: 'AI से पौधों की बीमारी तेज़ी से पहचानें। तस्वीर अपलोड करें और सेकंडों में जवाब पाएं।',
        getStarted: 'शुरू करें', learnMore: 'और जानें', howItWorks: 'कैसे काम करता है',
        settingsTitle: 'सेटिंग्स', apiKeyLabel: 'Gemini API कुंजी', language: 'भाषा',
        mild: 'हल्का', moderateSev: 'मध्यम', severe: 'गंभीर', healthy: 'स्वस्थ',
        storeTitle: 'पास के दुकान ढूंढें',
        liveScanTitle: 'लाइव कैमरा स्कैन', liveScanDesc: 'पौधे पर कैमरा दिखाएं',
        capture: 'फोटो लें', startCamera: 'कैमरा शुरू', stopCamera: 'कैमरा बंद',
        stage1: 'AI को तस्वीर भेज रहे हैं...', stage2: 'फसल का प्रकार ढूंढ रहे हैं...',
        stage3: 'बीमारी के लक्षण ढूंढ रहे हैं...', stage4: 'इलाज ढूंढ रहे हैं...',
        stage5: 'रिपोर्ट बना रहे हैं...',
        stage6: 'AI का इंतजार कर रहे हैं... कृपया रुकें...',
        login: 'लॉगिन', register: 'रजिस्टर', signIn: 'साइन इन', createAccount: 'खाता बनाएं',
        emailPlaceholder: 'ईमेल पता', passwordPlaceholder: 'पासवर्ड', fullName: 'पूरा नाम',
        forgotPassword: 'पासवर्ड भूल गए?', noAccount: 'खाता नहीं है?', haveAccount: 'पहले से खाता है?',
        backHome: 'होम पर वापस', selectState: 'राज्य चुनें',
        poweredByAI: 'डीप लर्निंग AI द्वारा संचालित',
        heroPrefix: 'AI-संचालित', heroHighlight: 'फसल रोग', heroSuffix: 'पहचान',
        heroDescription: 'पत्ती, तना और जड़ की तस्वीरों से तुरंत बीमारी का पता लगाएं। AI-संचालित उपचार सुझाव, जैविक समाधान और जोखिम अनुमान प्राप्त करें।',
        scanYourCrop: 'अभी फसल स्कैन करें', seeHowItWorks: 'कैसे काम करता है देखें',
        accuracy: 'सटीकता', diseases: 'बीमारियां', scans: 'स्कैन',
        processLabel: 'प्रक्रिया',
        step1Title: 'तस्वीर अपलोड करें', step1Desc: 'बीमार पत्ती, तना या जड़ की तस्वीर लें',
        step2Title: 'AI विश्लेषण', step2Desc: 'हमारा डीप लर्निंग मॉडल तस्वीर का विश्लेषण करता है',
        step3Title: 'परिणाम पाएं', step3Desc: 'विश्वास स्कोर के साथ रोग निदान प्राप्त करें',
        step4Title: 'कार्रवाई करें', step4Desc: 'उपचार योजना का पालन करें और प्रगति देखें',
        featuresLabel: 'विशेषताएं', whyChoose: 'AgriVision AI क्यों चुनें?',
        featureAITitle: 'AI रोग पहचान', featureAIDesc: 'उन्नत CNN मॉडल 98%+ सटीकता से पत्ती, तना और जड़ की तस्वीरों का विश्लेषण करते हैं',
        featureTreatTitle: 'उपचार योजनाएं', featureTreatDesc: 'आपकी फसल के अनुसार तत्काल जैविक और रासायनिक उपचार सुझाव',
        featureAnalyticsTitle: 'स्मार्ट विश्लेषण', featureAnalyticsDesc: 'बीमारी के रुझान, मौसमी पैटर्न और फसल स्वास्थ्य ट्रैक करें',
        featureInstantTitle: 'तत्काल परिणाम', featureInstantDesc: 'हमारी AI पाइपलाइन से 5 सेकंड में विस्तृत निदान पाएं',
        innovationLabel: 'नवाचार', cuttingEdgeTitle: 'अत्याधुनिक AI तकनीक',
        cuttingEdgeDesc: 'हमारी डीप लर्निंग पाइपलाइन ResNet-50 और EfficientNet आर्किटेक्चर का उपयोग करती है, 1,00,000+ पौधों की तस्वीरों पर प्रशिक्षित।',
        aiFeat1: 'बहु-भाग पहचान (पत्ती, तना, जड़)', aiFeat2: 'रियल-टाइम गंभीरता मूल्यांकन',
        aiFeat3: 'व्यक्तिगत उपचार योजनाएं', aiFeat4: 'मौसमी जोखिम अनुमान',
        readyToProtect: 'अपनी फसलों की रक्षा के लिए तैयार?',
        ctaDescription: 'हमारे AI प्लेटफॉर्म से आज ही बीमारी का पता लगाना शुरू करें। शुरू करना मुफ्त है।',
        getStartedFree: 'मुफ्त में शुरू करें',
        allRightsReserved: '© 2026 AgriVision AI। सर्वाधिकार सुरक्षित।',
    },
    te: {
        dashboard: 'డాష్‌బోర్డ్', uploadScan: 'స్కాన్ అప్‌లోడ్', liveScan: 'లైవ్ స్కాన్',
        scanResults: 'స్కాన్ ఫలితాలు', analytics: 'విశ్లేషణ', history: 'చరిత్ర',
        settings: 'సెట్టింగ్‌లు', encyclopedia: 'విజ్ఞానకోశం', cropCalendar: 'పంట క్యాలెండర్', batchScan: 'బ్యాచ్ స్కాన్', mandiPrices: 'మార్కెట్ ధరలు', treatmentTracker: 'చికిత్స ట్రాకర్', costCalculator: 'ఖర్చు కాలికేటర్', alertMap: 'వ్యాధి హెచ్చరిక', expertConsult: 'నిపుణుల సలహా', forum: 'రైతు ఫోరం', collapse: 'కుదించు', logout: 'లాగ్‌అవుట్',
        searchPlaceholder: 'స్కాన్‌లు, వ్యాధులు వెతకండి...', notifications: 'నోటిఫికేషన్లు',
        profile: 'ప్రొఫైల్', help: 'సహాయం', farmer: 'రైతు',
        uploadTitle: 'స్కాన్ అప్‌లోడ్ చేయండి', uploadDesc: 'AI వ్యాధి పరీక్ష కోసం ఆకు, కాండం, వేరు లేదా పండు ఫోటో అప్‌లోడ్ చేయండి',
        leafImage: 'ఆకు ఫోటో', leafDesc: 'రోగం ఉన్న ఆకు ఫోటో అప్‌లోడ్ చేయండి',
        stemImage: 'కాండం ఫోటో', stemDesc: 'కాండం సమస్య ఫోటో అప్‌లోడ్ చేయండి',
        rootImage: 'వేరు ఫోటో', rootDesc: 'వేరు ప్రాంతం ఫోటో అప్‌లోడ్ చేయండి',
        fruitImage: 'పండు ఫోటో', fruitDesc: 'పాడైన పండు ఫోటో అప్‌లోడ్ చేయండి',
        dragDrop: 'లాగి వదలండి లేదా క్లిక్ చేయండి', fileLimit: 'PNG, JPG 10MB వరకు',
        uploaded: 'అప్‌లోడ్ అయింది', startAnalysis: 'AI పరీక్ష ప్రారంభించండి', analyzing: 'పరీక్షిస్తున్నాం...',
        apiKeyNeeded: 'API కీ అవసరం', apiKeyDesc: 'AI పరీక్ష కోసం సెట్టింగ్‌లలో API కీ సెట్ చేయండి',
        goToSettings: 'సెట్టింగ్‌లకు వెళ్ళండి', retry: 'మళ్ళీ ప్రయత్నించండి',
        rateLimited: 'చాలా ప్రయత్నాలు. దయచేసి వేచి ఉండి మళ్ళీ ప్రయత్నించండి.',
        noImage: 'దయచేసి కనీసం ఒక ఫోటో అప్‌లోడ్ చేయండి',
        resultTitle: 'స్కాన్ ఫలితాలు', resultDesc: 'AI పరీక్ష పూర్తయింది — కింద ఫలితాలు చూడండి',
        cropFound: 'పంట గుర్తించబడింది', diseaseFound: 'వ్యాధి కనుగొనబడింది', confidence: 'ఎంత ఖచ్చితం',
        severityLevel: 'ఎంత తీవ్రం:', symptomsFound: 'లక్షణాలు కనబడ్డాయి', aiActions: 'ఏమి చేయాలి (AI సలహా)',
        noResults: 'స్కాన్ ఫలితాలు లేవు.', goToUpload: 'అప్‌లోడ్‌కు వెళ్ళండి',
        treatmentTitle: 'చికిత్స / మందు', pesticide: 'పురుగుమందు', activeIngredient: 'క్రియాశీల రసాయనం',
        dosage: 'ఎంత వాడాలి', sprayFrequency: 'ఎన్ని సార్లు పిచికారీ', duration: 'ఎన్ని రోజులు',
        safetyPeriod: 'పంట కోతకు ముందు వేచి ఉండండి', estimatedCost: 'అంచనా ఖర్చు',
        fertilizerTitle: 'ఎరువు సిఫార్సు', recommendedFert: 'ఉత్తమ ఎరువు',
        nutrientType: 'పోషకాల రకం', soilCorrection: 'నేల మెరుగుదల', organicOption: 'సహజ ఎంపిక',
        precautionTitle: 'భద్రతా జాగ్రత్తలు', compareTitle: 'ఎంపికల పోలిక',
        chemical: 'రసాయన', organic: 'సహజ', cost: 'ఖర్చు',
        recoverySpeed: 'ఎంత వేగంగా పని చేస్తుంది', fast: 'వేగం', slow: 'నెమ్మది',
        envImpact: 'ప్రకృతిపై ప్రభావం', moderate: 'మధ్యస్థం', low: 'తక్కువ',
        totalScans: 'మొత్తం స్కాన్‌లు', diseasesFound: 'వ్యాధులు కనబడ్డాయి', healthyCrops: 'ఆరోగ్యకరమైన పంటలు',
        aiAccuracy: 'AI ఖచ్చితత్వం', settingsTitle: 'సెట్టింగ్‌లు', language: 'భాష',
        mild: 'తేలిక', moderateSev: 'మధ్యస్థం', severe: 'తీవ్రం', healthy: 'ఆరోగ్యకరం',
        storeTitle: 'సమీపంలోని దుకాణాలు',
        heroTitle: 'స్మార్ట్ పంట వ్యాధి గుర్తింపు', getStarted: 'ప్రారంభించండి',
        stage1: 'AI కి ఫోటో పంపుతున్నాం...', stage2: 'పంట రకం గుర్తిస్తున్నాం...',
        stage3: 'వ్యాధి లక్షణాలు చూస్తున్నాం...', stage4: 'చికిత్స వెతుకుతున్నాం...',
        stage5: 'నివేదిక తయారు చేస్తున్నాం...',
        stage6: 'AI కోసం వేచి ఉన్నాం... దయచేసి ఆగండి...',
        login: 'లాగిన్', register: 'రిజిస్టర్', signIn: 'సైన్ ఇన్', createAccount: 'ఖాతా సృష్టించండి',
        emailPlaceholder: 'ఇమెయిల్ చిరునామా', passwordPlaceholder: 'పాస్‌వర్డ్', fullName: 'పూర్తి పేరు',
        forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?', noAccount: 'ఖాతా లేదా?', haveAccount: 'ఇప్పటికే ఖాతా ఉందా?',
        backHome: 'హోమ్‌కు తిరిగి', selectState: 'రాష్ట్రం ఎంచుకోండి',
        poweredByAI: 'డీప్ లెర్నింగ్ AI ఆధారిత',
        heroPrefix: 'AI-ఆధారిత', heroHighlight: 'పంట వ్యాధి', heroSuffix: 'గుర్తింపు',
        heroDescription: 'ఆకు, కాండం మరియు వేరు చిత్రాల నుండి తక్షణమే వ్యాధులను గుర్తించండి. AI-ఆధారిత చికిత్స సిఫార్సులు, సేంద్రీయ పరిష్కారాలు మరియు ప్రమాద అంచనాలు పొందండి.',
        scanYourCrop: 'ఇప్పుడు మీ పంటను స్కాన్ చేయండి', seeHowItWorks: 'ఇది ఎలా పనిచేస్తుందో చూడండి',
        accuracy: 'ఖచ్చితత్వం', diseases: 'వ్యాధులు', scans: 'స్కాన్‌లు',
        processLabel: 'ప్రక్రియ',
        step1Title: 'చిత్రం అప్‌లోడ్ చేయండి', step1Desc: 'ప్రభావిత ఆకు, కాండం లేదా వేరు ఫోటో తీయండి',
        step2Title: 'AI విశ్లేషణ', step2Desc: 'మా డీప్ లెర్నింగ్ మోడల్ చిత్రాన్ని విశ్లేషిస్తుంది',
        step3Title: 'ఫలితాలు పొందండి', step3Desc: 'విశ్వాస స్కోరుతో వ్యాధి నిర్ధారణ పొందండి',
        step4Title: 'చర్య తీసుకోండి', step4Desc: 'చికిత్స ప్రణాళికను అనుసరించండి మరియు పురోగతిని పర్యవేక్షించండి',
        featuresLabel: 'ఫీచర్లు', whyChoose: 'AgriVision AI ఎందుకు ఎంచుకోవాలి?',
        featureAITitle: 'AI వ్యాధి గుర్తింపు', featureAIDesc: 'అధునాతన CNN మోడల్స్ 98%+ ఖచ్చితత్వంతో ఆకు, కాండం మరియు వేరు చిత్రాలను విశ్లేషిస్తాయి',
        featureTreatTitle: 'చికిత్స ప్రణాళికలు', featureTreatDesc: 'మీ పంటకు అనుగుణంగా తక్షణ సేంద్రీయ & రసాయన చికిత్స సిఫార్సులు',
        featureAnalyticsTitle: 'స్మార్ట్ విశ్లేషణ', featureAnalyticsDesc: 'వ్యాధి ధోరణులు, కాలానుగుణ నమూనాలు మరియు పంట ఆరోగ్యాన్ని ట్రాక్ చేయండి',
        featureInstantTitle: 'తక్షణ ఫలితాలు', featureInstantDesc: 'మా AI పైప్‌లైన్‌తో 5 సెకన్లలో వివరణాత్మక నిర్ధారణ పొందండి',
        innovationLabel: 'ఆవిష్కరణ', cuttingEdgeTitle: 'అత్యాధునిక AI సాంకేతికత',
        cuttingEdgeDesc: 'మా డీప్ లెర్నింగ్ పైప్‌లైన్ ResNet-50 మరియు EfficientNet ఆర్కిటెక్చర్‌లను ఉపయోగిస్తుంది, 1,00,000+ మొక్కల చిత్రాలపై శిక్షణ పొందింది.',
        aiFeat1: 'బహుళ-భాగ గుర్తింపు (ఆకు, కాండం, వేరు)', aiFeat2: 'రియల్-టైమ్ తీవ్రత అంచనా',
        aiFeat3: 'వ్యక్తిగత చికిత్స ప్రణాళికలు', aiFeat4: 'కాలానుగుణ ప్రమాద అంచనాలు',
        readyToProtect: 'మీ పంటలను రక్షించడానికి సిద్ధంగా ఉన్నారా?',
        ctaDescription: 'మా AI ప్లాట్‌ఫారమ్‌తో ఈరోజే వ్యాధులను గుర్తించడం ప్రారంభించండి. ప్రారంభించడం ఉచితం.',
        getStartedFree: 'ఉచితంగా ప్రారంభించండి',
        allRightsReserved: '© 2026 AgriVision AI. అన్ని హక్కులు రిజర్వ్ చేయబడ్డాయి.',
    },
    ta: {
        dashboard: 'டாஷ்போர்டு', uploadScan: 'ஸ்கேன் பதிவேற்றம்', liveScan: 'நேரடி ஸ்கேன்',
        scanResults: 'ஸ்கேன் முடிவுகள்', analytics: 'பகுப்பாய்வு', history: 'வரலாறு',
        settings: 'அமைப்புகள்', encyclopedia: 'நோய் களஞ்சியம்', cropCalendar: 'பயிர் நாட்காட்டி', batchScan: 'தொகுதி ஸ்கேன்', mandiPrices: 'சந்தை விலை', treatmentTracker: 'சிகிச்சை கண்காணிப்பு', costCalculator: 'செலவு கணிப்பான்', alertMap: 'நோய் எச்சரிக்கை', expertConsult: 'நிபுணர் ஆலோசனை', forum: 'விவசாயி மன்றம்', collapse: 'சுருக்கு', logout: 'வெளியேறு',
        searchPlaceholder: 'ஸ்கேன், நோய்களை தேடுங்கள்...', farmer: 'விவசாயி',
        uploadTitle: 'ஸ்கேன் பதிவேற்றம்', uploadDesc: 'AI நோய் பரிசோதனைக்கு இலை, தண்டு, வேர் அல்லது பழ புகைப்படம் பதிவேற்றவும்',
        leafImage: 'இலை புகைப்படம்', stemImage: 'தண்டு புகைப்படம்', rootImage: 'வேர் புகைப்படம்', fruitImage: 'பழ புகைப்படம்',
        dragDrop: 'இழுத்து விடுங்கள் அல்லது கிளிக் செய்யுங்கள்', uploaded: 'பதிவேற்றப்பட்டது',
        startAnalysis: 'AI பரிசோதனை தொடங்கு', analyzing: 'பரிசோதிக்கிறது...',
        resultTitle: 'ஸ்கேன் முடிவுகள்', cropFound: 'பயிர் கண்டறியப்பட்டது', diseaseFound: 'நோய் கண்டறியப்பட்டது',
        confidence: 'எவ்வளவு உறுதி', severityLevel: 'எவ்வளவு கடுமை:',
        treatmentTitle: 'சிகிச்சை / மருந்து', pesticide: 'பூச்சிக்கொல்லி',
        fertilizerTitle: 'உர பரிந்துரை', precautionTitle: 'பாதுகாப்பு குறிப்புகள்',
        mild: 'லேசான', moderateSev: 'மத்திய', severe: 'கடுமையான', healthy: 'ஆரோக்கியமான',
        language: 'மொழி', settingsTitle: 'அமைப்புகள்',
        storeTitle: 'அருகிலுள்ள கடைகள்', retry: 'மீண்டும் முயற்சிக்கவும்',
        heroTitle: 'ஸ்மார்ட் பயிர் நோய் கண்டறிதல்', getStarted: 'தொடங்குங்கள்',
        poweredByAI: 'டீப் லெர்னிங் AI மூலம் இயக்கப்படுகிறது',
        heroPrefix: 'AI-இயக்க', heroHighlight: 'பயிர் நோய்', heroSuffix: 'கண்டறிதல்',
        heroDescription: 'இலை, தண்டு மற்றும் வேர் படங்களிலிருந்து உடனடியாக நோய்களைக் கண்டறியுங்கள். AI சிகிச்சை பரிந்துரைகள், இயற்கை தீர்வுகள் மற்றும் ஆபத்து கணிப்புகளைப் பெறுங்கள்.',
        scanYourCrop: 'இப்போது உங்கள் பயிரை ஸ்கேன் செய்யுங்கள்', seeHowItWorks: 'எப்படி வேலை செய்கிறது பாருங்கள்',
        accuracy: 'துல்லியம்', diseases: 'நோய்கள்', scans: 'ஸ்கேன்கள்',
        readyToProtect: 'உங்கள் பயிர்களைப் பாதுகாக்க தயாரா?',
        ctaDescription: 'எங்கள் AI தளத்துடன் இன்றே நோய்களைக் கண்டறியத் தொடங்குங்கள். தொடங்குவது இலவசம்.',
        getStartedFree: 'இலவசமாகத் தொடங்குங்கள்',
        allRightsReserved: '© 2026 AgriVision AI. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    },
    kn: {
        dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', uploadScan: 'ಸ್ಕ್ಯಾನ್ ಅಪ್‌ಲೋಡ್', liveScan: 'ಲೈವ್ ಸ್ಕ್ಯಾನ್',
        scanResults: 'ಸ್ಕ್ಯಾನ್ ಫಲಿತಾಂಶಗಳು', analytics: 'ವಿಶ್ಲೇಷಣೆ', history: 'ಇತಿಹಾಸ',
        settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', encyclopedia: 'ರೋಗ ವಿಶ್ವಕೋಶ', cropCalendar: 'ಬೆಳೆ ಕ್ಯಾಲೆಂಡರ್', batchScan: 'ಬ್ಯಾಚ್ ಸ್ಕ್ಯಾನ್', mandiPrices: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆ', treatmentTracker: 'ಚಿಕಿತ್ಸೆ ಟ್ರ್ಯಾಕರ್', costCalculator: 'ವೆಚ್ಚ ಕ್ಯಾಲ್ಕುಲೇಟರ್', alertMap: 'ರೋಗ ಎಚ್ಚರಿಕೆ', expertConsult: 'ತಜ್ಞರ ಸಲಹೆ', forum: 'ರೈತ ವೇದಿಕೆ', collapse: 'ಕುಗ್ಗಿಸು', logout: 'ಲಾಗ್ಔಟ್',
        searchPlaceholder: 'ಸ್ಕ್ಯಾನ್, ರೋಗಗಳನ್ನು ಹುಡುಕಿ...', farmer: 'ರೈತ',
        uploadTitle: 'ಸ್ಕ್ಯಾನ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ', leafImage: 'ಎಲೆ ಫೋಟೋ', stemImage: 'ಕಾಂಡ ಫೋಟೋ',
        rootImage: 'ಬೇರು ಫೋಟೋ', fruitImage: 'ಹಣ್ಣು ಫೋಟೋ',
        startAnalysis: 'AI ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ', resultTitle: 'ಸ್ಕ್ಯಾನ್ ಫಲಿತಾಂಶಗಳು',
        cropFound: 'ಬೆಳೆ ಗುರುತಿಸಲಾಗಿದೆ', diseaseFound: 'ರೋಗ ಕಂಡುಬಂದಿದೆ',
        treatmentTitle: 'ಚಿಕಿತ್ಸೆ / ಔಷಧಿ', fertilizerTitle: 'ಗೊಬ್ಬರ ಶಿಫಾರಸು',
        precautionTitle: 'ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು', language: 'ಭಾಷೆ', settingsTitle: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
        mild: 'ಸೌಮ್ಯ', moderateSev: 'ಮಧ್ಯಮ', severe: 'ತೀವ್ರ', healthy: 'ಆರೋಗ್ಯಕರ',
        heroTitle: 'ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ರೋಗ ಗುರುತಿಸುವಿಕೆ', getStarted: 'ಪ್ರಾರಂಭಿಸಿ',
        poweredByAI: 'ಡೀಪ್ ಲರ್ನಿಂಗ್ AI ಮೂಲಕ ನಡೆಸಲಾಗುತ್ತದೆ',
        heroPrefix: 'AI-ಚಾಲಿತ', heroHighlight: 'ಬೆಳೆ ರೋಗ', heroSuffix: 'ಪತ್ತೆ',
        heroDescription: 'ಎಲೆ, ಕಾಂಡ ಮತ್ತು ಬೇರಿನ ಚಿತ್ರಗಳಿಂದ ತಕ್ಷಣ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ. AI-ಚಾಲಿತ ಚಿಕಿತ್ಸೆ ಶಿಫಾರಸುಗಳು, ಸಾವಯವ ಪರಿಹಾರಗಳು ಮತ್ತು ಅಪಾಯ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಪಡೆಯಿರಿ.',
        scanYourCrop: 'ಈಗ ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', seeHowItWorks: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ನೋಡಿ',
        accuracy: 'ನಿಖರತೆ', diseases: 'ರೋಗಗಳು', scans: 'ಸ್ಕ್ಯಾನ್‌ಗಳು',
        readyToProtect: 'ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಲು ಸಿದ್ಧರಾಗಿದ್ದೀರಾ?',
        ctaDescription: 'ನಮ್ಮ AI ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ನೊಂದಿಗೆ ಇಂದೇ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಪ್ರಾರಂಭಿಸಿ. ಪ್ರಾರಂಭಿಸಲು ಉಚಿತ.',
        getStartedFree: 'ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ',
    },
    ml: {
        dashboard: 'ഡാഷ്‌ബോർഡ്', uploadScan: 'സ്കാൻ അപ്‌ലോഡ്', liveScan: 'ലൈവ് സ്കാൻ',
        scanResults: 'സ്കാൻ ഫലങ്ങൾ', analytics: 'വിശകലനം', history: 'ചരിത്രം',
        settings: 'ക്രമീകരണങ്ങള്', cropCalendar: 'വിള കലണ്ടര്', batchScan: 'ബാച്ച് സ്കാൻ', mandiPrices: 'ചന്ത വില', treatmentTracker: 'ചികിത്സ ട്രാക്കര്', costCalculator: 'ചെലവ് കാൽക്കുലേറ്റർ', alertMap: 'രോഗ മുന്നറിയിപ്പ്', expertConsult: 'വിദഗ്ധ ഉപദേശം', forum: 'കർഷക ഫോറം', collapse: 'ചുരുക്കുക', logout: 'ലോഗൗട്ട്',
        farmer: 'കർഷകൻ', uploadTitle: 'സ്കാൻ അപ്‌ലോഡ് ചെയ്യുക',
        leafImage: 'ഇല ഫോട്ടോ', stemImage: 'തണ്ട് ഫോട്ടോ', rootImage: 'വേര് ഫോട്ടോ', fruitImage: 'പഴം ഫോട്ടോ',
        startAnalysis: 'AI പരിശോധന ആരംഭിക്കുക', resultTitle: 'സ്കാൻ ഫലങ്ങൾ',
        cropFound: 'വിള തിരിച്ചറിഞ്ഞു', diseaseFound: 'രോഗം കണ്ടെത്തി',
        treatmentTitle: 'ചികിത്സ / മരുന്ന്', fertilizerTitle: 'വളം ശുപാർശ',
        precautionTitle: 'സുരക്ഷാ നിർദേശങ്ങൾ', language: 'ഭാഷ', settingsTitle: 'ക്രമീകരണങ്ങൾ',
        mild: 'നേരിയ', moderateSev: 'മിതമായ', severe: 'കഠിനമായ', healthy: 'ആരോഗ്യകരം',
        heroTitle: 'സ്മാർട്ട് വിള രോഗ കണ്ടെത്തൽ', getStarted: 'ആരംഭിക്കുക',        poweredByAI: 'ഡീപ് ലേണിംഗ് AI ഉപയോഗിച്ച് പ്രവര്‍ത്തിക്കുന്നു',
        heroPrefix: 'AI-പ്രവര്‍ത്തിത', heroHighlight: 'വിള രോഗ', heroSuffix: 'കണ്ടെത്തല്‍',
        heroDescription: 'ഇല, തണ്ട്, വേര് ചിത്രങ്ങളില്‍ നിന്ന് തല്‍ക്ഷണം രോഗങ്ങള്‍ കണ്ടെത്തുക. AI ചികിത്സ ശുപാര്‍ശകള്‍, ജൈവ പരിഹാരങ്ങള്‍, അപകട പ്രവചനങ്ങള്‍ നേടുക.',
        scanYourCrop: 'ഇപ്പോള്‍ നിങ്ങളുടെ വിള സ്കാന്‍ ചെയ്യുക', seeHowItWorks: 'ഇത് എങ്ങനെ പ്രവര്‍ത്തിക്കുന്നു കാണുക',
        accuracy: 'കൃത്യത', diseases: 'രോഗങ്ങള്‍', scans: 'സ്കാനുകള്‍',
        readyToProtect: 'നിങ്ങളുടെ വിളകളെ സംരക്ഷിക്കാന്‍ തയ്യാറാണോ?',
        ctaDescription: 'ഞങ്ങളുടെ AI പ്ലാറ്റ്‌ഫോം വഴി ഇന്ന് തന്നെ രോഗങ്ങള്‍ കണ്ടെത്തല്‍ ആരംഭിക്കുക. ആരംഭിക്കാന്‍ സൗജന്യം.',
        getStartedFree: 'സൗജന്യമായി ആരംഭിക്കുക',    },
    mr: {
        dashboard: 'डॅशबोर्ड', uploadScan: 'स्कॅन अपलोड', liveScan: 'लाइव्ह स्कॅन',
        scanResults: 'स्कॅन निकाल', analytics: 'विश्लेषण', history: 'इतिहास',
        settings: 'सेटिंग्ज', encyclopedia: 'रोग विश्वकोश', cropCalendar: 'पीक कॅलेंडर', batchScan: 'बॅच स्कॅन', mandiPrices: 'बाजारभाव', treatmentTracker: 'उपचार ट्रॅकर', costCalculator: 'खर्च कॅल्क्युलेटर', alertMap: 'रोग सूचना', expertConsult: 'तज्ञ सल्ला', forum: 'शेतकरी मंच', collapse: 'लहान करा', logout: 'लॉगआउट',
        farmer: 'शेतकरी', uploadTitle: 'स्कॅन अपलोड करा',
        leafImage: 'पानाचा फोटो', stemImage: 'खोडाचा फोटो', rootImage: 'मुळाचा फोटो', fruitImage: 'फळाचा फोटो',
        startAnalysis: 'AI तपासणी सुरू करा', resultTitle: 'स्कॅन निकाल',
        cropFound: 'पीक ओळखले', diseaseFound: 'रोग सापडला',
        treatmentTitle: 'उपचार / औषध', fertilizerTitle: 'खताची शिफारस',
        precautionTitle: 'सुरक्षा टिपा', language: 'भाषा', settingsTitle: 'सेटिंग्ज',
        mild: 'सौम्य', moderateSev: 'मध्यम', severe: 'गंभीर', healthy: 'निरोगी',
        heroTitle: 'स्मार्ट पीक रोग ओळख', getStarted: 'सुरू करा',
        poweredByAI: 'डीप लर्निंग AI द्वारे संचालित',
        heroPrefix: 'AI-संचालित', heroHighlight: 'पीक रोग', heroSuffix: 'ओळख',
        heroDescription: 'पान, खोड आणि मुळांच्या प्रतिमांमधून तात्काळ रोग ओळखा. AI-संचालित उपचार शिफारसी, जैविक उपाय आणि जोखीम अंदाज मिळवा.',
        scanYourCrop: 'आता तुमचे पीक स्कॅन करा', seeHowItWorks: 'कसे काम करते ते पहा',
        accuracy: 'अचूकता', diseases: 'रोग', scans: 'स्कॅन',
        readyToProtect: 'तुमच्या पिकांचे रक्षण करायला तयार?',
        ctaDescription: 'आमच्या AI प्लॅटफॉर्मसह आजच रोग ओळखणे सुरू करा. सुरू करणे मोफत.',
        getStartedFree: 'मोफत सुरू करा',
    },
    bn: {
        dashboard: 'ড্যাশবোর্ড', uploadScan: 'স্ক্যান আপলোড', liveScan: 'লাইভ স্ক্যান',
        scanResults: 'স্ক্যান ফলাফল', analytics: 'বিশ্লেষণ', history: 'ইতিহাস',
        settings: 'সেটিংস', encyclopedia: 'রোগ বিশ্বকোষ', cropCalendar: 'ফসল ক্যালেন্ডার', batchScan: 'ব্যাচ স্ক্যান', mandiPrices: 'বাজার দর', treatmentTracker: 'চিকিৎসা ট্র্যাকার', costCalculator: 'খরচ ক্যালকুলেটর', alertMap: 'রোগ সতর্কতা', expertConsult: 'বিশেষজ্ঞ পরামর্শ', forum: 'কৃষক ফোরাম', farmer: 'কৃষক', uploadTitle: 'স্ক্যান আপলোড করুন',
        leafImage: 'পাতার ছবি', stemImage: 'কাণ্ডের ছবি', rootImage: 'মূলের ছবি', fruitImage: 'ফলের ছবি',
        startAnalysis: 'AI পরীক্ষা শুরু করুন', resultTitle: 'স্ক্যান ফলাফল',
        cropFound: 'ফসল চিহ্নিত', diseaseFound: 'রোগ পাওয়া গেছে',
        treatmentTitle: 'চিকিৎসা / ওষুধ', fertilizerTitle: 'সার সুপারিশ',
        language: 'ভাষা', settingsTitle: 'সেটিংস',
        mild: 'হালকা', moderateSev: 'মাঝারি', severe: 'গুরুতর', healthy: 'সুস্থ',
        heroTitle: 'স্মার্ট ফসল রোগ শনাক্তকরণ', getStarted: 'শুরু করুন',
        poweredByAI: 'ডিপ লার্নিং AI দ্বারা চালিত',
        heroPrefix: 'AI-চালিত', heroHighlight: 'ফসল রোগ', heroSuffix: 'শনাক্তকরণ',
        heroDescription: 'পাতা, কাণ্ড এবং মূলের ছবি থেকে তাৎক্ষণিকভাবে রোগ শনাক্ত করুন। AI চিকিৎসা সুপারিশ, জৈব সমাধান এবং ঝুঁকি পূর্বাভাস পান।',
        scanYourCrop: 'এখনই আপনার ফসল স্ক্যান করুন', seeHowItWorks: 'কিভাবে কাজ করে দেখুন',
        accuracy: 'নির্ভুলতা', diseases: 'রোগ', scans: 'স্ক্যান',
        readyToProtect: 'আপনার ফসল রক্ষা করতে প্রস্তুত?',
        ctaDescription: 'আমাদের AI প্ল্যাটফর্ম দিয়ে আজই রোগ শনাক্তকরণ শুরু করুন। শুরু করা বিনামূল্যে।',
        getStartedFree: 'বিনামূল্যে শুরু করুন',
    },
    gu: {
        dashboard: 'ડેશબોર્ડ', uploadScan: 'સ્કેન અપલોડ', liveScan: 'લાઇવ સ્કેન',
        scanResults: 'સ્કેન પરિણામો', analytics: 'વિશ્લેષણ', history: 'ઇતિહાસ',
        settings: 'સેટિંગ્સ', encyclopedia: 'રોગ વિશ્વકોશ', cropCalendar: 'પાક કેલેન્ડર', batchScan: 'બેચ સ્કેન', mandiPrices: 'બજાર ભાવ', treatmentTracker: 'સારવાર ટ્રેકર', costCalculator: 'ખર્ચ કેલ્ક્યુલેટર', alertMap: 'રોગ ચેતવણી', expertConsult: 'નિષ્ણાત સલાહ', forum: 'ખેડૂત મંચ', farmer: 'ખેડૂત', uploadTitle: 'સ્કેન અપલોડ કરો',
        leafImage: 'પાંદડાનો ફોટો', stemImage: 'દાંડીનો ફોટો', rootImage: 'મૂળનો ફોટો', fruitImage: 'ફળનો ફોટો',
        startAnalysis: 'AI તપાસ શરૂ કરો', resultTitle: 'સ્કેન પરિણામો',
        cropFound: 'પાક ઓળખાયો', diseaseFound: 'રોગ મળ્યો',
        treatmentTitle: 'સારવાર / દવા', fertilizerTitle: 'ખાતર ભલામણ',
        language: 'ભાષા', settingsTitle: 'સેટિંગ્સ',
        mild: 'હળવો', moderateSev: 'મધ્યમ', severe: 'ગંભીર', healthy: 'સ્વસ્થ',
        heroTitle: 'સ્માર્ટ પાક રોગ ઓળખ', getStarted: 'શરૂ કરો',
        poweredByAI: 'ડીપ લર્નિંગ AI દ્વારા સંચાલિત',
        heroPrefix: 'AI-સંચાલિત', heroHighlight: 'પાક રોગ', heroSuffix: 'ઓળખ',
        heroDescription: 'પાંદડા, દાંડી અને મૂળના ચિત્રોમાંથી તાત્કાલિક રોગ શોધો. AI સારવાર ભલામણો, જૈવિક ઉકેલો અને જોખમ આગાહી મેળવો.',
        scanYourCrop: 'હવે તમારા પાકને સ્કેન કરો', seeHowItWorks: 'કેવી રીતે કામ કરે છે જુઓ',
        accuracy: 'ચોકસાઈ', diseases: 'રોગો', scans: 'સ્કેન',
        readyToProtect: 'તમારા પાકનું રક્ષણ કરવા તૈયાર?',
        ctaDescription: 'અમારા AI પ્લેટફોર્મ સાથે આજે જ રોગ શોધવાનું શરૂ કરો. શરૂ કરવું મફત છે.',
        getStartedFree: 'મફતમાં શરૂ કરો',
    },
    pa: {
        dashboard: 'ਡੈਸ਼ਬੋਰਡ', uploadScan: 'ਸਕੈਨ ਅੱਪਲੋਡ', liveScan: 'ਲਾਈਵ ਸਕੈਨ',
        scanResults: 'ਸਕੈਨ ਨਤੀਜੇ', analytics: 'ਵਿਸ਼ਲੇਸ਼ਣ', history: 'ਇਤਿਹਾਸ',
        settings: 'ਸੈਟਿੰਗਜ਼', encyclopedia: 'ਰੋਗ ਵਿਸ਼ਵਕੋਸ਼', cropCalendar: 'ਫ਼ਸਲ ਕੈਲੰਡਰ', batchScan: 'ਬੈਚ ਸਕੈਨ', mandiPrices: 'ਮੰਡੀ ਭਾਅ', treatmentTracker: 'ਇਲਾਜ ਟ੍ਰੈਕਰ', costCalculator: 'ਖਰਚ ਕੈਲਕੁਲੇਟਰ', alertMap: 'ਰੋਗ ਚਿਤਾਵਨੀ', expertConsult: 'ਮਾਹਿਰ ਸਲਾਹ', forum: 'ਕਿਸਾਨ ਫੋਰਮ', farmer: 'ਕਿਸਾਨ', uploadTitle: 'ਸਕੈਨ ਅੱਪਲੋਡ ਕਰੋ',
        leafImage: 'ਪੱਤੇ ਦੀ ਫੋਟੋ', stemImage: 'ਤਣੇ ਦੀ ਫੋਟੋ', rootImage: 'ਜੜ੍ਹ ਦੀ ਫੋਟੋ', fruitImage: 'ਫਲ ਦੀ ਫੋਟੋ',
        startAnalysis: 'AI ਜਾਂਚ ਸ਼ੁਰੂ ਕਰੋ', resultTitle: 'ਸਕੈਨ ਨਤੀਜੇ',
        cropFound: 'ਫਸਲ ਪਛਾਣੀ', diseaseFound: 'ਬਿਮਾਰੀ ਮਿਲੀ',
        treatmentTitle: 'ਇਲਾਜ / ਦਵਾਈ', fertilizerTitle: 'ਖਾਦ ਸਿਫਾਰਿਸ਼',
        language: 'ਭਾਸ਼ਾ', settingsTitle: 'ਸੈਟਿੰਗਜ਼',
        mild: 'ਹਲਕਾ', moderateSev: 'ਮੱਧਮ', severe: 'ਗੰਭੀਰ', healthy: 'ਸਿਹਤਮੰਦ',
        heroTitle: 'ਸਮਾਰਟ ਫਸਲ ਰੋਗ ਪਛਾਣ', getStarted: 'ਸ਼ੁਰੂ ਕਰੋ',
        poweredByAI: 'ਡੀਪ ਲਰਨਿੰਗ AI ਦੁਆਰਾ ਸੰਚਾਲਿਤ',
        heroPrefix: 'AI-ਸੰਚਾਲਿਤ', heroHighlight: 'ਫਸਲ ਰੋਗ', heroSuffix: 'ਪਛਾਣ',
        heroDescription: 'ਪੱਤੇ, ਤਣੇ ਅਤੇ ਜੜ੍ਹ ਦੀਆਂ ਤਸਵੀਰਾਂ ਤੋਂ ਤੁਰੰਤ ਬਿਮਾਰੀ ਦਾ ਪਤਾ ਲਗਾਓ। AI ਇਲਾਜ ਸਿਫਾਰਸ਼ਾਂ, ਜੈਵਿਕ ਹੱਲ ਅਤੇ ਖ਼ਤਰੇ ਦੇ ਅੰਦਾਜ਼ੇ ਪ੍ਰਾਪਤ ਕਰੋ।',
        scanYourCrop: 'ਹੁਣੇ ਆਪਣੀ ਫਸਲ ਸਕੈਨ ਕਰੋ', seeHowItWorks: 'ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ ਦੇਖੋ',
        accuracy: 'ਸਹੀਤਾ', diseases: 'ਬਿਮਾਰੀਆਂ', scans: 'ਸਕੈਨ',
        readyToProtect: 'ਆਪਣੀ ਫਸਲ ਦੀ ਰੱਖਿਆ ਕਰਨ ਲਈ ਤਿਆਰ?',
        ctaDescription: 'ਸਾਡੇ AI ਪਲੇਟਫਾਰਮ ਨਾਲ ਅੱਜ ਹੀ ਬਿਮਾਰੀ ਦਾ ਪਤਾ ਲਗਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ। ਸ਼ੁਰੂ ਕਰਨਾ ਮੁਫ਼ਤ ਹੈ।',
        getStartedFree: 'ਮੁਫ਼ਤ ਸ਼ੁਰੂ ਕਰੋ',
    },
    or: {
        dashboard: 'ଡ୍ୟାସବୋର୍ଡ', uploadScan: 'ସ୍କାନ ଅପଲୋଡ', liveScan: 'ଲାଇଭ ସ୍କାନ',
        scanResults: 'ସ୍କାନ ଫଳାଫଳ', analytics: 'ବିଶ୍ଳେଷଣ', history: 'ଇତିହାସ',
        settings: 'ସେଟିଂସ', encyclopedia: 'ରୋଗ ବିଶ୍ୱକୋଷ', cropCalendar: 'ଫସଲ କ୍ୟାଲେଣ୍ଡର', batchScan: 'ବ୍ୟାଚ୍ ସ୍କାନ', mandiPrices: 'ମଣ୍ଡି ଭାଅ', treatmentTracker: 'ଚିକିତ୍ସା ଟ୍ରାକର', costCalculator: 'ଖର୍ଚ୍ଚ କ୍ୟାଲକୁଲେଟର', alertMap: 'ରୋଗ ସତର୍କତା', expertConsult: 'ବିଶେଷଜ୍ଞ ପରାମର୍ଶ', forum: 'ଚାଷୀ ମଞ୍ଚ', farmer: 'ଚାଷୀ', uploadTitle: 'ସ୍କାନ ଅପଲୋଡ କରନ୍ତୁ',
        leafImage: 'ପତ୍ର ଫଟୋ', stemImage: 'ଡାଳ ଫଟୋ', rootImage: 'ମୂଳ ଫଟୋ', fruitImage: 'ଫଳ ଫଟୋ',
        startAnalysis: 'AI ପରୀକ୍ଷା ଆରମ୍ଭ କରନ୍ତୁ', resultTitle: 'ସ୍କାନ ଫଳାଫଳ',
        cropFound: 'ଫସଲ ଚିହ୍ନଟ', diseaseFound: 'ରୋଗ ମିଳିଲା',
        treatmentTitle: 'ଚିକିତ୍ସା / ଔଷଧ', fertilizerTitle: 'ସାର ସୁପାରିସ',
        language: 'ଭାଷା', settingsTitle: 'ସେଟିଂସ',
        mild: 'ସାମାନ୍ୟ', moderateSev: 'ମଧ୍ୟମ', severe: 'ଗୁରୁତର', healthy: 'ସୁସ୍ଥ',
        heroTitle: 'ସ୍ମାର୍ଟ ଫସଲ ରୋଗ ଚିହ୍ନଟ', getStarted: 'ଆରମ୍ଭ କରନ୍ତୁ',
        poweredByAI: 'ଡିପ୍ ଲର୍ଣ୍ଣିଂ AI ଦ୍ୱାରା ସଞ୍ଚାଳିତ',
        heroPrefix: 'AI-ସଞ୍ଚାଳିତ', heroHighlight: 'ଫସଲ ରୋଗ', heroSuffix: 'ଚିହ୍ନଟ',
        heroDescription: 'ପତ୍ର, ଡାଳ ଏବଂ ମୂଳ ଚିତ୍ରରୁ ତୁରନ୍ତ ରୋଗ ଚିହ୍ନଟ କରନ୍ତୁ। AI ଚିକିତ୍ସା ସୁପାରିସ, ଜୈବିକ ସମାଧାନ ଏବଂ ବିପଦ ପୂର୍ବାନୁମାନ ପାଆନ୍ତୁ।',
        scanYourCrop: 'ବର୍ତ୍ତମାନ ଆପଣଙ୍କ ଫସଲ ସ୍କାନ କରନ୍ତୁ', seeHowItWorks: 'ଏହା କିପରି କାମ କରେ ଦେଖନ୍ତୁ',
        accuracy: 'ସଠିକତା', diseases: 'ରୋଗ', scans: 'ସ୍କାନ',
        readyToProtect: 'ଆପଣଙ୍କ ଫସଲ ସୁରକ୍ଷିତ କରିବାକୁ ପ୍ରସ୍ତୁତ?',
        ctaDescription: 'ଆମର AI ପ୍ଲାଟଫର୍ମ ସହ ଆଜି ହିଁ ରୋଗ ଚିହ୍ନଟ ଆରମ୍ଭ କରନ୍ତୁ। ଆରମ୍ଭ କରିବା ମାଗଣା।',
        getStartedFree: 'ମାଗଣାରେ ଆରମ୍ଭ କରନ୍ତୁ',
    },
};

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => {
        // If user previously chose a language, use that
        const saved = localStorage.getItem('agrivision-lang');
        if (saved) return saved;

        // First visit: try browser language detection (synchronous)
        const browserLang = detectFromBrowser();
        if (browserLang) {
            localStorage.setItem('agrivision-lang', browserLang);
            return browserLang;
        }

        return 'en'; // default until geolocation resolves
    });

    // On first visit, also try geolocation-based detection (async)
    useEffect(() => {
        const alreadyDetected = localStorage.getItem('agrivision-lang-detected');
        if (alreadyDetected) return; // only run once

        detectFromLocation().then((geoLang) => {
            if (geoLang) {
                // Only auto-set if user hasn't manually changed yet
                const current = localStorage.getItem('agrivision-lang');
                if (!current || current === 'en') {
                    setLang(geoLang);
                    localStorage.setItem('agrivision-lang', geoLang);
                }
            }
            localStorage.setItem('agrivision-lang-detected', 'true');
        });
    }, []);

    useEffect(() => {
        localStorage.setItem('agrivision-lang', lang);
    }, [lang]);

    // Translation function — falls back to English if key not found
    const t = (key) => {
        return translations[lang]?.[key] || translations.en[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t, LANGUAGES }}>
            {children}
        </LanguageContext.Provider>
    );
}
