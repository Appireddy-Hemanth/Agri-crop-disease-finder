/**
 * Crop Calendar / Seasonal Planner Service
 * Real sowing, fertilizing, harvesting schedules for Indian crops by region.
 * Persists user's selected crops and task completions in localStorage.
 */

const STORAGE_KEY = 'agrivision-crop-calendar';
const TASKS_KEY = 'agrivision-calendar-tasks';

// Indian climate zones mapped to states
const ZONE_MAP = {
    'tropical': ['kerala', 'tamil nadu', 'karnataka', 'goa', 'andhra pradesh', 'telangana', 'maharashtra', 'west bengal', 'odisha'],
    'subtropical': ['uttar pradesh', 'bihar', 'madhya pradesh', 'rajasthan', 'gujarat', 'chhattisgarh', 'jharkhand', 'haryana', 'punjab'],
    'temperate': ['himachal pradesh', 'uttarakhand', 'jammu and kashmir', 'ladakh'],
};

function getZone(state) {
    const s = (state || '').toLowerCase();
    for (const [zone, states] of Object.entries(ZONE_MAP)) {
        if (states.some(st => s.includes(st) || st.includes(s))) return zone;
    }
    return 'subtropical'; // default
}

// Comprehensive crop calendar data — months are 1-indexed
const CROP_DATA = {
    'Rice': {
        icon: '🌾', category: 'cereal',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8, 9], harvest: [10, 11] },
            subtropical: { sow: [6, 7], fertilize: [7, 8, 9], harvest: [10, 11] },
            temperate: { sow: [5, 6], fertilize: [7, 8], harvest: [9, 10] },
        },
        tasks: [
            { month: 5, task: 'Prepare seedbed and nursery', type: 'prep' },
            { month: 6, task: 'Transplant seedlings to main field', type: 'sow' },
            { month: 7, task: 'Apply first dose of nitrogen fertilizer (Urea)', type: 'fertilize' },
            { month: 8, task: 'Apply second dose fertilizer + weed control', type: 'fertilize' },
            { month: 9, task: 'Monitor for blast and blight diseases', type: 'monitor' },
            { month: 10, task: 'Drain water 15 days before harvest', type: 'prep' },
            { month: 11, task: 'Harvest when 80% grains turn golden', type: 'harvest' },
        ],
    },
    'Wheat': {
        icon: '🌿', category: 'cereal',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12, 1], harvest: [3, 4] },
            subtropical: { sow: [10, 11], fertilize: [11, 12, 1], harvest: [3, 4] },
            temperate: { sow: [10, 11], fertilize: [11, 12], harvest: [4, 5] },
        },
        tasks: [
            { month: 10, task: 'Land preparation and seed treatment', type: 'prep' },
            { month: 11, task: 'Sowing with proper spacing (20cm rows)', type: 'sow' },
            { month: 11, task: 'Apply basal dose (DAP + MOP)', type: 'fertilize' },
            { month: 12, task: 'First irrigation at crown root initiation (21 days)', type: 'water' },
            { month: 1, task: 'Top dress with Urea + second irrigation', type: 'fertilize' },
            { month: 2, task: 'Monitor for rust and powdery mildew', type: 'monitor' },
            { month: 3, task: 'Final irrigation at grain filling stage', type: 'water' },
            { month: 4, task: 'Harvest when grain moisture is 20%', type: 'harvest' },
        ],
    },
    'Tomato': {
        icon: '🍅', category: 'vegetable',
        seasons: {
            tropical: { sow: [6, 7, 9, 10], fertilize: [7, 8, 10, 11], harvest: [9, 10, 12, 1] },
            subtropical: { sow: [7, 8, 1, 2], fertilize: [8, 9, 2, 3], harvest: [10, 11, 4, 5] },
            temperate: { sow: [3, 4], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 1, task: 'Prepare nursery beds, sow seeds', type: 'sow' },
            { month: 2, task: 'Transplant 4-week seedlings to field', type: 'sow' },
            { month: 3, task: 'Apply NPK fertilizer (19:19:19)', type: 'fertilize' },
            { month: 4, task: 'Stake plants + mulching for moisture', type: 'prep' },
            { month: 4, task: 'Spray for early blight prevention', type: 'monitor' },
            { month: 5, task: 'Harvest red/pink fruits every 3-4 days', type: 'harvest' },
            { month: 7, task: 'Kharif nursery sowing for monsoon crop', type: 'sow' },
            { month: 9, task: 'Monitor late blight in humid conditions', type: 'monitor' },
        ],
    },
    'Potato': {
        icon: '🥔', category: 'vegetable',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            temperate: { sow: [2, 3], fertilize: [4, 5], harvest: [7, 8] },
        },
        tasks: [
            { month: 10, task: 'Plant seed tubers with 60cm row spacing', type: 'sow' },
            { month: 10, task: 'Apply FYM + basal fertilizer dose', type: 'fertilize' },
            { month: 11, task: 'First earthing up at 30 days', type: 'prep' },
            { month: 11, task: 'Top dress nitrogen + second earthing', type: 'fertilize' },
            { month: 12, task: 'Monitor for late blight (spray Mancozeb)', type: 'monitor' },
            { month: 1, task: 'Cut haulms 10 days before harvest', type: 'prep' },
            { month: 2, task: 'Harvest and cure tubers in shade', type: 'harvest' },
        ],
    },
    'Cotton': {
        icon: '🏵️', category: 'fiber',
        seasons: {
            tropical: { sow: [5, 6], fertilize: [6, 7, 8], harvest: [10, 11, 12] },
            subtropical: { sow: [4, 5], fertilize: [5, 6, 7], harvest: [9, 10, 11] },
            temperate: { sow: [4, 5], fertilize: [6, 7], harvest: [9, 10] },
        },
        tasks: [
            { month: 4, task: 'Deep ploughing and field preparation', type: 'prep' },
            { month: 5, task: 'Sow treated Bt cotton seeds', type: 'sow' },
            { month: 6, task: 'Apply first NPK dose at square formation', type: 'fertilize' },
            { month: 7, task: 'Top dress nitrogen at flowering', type: 'fertilize' },
            { month: 8, task: 'Monitor for bollworm and whitefly', type: 'monitor' },
            { month: 9, task: 'Apply potash spray for boll development', type: 'fertilize' },
            { month: 10, task: 'First picking of open bolls', type: 'harvest' },
            { month: 11, task: 'Second and third pickings', type: 'harvest' },
        ],
    },
    'Sugarcane': {
        icon: '🎋', category: 'cash_crop',
        seasons: {
            tropical: { sow: [1, 2, 10], fertilize: [3, 4, 5, 6], harvest: [11, 12, 1, 2] },
            subtropical: { sow: [2, 3], fertilize: [4, 5, 6], harvest: [11, 12, 1] },
            temperate: { sow: [2, 3], fertilize: [4, 5], harvest: [11, 12] },
        },
        tasks: [
            { month: 2, task: 'Plant setts in furrows (90cm apart)', type: 'sow' },
            { month: 3, task: 'Gap filling and light irrigation', type: 'prep' },
            { month: 4, task: 'Apply nitrogen dose + earthing up', type: 'fertilize' },
            { month: 5, task: 'Second earthing up + nitrogen top dress', type: 'fertilize' },
            { month: 6, task: 'Trash mulching for moisture conservation', type: 'prep' },
            { month: 8, task: 'Monitor for red rot and smut', type: 'monitor' },
            { month: 11, task: 'Test brix level — harvest at 18%+', type: 'harvest' },
        ],
    },
    'Corn/Maize': {
        icon: '🌽', category: 'cereal',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [8, 9] },
        },
        tasks: [
            { month: 6, task: 'Sow seeds at 60×20cm spacing', type: 'sow' },
            { month: 6, task: 'Apply basal NPK (120:60:40 kg/ha)', type: 'fertilize' },
            { month: 7, task: 'Thinning + first weeding', type: 'prep' },
            { month: 7, task: 'Top dress nitrogen at knee-high stage', type: 'fertilize' },
            { month: 8, task: 'Second top dress at tasseling', type: 'fertilize' },
            { month: 8, task: 'Monitor for stem borer and leaf blight', type: 'monitor' },
            { month: 9, task: 'Harvest when husks dry and kernels dent', type: 'harvest' },
        ],
    },
    'Grape': {
        icon: '🍇', category: 'fruit',
        seasons: {
            tropical: { sow: [2, 3], fertilize: [3, 4, 10, 11], harvest: [1, 2, 3] },
            subtropical: { sow: [1, 2], fertilize: [3, 4, 9, 10], harvest: [5, 6] },
            temperate: { sow: [3, 4], fertilize: [4, 5, 9], harvest: [8, 9] },
        },
        tasks: [
            { month: 10, task: 'October pruning (foundation pruning)', type: 'prep' },
            { month: 11, task: 'Apply 19:19:19 and micronutrients', type: 'fertilize' },
            { month: 12, task: 'Spray for downy mildew prevention', type: 'monitor' },
            { month: 1, task: 'Thinning of bunches for quality', type: 'prep' },
            { month: 2, task: 'Harvest table grapes at full color', type: 'harvest' },
            { month: 4, task: 'Apply organic manure after harvest', type: 'fertilize' },
        ],
    },
    'Mango': {
        icon: '🥭', category: 'fruit',
        seasons: {
            tropical: { sow: [7, 8], fertilize: [6, 7, 9, 10], harvest: [4, 5, 6] },
            subtropical: { sow: [7, 8], fertilize: [6, 9], harvest: [5, 6, 7] },
            temperate: { sow: [3, 4], fertilize: [3, 8], harvest: [6, 7] },
        },
        tasks: [
            { month: 6, task: 'Apply FYM + NPK after fruit harvest', type: 'fertilize' },
            { month: 7, task: 'Planting new grafts during monsoon', type: 'sow' },
            { month: 9, task: 'Spray for anthracnose prevention', type: 'monitor' },
            { month: 10, task: 'Apply potash to induce flowering', type: 'fertilize' },
            { month: 12, task: 'Spray borax during flowering', type: 'monitor' },
            { month: 2, task: 'Fruit development — irrigate regularly', type: 'water' },
            { month: 5, task: 'Harvest at mature green to half-ripe', type: 'harvest' },
        ],
    },
    'Banana': {
        icon: '🍌', category: 'fruit',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 5, 8, 9], harvest: [11, 12, 1, 2] },
            subtropical: { sow: [2, 3], fertilize: [3, 4, 5, 6], harvest: [12, 1, 2] },
            temperate: { sow: [3, 4], fertilize: [5, 6, 7], harvest: [1, 2] },
        },
        tasks: [
            { month: 2, task: 'Plant tissue culture plantlets (1.8×1.8m)', type: 'sow' },
            { month: 3, task: 'Apply first split of NPK', type: 'fertilize' },
            { month: 4, task: 'Second fertilizer dose + de-suckering', type: 'fertilize' },
            { month: 5, task: 'Propping for bunch support', type: 'prep' },
            { month: 6, task: 'Monitor for Panama wilt and Sigatoka', type: 'monitor' },
            { month: 9, task: 'Bunch cover for uniform ripening', type: 'prep' },
            { month: 12, task: 'Harvest at 75% maturity', type: 'harvest' },
        ],
    },
    'Chilli/Pepper': {
        icon: '🌶️', category: 'spice',
        seasons: {
            tropical: { sow: [5, 6, 9, 10], fertilize: [6, 7, 10, 11], harvest: [9, 10, 1, 2] },
            subtropical: { sow: [6, 7, 1], fertilize: [7, 8, 2, 3], harvest: [10, 11, 5] },
            temperate: { sow: [3, 4], fertilize: [5, 6], harvest: [7, 8, 9] },
        },
        tasks: [
            { month: 5, task: 'Raise nursery — sow seeds in beds', type: 'sow' },
            { month: 6, task: 'Transplant 6-week seedlings to field', type: 'sow' },
            { month: 7, task: 'Apply NPK + micronutrients', type: 'fertilize' },
            { month: 8, task: 'Spray for anthracnose and leaf curl', type: 'monitor' },
            { month: 9, task: 'Start harvesting green chillies', type: 'harvest' },
            { month: 10, task: 'Continue picking at 5-day intervals', type: 'harvest' },
        ],
    },
    'Apple': {
        icon: '🍎', category: 'fruit',
        seasons: {
            temperate: { sow: [1, 2], fertilize: [2, 3, 7], harvest: [8, 9, 10] },
            subtropical: { sow: [1, 2], fertilize: [2, 3, 7], harvest: [7, 8, 9] },
            tropical: { sow: [1, 2], fertilize: [2, 3], harvest: [6, 7] },
        },
        tasks: [
            { month: 1, task: 'Dormant pruning of old/dead wood', type: 'prep' },
            { month: 2, task: 'Apply farmyard manure + basal fertilizer', type: 'fertilize' },
            { month: 3, task: 'Spray for scab prevention at pink bud', type: 'monitor' },
            { month: 4, task: 'Thinning of excess fruitlets', type: 'prep' },
            { month: 5, task: 'Calcium spray for fruit quality', type: 'fertilize' },
            { month: 7, task: 'Pre-harvest spray for fruit drop control', type: 'monitor' },
            { month: 9, task: 'Harvest at proper maturity index', type: 'harvest' },
        ],
    },
    // ——— Additional Vegetables ———
    'Onion': {
        icon: '🧅', category: 'vegetable',
        seasons: {
            tropical: { sow: [6, 7, 10, 11], fertilize: [7, 8, 11, 12], harvest: [10, 11, 2, 3] },
            subtropical: { sow: [10, 11], fertilize: [11, 12, 1], harvest: [3, 4] },
            temperate: { sow: [9, 10], fertilize: [10, 11], harvest: [4, 5] },
        },
        tasks: [
            { month: 10, task: 'Prepare nursery beds and sow seeds', type: 'sow' },
            { month: 11, task: 'Transplant 6-week seedlings at 15cm spacing', type: 'sow' },
            { month: 12, task: 'Apply NPK fertilizer first dose', type: 'fertilize' },
            { month: 1, task: 'Top dress with potash + irrigation', type: 'fertilize' },
            { month: 2, task: 'Monitor for purple blotch and thrips', type: 'monitor' },
            { month: 3, task: 'Stop irrigation 10 days before harvest', type: 'prep' },
            { month: 4, task: 'Harvest when tops fall over and dry', type: 'harvest' },
        ],
    },
    'Garlic': {
        icon: '🧄', category: 'vegetable',
        seasons: {
            tropical: { sow: [9, 10], fertilize: [10, 11], harvest: [1, 2] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            temperate: { sow: [10, 11], fertilize: [11, 12], harvest: [4, 5] },
        },
        tasks: [
            { month: 10, task: 'Plant cloves at 10×15cm spacing', type: 'sow' },
            { month: 11, task: 'Apply NPK basal dose', type: 'fertilize' },
            { month: 12, task: 'Top dress nitrogen + weeding', type: 'fertilize' },
            { month: 1, task: 'Monitor for white rot and purple blotch', type: 'monitor' },
            { month: 2, task: 'Stop irrigation before harvest', type: 'prep' },
            { month: 3, task: 'Harvest when leaves turn yellow', type: 'harvest' },
        ],
    },
    'Cauliflower': {
        icon: '🥦', category: 'vegetable',
        seasons: {
            tropical: { sow: [8, 9], fertilize: [9, 10], harvest: [11, 12] },
            subtropical: { sow: [9, 10], fertilize: [10, 11], harvest: [12, 1] },
            temperate: { sow: [6, 7], fertilize: [7, 8], harvest: [10, 11] },
        },
        tasks: [
            { month: 9, task: 'Sow seeds in nursery beds', type: 'sow' },
            { month: 10, task: 'Transplant at 45×45cm spacing', type: 'sow' },
            { month: 10, task: 'Apply NPK + micronutrients', type: 'fertilize' },
            { month: 11, task: 'Blanch curds by tying leaves', type: 'prep' },
            { month: 11, task: 'Monitor for black rot, diamondback moth', type: 'monitor' },
            { month: 12, task: 'Harvest compact white curds', type: 'harvest' },
        ],
    },
    'Cabbage': {
        icon: '🥬', category: 'vegetable',
        seasons: {
            tropical: { sow: [8, 9], fertilize: [9, 10], harvest: [11, 12] },
            subtropical: { sow: [9, 10], fertilize: [10, 11], harvest: [12, 1] },
            temperate: { sow: [3, 4, 8], fertilize: [4, 5, 9], harvest: [6, 7, 11] },
        },
        tasks: [
            { month: 9, task: 'Sow seeds in nursery', type: 'sow' },
            { month: 10, task: 'Transplant to field at 45×60cm', type: 'sow' },
            { month: 10, task: 'Apply nitrogen-rich fertilizer', type: 'fertilize' },
            { month: 11, task: 'Monitor for diamondback moth and aphids', type: 'monitor' },
            { month: 12, task: 'Harvest firm, compact heads', type: 'harvest' },
        ],
    },
    'Brinjal/Eggplant': {
        icon: '🍆', category: 'vegetable',
        seasons: {
            tropical: { sow: [5, 6, 10, 11], fertilize: [6, 7, 11, 12], harvest: [8, 9, 1, 2] },
            subtropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [5, 6, 9, 10] },
            temperate: { sow: [3, 4], fertilize: [5, 6], harvest: [7, 8, 9] },
        },
        tasks: [
            { month: 2, task: 'Raise nursery for spring crop', type: 'sow' },
            { month: 3, task: 'Transplant 5-week seedlings', type: 'sow' },
            { month: 4, task: 'Apply NPK + organic manure', type: 'fertilize' },
            { month: 5, task: 'Monitor for shoot and fruit borer', type: 'monitor' },
            { month: 6, task: 'Harvest fruits at glossy stage', type: 'harvest' },
        ],
    },
    'Okra/Ladyfinger': {
        icon: '🟢', category: 'vegetable',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [4, 5, 8, 9] },
            subtropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [4, 5, 8, 9] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [6, 7, 8] },
        },
        tasks: [
            { month: 2, task: 'Soak seeds overnight and sow directly', type: 'sow' },
            { month: 3, task: 'Apply nitrogen fertilizer at 30 days', type: 'fertilize' },
            { month: 4, task: 'Start harvesting tender pods every 2-3 days', type: 'harvest' },
            { month: 4, task: 'Monitor for yellow vein mosaic virus', type: 'monitor' },
        ],
    },
    'Bitter Gourd': {
        icon: '🥒', category: 'vegetable',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [4, 5, 8, 9] },
            subtropical: { sow: [2, 3], fertilize: [3, 4], harvest: [5, 6] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 2, task: 'Sow seeds on raised beds', type: 'sow' },
            { month: 3, task: 'Apply FYM + NPK', type: 'fertilize' },
            { month: 3, task: 'Provide trellis for vining', type: 'prep' },
            { month: 4, task: 'Monitor for fruit fly', type: 'monitor' },
            { month: 5, task: 'Harvest immature green fruits', type: 'harvest' },
        ],
    },
    'Bottle Gourd': {
        icon: '🫒', category: 'vegetable',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [4, 5, 8, 9] },
            subtropical: { sow: [2, 3, 7], fertilize: [3, 4, 8], harvest: [4, 5, 9, 10] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 2, task: 'Sow seeds on mounds 2m apart', type: 'sow' },
            { month: 3, task: 'Apply organic manure + NPK', type: 'fertilize' },
            { month: 4, task: 'Train vines on pandal/trellis', type: 'prep' },
            { month: 5, task: 'Harvest tender fruits regularly', type: 'harvest' },
        ],
    },
    'Ridge Gourd': {
        icon: '🥬', category: 'vegetable',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [4, 5, 8, 9] },
            subtropical: { sow: [2, 3], fertilize: [3, 4], harvest: [5, 6] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 2, task: 'Sow seeds directly in pits', type: 'sow' },
            { month: 3, task: 'Apply basal fertilizer dose', type: 'fertilize' },
            { month: 4, task: 'Train on trellis, hand pollinate if needed', type: 'prep' },
            { month: 5, task: 'Harvest young tender fruits', type: 'harvest' },
        ],
    },
    'Pumpkin': {
        icon: '🎃', category: 'vegetable',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [5, 6, 9, 10] },
            subtropical: { sow: [2, 3], fertilize: [3, 4], harvest: [5, 6] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [8, 9] },
        },
        tasks: [
            { month: 2, task: 'Sow 2-3 seeds per hill, 2m apart', type: 'sow' },
            { month: 3, task: 'Thin to 1 plant per hill, apply NPK', type: 'fertilize' },
            { month: 4, task: 'Side dress nitrogen at vining stage', type: 'fertilize' },
            { month: 5, task: 'Harvest mature fruits with dry stem', type: 'harvest' },
        ],
    },
    'Cucumber': {
        icon: '🥒', category: 'vegetable',
        seasons: {
            tropical: { sow: [1, 2, 6, 7], fertilize: [2, 3, 7, 8], harvest: [3, 4, 8, 9] },
            subtropical: { sow: [2, 3], fertilize: [3, 4], harvest: [4, 5] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [6, 7] },
        },
        tasks: [
            { month: 2, task: 'Direct sow seeds at 1.5m spacing', type: 'sow' },
            { month: 3, task: 'Apply NPK after first true leaves', type: 'fertilize' },
            { month: 3, task: 'Monitor for downy mildew', type: 'monitor' },
            { month: 4, task: 'Harvest tender fruits regularly', type: 'harvest' },
        ],
    },
    'Watermelon': {
        icon: '🍉', category: 'fruit',
        seasons: {
            tropical: { sow: [1, 2], fertilize: [2, 3], harvest: [4, 5] },
            subtropical: { sow: [2, 3], fertilize: [3, 4], harvest: [5, 6] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 2, task: 'Sow seeds on raised beds, 2m apart', type: 'sow' },
            { month: 3, task: 'Apply nitrogen + potash', type: 'fertilize' },
            { month: 4, task: 'Drip irrigation at fruit development', type: 'water' },
            { month: 5, task: 'Harvest when tendril dries and ground spot turns yellow', type: 'harvest' },
        ],
    },
    'Muskmelon': {
        icon: '🍈', category: 'fruit',
        seasons: {
            tropical: { sow: [1, 2], fertilize: [2, 3], harvest: [4, 5] },
            subtropical: { sow: [2, 3], fertilize: [3, 4], harvest: [5, 6] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 2, task: 'Sow seeds on raised beds', type: 'sow' },
            { month: 3, task: 'Apply NPK at flowering stage', type: 'fertilize' },
            { month: 4, task: 'Monitor for powdery mildew', type: 'monitor' },
            { month: 5, task: 'Harvest at half-slip stage', type: 'harvest' },
        ],
    },
    'Papaya': {
        icon: '🍈', category: 'fruit',
        seasons: {
            tropical: { sow: [2, 3, 6, 7, 9, 10], fertilize: [3, 4, 7, 8, 10, 11], harvest: [10, 11, 12, 1, 2, 3] },
            subtropical: { sow: [2, 3, 9], fertilize: [3, 4, 10], harvest: [10, 11, 12, 4, 5] },
            temperate: { sow: [3, 4], fertilize: [4, 5], harvest: [10, 11] },
        },
        tasks: [
            { month: 2, task: 'Transplant seedlings at 2×2m spacing', type: 'sow' },
            { month: 3, task: 'Apply FYM + NPK basal dose', type: 'fertilize' },
            { month: 5, task: 'Apply nitrogen top dress', type: 'fertilize' },
            { month: 7, task: 'Monitor for papaya ring spot virus', type: 'monitor' },
            { month: 10, task: 'Harvest when skin turns yellowish', type: 'harvest' },
        ],
    },
    'Guava': {
        icon: '🍐', category: 'fruit',
        seasons: {
            tropical: { sow: [7, 8], fertilize: [2, 3, 7, 8], harvest: [11, 12, 1, 2] },
            subtropical: { sow: [7, 8], fertilize: [2, 3, 7], harvest: [11, 12, 7, 8] },
            temperate: { sow: [3, 4], fertilize: [3, 4, 8], harvest: [7, 8, 10] },
        },
        tasks: [
            { month: 2, task: 'Apply FYM + NPK fertilizer', type: 'fertilize' },
            { month: 5, task: 'Summer pruning for winter crop', type: 'prep' },
            { month: 7, task: 'Planting new saplings during monsoon', type: 'sow' },
            { month: 8, task: 'Monitor for fruit fly and wilt', type: 'monitor' },
            { month: 11, task: 'Harvest winter crop fruits', type: 'harvest' },
        ],
    },
    'Pomegranate': {
        icon: '🔴', category: 'fruit',
        seasons: {
            tropical: { sow: [7, 8], fertilize: [2, 3, 7, 8], harvest: [1, 2, 5, 6, 10, 11] },
            subtropical: { sow: [2, 3, 7, 8], fertilize: [3, 4, 8, 9], harvest: [6, 7, 11, 12] },
            temperate: { sow: [2, 3], fertilize: [3, 4], harvest: [9, 10] },
        },
        tasks: [
            { month: 1, task: 'Hasta bahar pruning + rest period', type: 'prep' },
            { month: 2, task: 'Apply NPK after bahar treatment', type: 'fertilize' },
            { month: 6, task: 'Monitor for bacterial blight and fruit borer', type: 'monitor' },
            { month: 10, task: 'Harvest when skin cracks slightly', type: 'harvest' },
        ],
    },
    'Coconut': {
        icon: '🥥', category: 'fruit',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [5, 6, 9, 10], harvest: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
            subtropical: { sow: [6, 7], fertilize: [5, 6, 9, 10], harvest: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
            temperate: { sow: [3, 4], fertilize: [4, 5], harvest: [9, 10, 11] },
        },
        tasks: [
            { month: 6, task: 'Plant seedlings in pits (7.5m spacing)', type: 'sow' },
            { month: 5, task: 'Apply first dose of fertilizer', type: 'fertilize' },
            { month: 9, task: 'Apply second fertilizer dose before NE monsoon', type: 'fertilize' },
            { month: 8, task: 'Monitor for rhinoceros beetle and mite', type: 'monitor' },
            { month: 1, task: 'Harvest mature nuts every 45 days', type: 'harvest' },
        ],
    },
    'Lemon/Lime': {
        icon: '🍋', category: 'fruit',
        seasons: {
            tropical: { sow: [7, 8], fertilize: [2, 3, 6, 7, 10, 11], harvest: [1, 2, 3, 7, 8, 9] },
            subtropical: { sow: [2, 3, 7, 8], fertilize: [2, 3, 7, 10], harvest: [1, 2, 7, 8, 11] },
            temperate: { sow: [3, 4], fertilize: [3, 4, 8], harvest: [8, 9, 10] },
        },
        tasks: [
            { month: 2, task: 'Apply FYM + NPK first dose', type: 'fertilize' },
            { month: 7, task: 'Apply second dose during monsoon', type: 'fertilize' },
            { month: 8, task: 'Monitor for citrus canker and leaf miner', type: 'monitor' },
            { month: 10, task: 'Apply micronutrient spray (Zinc, Boron)', type: 'fertilize' },
            { month: 1, task: 'Harvest mature fruits', type: 'harvest' },
        ],
    },
    'Orange': {
        icon: '🍊', category: 'fruit',
        seasons: {
            tropical: { sow: [7, 8], fertilize: [2, 3, 6, 10], harvest: [11, 12, 1, 2] },
            subtropical: { sow: [7, 8], fertilize: [2, 3, 7, 10], harvest: [11, 12, 1] },
            temperate: { sow: [3, 4], fertilize: [3, 4, 8], harvest: [10, 11, 12] },
        },
        tasks: [
            { month: 2, task: 'Apply FYM + NPK first dose', type: 'fertilize' },
            { month: 7, task: 'Monsoon planting of new seedlings', type: 'sow' },
            { month: 9, task: 'Monitor for citrus greening and psylla', type: 'monitor' },
            { month: 11, task: 'Harvest when fruits turn orange', type: 'harvest' },
        ],
    },
    'Pineapple': {
        icon: '🍍', category: 'fruit',
        seasons: {
            tropical: { sow: [4, 5, 8, 9], fertilize: [6, 7, 10, 11], harvest: [12, 1, 2, 5, 6] },
            subtropical: { sow: [4, 5], fertilize: [6, 7], harvest: [12, 1, 2] },
            temperate: { sow: [3, 4], fertilize: [5, 6], harvest: [10, 11] },
        },
        tasks: [
            { month: 4, task: 'Plant suckers at 30×60cm spacing', type: 'sow' },
            { month: 6, task: 'Apply NPK in split doses', type: 'fertilize' },
            { month: 9, task: 'Ethephon treatment for uniform flowering', type: 'prep' },
            { month: 12, task: 'Harvest when base turns yellow-orange', type: 'harvest' },
        ],
    },
    'Jackfruit': {
        icon: '🟡', category: 'fruit',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [6, 7, 10], harvest: [3, 4, 5, 6] },
            subtropical: { sow: [7, 8], fertilize: [7, 8, 10], harvest: [4, 5, 6] },
            temperate: { sow: [3, 4], fertilize: [4, 5], harvest: [6, 7] },
        },
        tasks: [
            { month: 6, task: 'Plant grafted saplings during monsoon', type: 'sow' },
            { month: 7, task: 'Apply FYM + NPK', type: 'fertilize' },
            { month: 10, task: 'Apply second dose of potash', type: 'fertilize' },
            { month: 4, task: 'Harvest when fruit produces hollow sound', type: 'harvest' },
        ],
    },
    'Strawberry': {
        icon: '🍓', category: 'fruit',
        seasons: {
            tropical: { sow: [9, 10], fertilize: [10, 11], harvest: [12, 1, 2] },
            subtropical: { sow: [9, 10], fertilize: [10, 11], harvest: [12, 1, 2, 3] },
            temperate: { sow: [3, 4, 9], fertilize: [4, 5, 10], harvest: [5, 6, 12, 1] },
        },
        tasks: [
            { month: 9, task: 'Plant runners on raised beds with mulch', type: 'sow' },
            { month: 10, task: 'Apply water-soluble NPK via drip', type: 'fertilize' },
            { month: 11, task: 'Remove runners for better fruiting', type: 'prep' },
            { month: 12, task: 'Harvest red ripe berries every 2 days', type: 'harvest' },
        ],
    },
    // ——— Pulses & Legumes ———
    'Soybean': {
        icon: '🫘', category: 'pulse',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [10, 11] },
            temperate: { sow: [5, 6], fertilize: [6, 7], harvest: [9, 10] },
        },
        tasks: [
            { month: 6, task: 'Sow inoculated seeds at 30×10cm', type: 'sow' },
            { month: 7, task: 'Apply phosphorus + potash', type: 'fertilize' },
            { month: 8, task: 'Monitor for YMV and pod borer', type: 'monitor' },
            { month: 10, task: 'Harvest when 95% pods turn brown', type: 'harvest' },
        ],
    },
    'Groundnut/Peanut': {
        icon: '🥜', category: 'pulse',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [10, 11] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [10, 11] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [8, 9] },
        },
        tasks: [
            { month: 6, task: 'Sow kernels at 30×10cm spacing', type: 'sow' },
            { month: 7, task: 'Apply gypsum at flowering (40 days)', type: 'fertilize' },
            { month: 8, task: 'Earthing up + weed control', type: 'prep' },
            { month: 10, task: 'Harvest when leaves turn yellow', type: 'harvest' },
        ],
    },
    'Chickpea/Gram': {
        icon: '🟤', category: 'pulse',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            temperate: { sow: [10, 11], fertilize: [11, 12], harvest: [3, 4] },
        },
        tasks: [
            { month: 10, task: 'Sow Rhizobium-treated seeds', type: 'sow' },
            { month: 11, task: 'Apply phosphorus-rich fertilizer', type: 'fertilize' },
            { month: 1, task: 'Monitor for wilt and pod borer', type: 'monitor' },
            { month: 3, task: 'Harvest when plants turn yellow-brown', type: 'harvest' },
        ],
    },
    'Lentil/Masoor': {
        icon: '🟠', category: 'pulse',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            temperate: { sow: [10, 11], fertilize: [11, 12], harvest: [3, 4] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds after rice harvest', type: 'sow' },
            { month: 11, task: 'Apply DAP at sowing', type: 'fertilize' },
            { month: 2, task: 'Monitor for rust and wilt', type: 'monitor' },
            { month: 3, task: 'Harvest when pods turn brown', type: 'harvest' },
        ],
    },
    'Green Gram/Moong': {
        icon: '🟢', category: 'pulse',
        seasons: {
            tropical: { sow: [3, 4, 6, 7], fertilize: [4, 5, 7, 8], harvest: [5, 6, 8, 9] },
            subtropical: { sow: [3, 4, 7], fertilize: [4, 5, 8], harvest: [5, 6, 9] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 3, task: 'Sow seeds in summer season', type: 'sow' },
            { month: 4, task: 'Apply phosphorus + Rhizobium', type: 'fertilize' },
            { month: 5, task: 'Monitor for YMV', type: 'monitor' },
            { month: 6, task: 'Harvest mature pods in 60-70 days', type: 'harvest' },
        ],
    },
    'Black Gram/Urad': {
        icon: '⚫', category: 'pulse',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            subtropical: { sow: [7, 8], fertilize: [8, 9], harvest: [10, 11] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [7, 8] },
        },
        tasks: [
            { month: 7, task: 'Sow at 30×10cm in kharif season', type: 'sow' },
            { month: 8, task: 'Apply phosphorus fertilizer', type: 'fertilize' },
            { month: 9, task: 'Monitor for pod borer', type: 'monitor' },
            { month: 10, task: 'Harvest when pods turn black', type: 'harvest' },
        ],
    },
    'Pigeon Pea/Arhar': {
        icon: '🟡', category: 'pulse',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [12, 1, 2] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [1, 2, 3] },
            temperate: { sow: [5, 6], fertilize: [6, 7], harvest: [11, 12] },
        },
        tasks: [
            { month: 6, task: 'Sow seeds at 60×20cm spacing', type: 'sow' },
            { month: 7, task: 'Apply DAP + Rhizobium culture', type: 'fertilize' },
            { month: 10, task: 'Monitor for pod fly and Helicoverpa', type: 'monitor' },
            { month: 1, task: 'Harvest pods when they turn brown', type: 'harvest' },
        ],
    },
    // ——— Spices & Condiments ———
    'Turmeric': {
        icon: '🟨', category: 'spice',
        seasons: {
            tropical: { sow: [5, 6], fertilize: [7, 8, 9], harvest: [1, 2] },
            subtropical: { sow: [5, 6], fertilize: [7, 8], harvest: [1, 2] },
            temperate: { sow: [4, 5], fertilize: [6, 7], harvest: [12, 1] },
        },
        tasks: [
            { month: 5, task: 'Plant mother rhizomes in beds', type: 'sow' },
            { month: 7, task: 'Apply first dose of NPK', type: 'fertilize' },
            { month: 9, task: 'Mulch with green leaves', type: 'prep' },
            { month: 1, task: 'Harvest when leaves dry up (8-9 months)', type: 'harvest' },
        ],
    },
    'Ginger': {
        icon: '🫚', category: 'spice',
        seasons: {
            tropical: { sow: [4, 5], fertilize: [6, 7, 9], harvest: [12, 1] },
            subtropical: { sow: [4, 5], fertilize: [6, 7], harvest: [12, 1] },
            temperate: { sow: [3, 4], fertilize: [5, 6], harvest: [11, 12] },
        },
        tasks: [
            { month: 4, task: 'Plant seed rhizomes in raised beds', type: 'sow' },
            { month: 6, task: 'Mulch heavily + first fertilizer dose', type: 'fertilize' },
            { month: 7, task: 'Earthing up + second NPK dose', type: 'fertilize' },
            { month: 9, task: 'Monitor for soft rot and rhizome fly', type: 'monitor' },
            { month: 12, task: 'Harvest when leaves start yellowing', type: 'harvest' },
        ],
    },
    'Coriander': {
        icon: '🌿', category: 'spice',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            temperate: { sow: [3, 4, 9, 10], fertilize: [4, 5, 10, 11], harvest: [5, 6, 12, 1] },
        },
        tasks: [
            { month: 10, task: 'Sow split seeds in rows 20cm apart', type: 'sow' },
            { month: 11, task: 'Apply nitrogen top dressing', type: 'fertilize' },
            { month: 1, task: 'Harvest leaves (30-40 days) or seed (90 days)', type: 'harvest' },
        ],
    },
    'Cumin': {
        icon: '🟫', category: 'spice',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            subtropical: { sow: [11, 12], fertilize: [12, 1], harvest: [2, 3] },
            temperate: { sow: [10, 11], fertilize: [11, 12], harvest: [3, 4] },
        },
        tasks: [
            { month: 11, task: 'Broadcast seeds on prepared beds', type: 'sow' },
            { month: 12, task: 'Light irrigation + weed control', type: 'water' },
            { month: 1, task: 'Monitor for wilt and powdery mildew', type: 'monitor' },
            { month: 3, task: 'Harvest when plants turn yellowish', type: 'harvest' },
        ],
    },
    'Black Pepper': {
        icon: '⚫', category: 'spice',
        seasons: {
            tropical: { sow: [5, 6], fertilize: [5, 6, 9, 10], harvest: [12, 1, 2] },
            subtropical: { sow: [6, 7], fertilize: [6, 7, 10], harvest: [1, 2] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [11, 12] },
        },
        tasks: [
            { month: 5, task: 'Plant rooted cuttings near support trees', type: 'sow' },
            { month: 6, task: 'Apply organic manure + NPK', type: 'fertilize' },
            { month: 9, task: 'Monitor for quick wilt and pollu beetle', type: 'monitor' },
            { month: 12, task: 'Harvest when berries turn red', type: 'harvest' },
        ],
    },
    'Cardamom': {
        icon: '🟢', category: 'spice',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [5, 6, 9, 10], harvest: [8, 9, 10, 11] },
            subtropical: { sow: [6, 7], fertilize: [5, 6, 10], harvest: [9, 10, 11] },
            temperate: { sow: [4, 5], fertilize: [4, 5], harvest: [8, 9] },
        },
        tasks: [
            { month: 6, task: 'Plant seedlings in shade during monsoon', type: 'sow' },
            { month: 5, task: 'Apply first dose of NPK', type: 'fertilize' },
            { month: 9, task: 'Harvest capsules when green and plump', type: 'harvest' },
            { month: 10, task: 'Apply second fertilizer dose', type: 'fertilize' },
        ],
    },
    // ——— Oilseeds ———
    'Mustard': {
        icon: '🌼', category: 'oilseed',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [2, 3] },
            temperate: { sow: [9, 10], fertilize: [10, 11], harvest: [3, 4] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds at 30×10cm spacing', type: 'sow' },
            { month: 11, task: 'Apply nitrogen + sulphur fertilizer', type: 'fertilize' },
            { month: 12, task: 'First irrigation at flowering', type: 'water' },
            { month: 1, task: 'Monitor for aphids and white rust', type: 'monitor' },
            { month: 3, task: 'Harvest when pods turn brown', type: 'harvest' },
        ],
    },
    'Sunflower': {
        icon: '🌻', category: 'oilseed',
        seasons: {
            tropical: { sow: [1, 2, 6, 7], fertilize: [2, 3, 7, 8], harvest: [4, 5, 9, 10] },
            subtropical: { sow: [1, 2], fertilize: [2, 3], harvest: [4, 5] },
            temperate: { sow: [3, 4], fertilize: [4, 5], harvest: [7, 8] },
        },
        tasks: [
            { month: 1, task: 'Sow seeds at 60×30cm', type: 'sow' },
            { month: 2, task: 'Apply NPK basal dose', type: 'fertilize' },
            { month: 3, task: 'Top dress nitrogen at star bud stage', type: 'fertilize' },
            { month: 4, task: 'Harvest when back of head turns brown', type: 'harvest' },
        ],
    },
    'Sesame/Til': {
        icon: '🟡', category: 'oilseed',
        seasons: {
            tropical: { sow: [2, 3, 6, 7], fertilize: [3, 4, 7, 8], harvest: [5, 6, 9, 10] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [8, 9] },
        },
        tasks: [
            { month: 6, task: 'Sow seeds in rows 30cm apart', type: 'sow' },
            { month: 7, task: 'Apply phosphorus + potash', type: 'fertilize' },
            { month: 8, task: 'Thin plants + weed control', type: 'prep' },
            { month: 9, task: 'Harvest when lower capsules start turning brown', type: 'harvest' },
        ],
    },
    // ——— Other Commercial ———
    'Tea': {
        icon: '🍵', category: 'plantation',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [3, 4, 7, 8, 10], harvest: [3, 4, 5, 6, 7, 8, 9, 10] },
            subtropical: { sow: [6, 7], fertilize: [3, 4, 7, 8, 10], harvest: [3, 4, 5, 6, 7, 8, 9, 10] },
            temperate: { sow: [6, 7], fertilize: [3, 7, 10], harvest: [4, 5, 6, 7, 8, 9] },
        },
        tasks: [
            { month: 3, task: 'Apply first dose of NPK', type: 'fertilize' },
            { month: 4, task: 'Begin plucking two leaves and a bud', type: 'harvest' },
            { month: 7, task: 'Apply second NPK dose during monsoon', type: 'fertilize' },
            { month: 8, task: 'Monitor for blister blight and mites', type: 'monitor' },
            { month: 10, task: 'Apply third fertilizer dose', type: 'fertilize' },
        ],
    },
    'Coffee': {
        icon: '☕', category: 'plantation',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [4, 5, 9, 10], harvest: [11, 12, 1, 2] },
            subtropical: { sow: [6, 7], fertilize: [5, 6, 9, 10], harvest: [11, 12, 1] },
            temperate: { sow: [4, 5], fertilize: [4, 5, 9], harvest: [10, 11] },
        },
        tasks: [
            { month: 4, task: 'Apply first dose of NPK fertilizer', type: 'fertilize' },
            { month: 6, task: 'Plant seedlings during monsoon onset', type: 'sow' },
            { month: 8, task: 'Monitor for coffee berry borer and rust', type: 'monitor' },
            { month: 9, task: 'Apply second fertilizer dose', type: 'fertilize' },
            { month: 12, task: 'Harvest ripe red cherries', type: 'harvest' },
        ],
    },
    'Rubber': {
        icon: '🌳', category: 'plantation',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [5, 6, 9, 10], harvest: [1, 2, 3, 4, 5, 10, 11, 12] },
            subtropical: { sow: [6, 7], fertilize: [5, 6, 9, 10], harvest: [1, 2, 3, 4, 5, 10, 11, 12] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [8, 9, 10] },
        },
        tasks: [
            { month: 5, task: 'Apply first fertilizer dose', type: 'fertilize' },
            { month: 6, task: 'Plant budded stumps in pits (5×5m)', type: 'sow' },
            { month: 9, task: 'Apply second fertilizer dose', type: 'fertilize' },
            { month: 1, task: 'Begin tapping when girth reaches 50cm', type: 'harvest' },
        ],
    },
    'Jute': {
        icon: '🟫', category: 'fiber',
        seasons: {
            tropical: { sow: [3, 4], fertilize: [4, 5], harvest: [7, 8] },
            subtropical: { sow: [3, 4], fertilize: [4, 5, 6], harvest: [7, 8] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [8, 9] },
        },
        tasks: [
            { month: 3, task: 'Sow seeds in prepared fields', type: 'sow' },
            { month: 4, task: 'Thin plants + apply nitrogen', type: 'fertilize' },
            { month: 5, task: 'Second nitrogen top dress', type: 'fertilize' },
            { month: 7, task: 'Harvest at small pod stage for fibre quality', type: 'harvest' },
        ],
    },
    // ——— Additional Vegetables & Greens ———
    'Spinach': {
        icon: '🥬', category: 'leafy',
        seasons: {
            tropical: { sow: [10, 11, 2, 3], fertilize: [11, 12, 3, 4], harvest: [12, 1, 4, 5] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [12, 1, 2] },
            temperate: { sow: [3, 4, 9, 10], fertilize: [4, 5, 10, 11], harvest: [5, 6, 11, 12] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds in rows 20cm apart', type: 'sow' },
            { month: 11, task: 'Apply nitrogen-rich fertilizer', type: 'fertilize' },
            { month: 12, task: 'First harvest of outer leaves at 30 days', type: 'harvest' },
        ],
    },
    'Fenugreek/Methi': {
        icon: '🌿', category: 'leafy',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [12, 1] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [12, 1] },
            temperate: { sow: [3, 4, 10, 11], fertilize: [4, 5, 11, 12], harvest: [5, 6, 12, 1] },
        },
        tasks: [
            { month: 10, task: 'Broadcast soaked seeds', type: 'sow' },
            { month: 11, task: 'Apply nitrogen fertilizer', type: 'fertilize' },
            { month: 12, task: 'Harvest green leaves at 25-30 days', type: 'harvest' },
        ],
    },
    'Carrot': {
        icon: '🥕', category: 'vegetable',
        seasons: {
            tropical: { sow: [8, 9], fertilize: [9, 10], harvest: [11, 12] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            temperate: { sow: [3, 4, 8, 9], fertilize: [4, 5, 9, 10], harvest: [6, 7, 11, 12] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds thinly in rows', type: 'sow' },
            { month: 11, task: 'Thin seedlings + apply potash', type: 'fertilize' },
            { month: 1, task: 'Harvest when roots are 2-3cm diameter', type: 'harvest' },
        ],
    },
    'Radish': {
        icon: '🔴', category: 'vegetable',
        seasons: {
            tropical: { sow: [9, 10], fertilize: [10, 11], harvest: [11, 12] },
            subtropical: { sow: [9, 10, 11], fertilize: [10, 11], harvest: [11, 12, 1] },
            temperate: { sow: [3, 4, 8, 9], fertilize: [4, 5, 9, 10], harvest: [5, 6, 10, 11] },
        },
        tasks: [
            { month: 9, task: 'Direct sow seeds at 15×30cm', type: 'sow' },
            { month: 10, task: 'Apply light nitrogen top dress', type: 'fertilize' },
            { month: 11, task: 'Harvest at 25-30 days', type: 'harvest' },
        ],
    },
    'Beetroot': {
        icon: '🟣', category: 'vegetable',
        seasons: {
            tropical: { sow: [8, 9], fertilize: [9, 10], harvest: [11, 12] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            temperate: { sow: [3, 4, 8, 9], fertilize: [4, 5, 9, 10], harvest: [6, 7, 11, 12] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds in rows 30cm apart', type: 'sow' },
            { month: 11, task: 'Apply potash + boron', type: 'fertilize' },
            { month: 1, task: 'Harvest at 60-70 days when 5-7cm diameter', type: 'harvest' },
        ],
    },
    'Pea': {
        icon: '🟢', category: 'vegetable',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [1, 2] },
            temperate: { sow: [2, 3, 9, 10], fertilize: [3, 4, 10, 11], harvest: [5, 6, 12, 1] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds at 20×10cm + Rhizobium', type: 'sow' },
            { month: 11, task: 'Apply phosphorus fertilizer', type: 'fertilize' },
            { month: 12, task: 'Provide support sticks for climbing', type: 'prep' },
            { month: 1, task: 'Harvest green pods for vegetable', type: 'harvest' },
        ],
    },
    'Sweet Potato': {
        icon: '🍠', category: 'vegetable',
        seasons: {
            tropical: { sow: [7, 8], fertilize: [8, 9], harvest: [11, 12] },
            subtropical: { sow: [7, 8], fertilize: [8, 9], harvest: [11, 12] },
            temperate: { sow: [4, 5], fertilize: [5, 6], harvest: [9, 10] },
        },
        tasks: [
            { month: 7, task: 'Plant vine cuttings on ridges', type: 'sow' },
            { month: 8, task: 'Apply potash-rich fertilizer', type: 'fertilize' },
            { month: 9, task: 'Earthing up for better tuber development', type: 'prep' },
            { month: 11, task: 'Harvest when leaves start yellowing', type: 'harvest' },
        ],
    },
    'Drumstick/Moringa': {
        icon: '🟢', category: 'vegetable',
        seasons: {
            tropical: { sow: [2, 3, 7, 8], fertilize: [3, 4, 8, 9], harvest: [1, 2, 3, 7, 8] },
            subtropical: { sow: [2, 3, 7, 8], fertilize: [3, 4, 8, 9], harvest: [1, 2, 3, 8] },
            temperate: { sow: [3, 4], fertilize: [4, 5], harvest: [7, 8, 9] },
        },
        tasks: [
            { month: 2, task: 'Plant stem cuttings or seeds at 3×3m', type: 'sow' },
            { month: 3, task: 'Apply FYM + NPK', type: 'fertilize' },
            { month: 7, task: 'Prune branches for bushy growth', type: 'prep' },
            { month: 1, task: 'Harvest tender pods', type: 'harvest' },
        ],
    },
    // ——— Millets & Cereals ———
    'Pearl Millet/Bajra': {
        icon: '🌾', category: 'cereal',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            temperate: { sow: [5, 6], fertilize: [6, 7], harvest: [8, 9] },
        },
        tasks: [
            { month: 6, task: 'Sow seeds at 45×15cm', type: 'sow' },
            { month: 7, task: 'Apply nitrogen top dress at 25 days', type: 'fertilize' },
            { month: 8, task: 'Monitor for downy mildew and ergot', type: 'monitor' },
            { month: 9, task: 'Harvest when grains are hard', type: 'harvest' },
        ],
    },
    'Finger Millet/Ragi': {
        icon: '🌾', category: 'cereal',
        seasons: {
            tropical: { sow: [6, 7], fertilize: [7, 8], harvest: [10, 11] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [10, 11] },
            temperate: { sow: [5, 6], fertilize: [6, 7], harvest: [9, 10] },
        },
        tasks: [
            { month: 6, task: 'Transplant nursery seedlings (20-25 days)', type: 'sow' },
            { month: 7, task: 'Apply NPK + FYM', type: 'fertilize' },
            { month: 8, task: 'Top dress nitrogen at tillering', type: 'fertilize' },
            { month: 10, task: 'Harvest when earheads turn brown', type: 'harvest' },
        ],
    },
    'Sorghum/Jowar': {
        icon: '🌾', category: 'cereal',
        seasons: {
            tropical: { sow: [6, 7, 9, 10], fertilize: [7, 8, 10, 11], harvest: [9, 10, 1, 2] },
            subtropical: { sow: [6, 7], fertilize: [7, 8], harvest: [9, 10] },
            temperate: { sow: [5, 6], fertilize: [6, 7], harvest: [9, 10] },
        },
        tasks: [
            { month: 6, task: 'Sow seeds at 45×15cm spacing', type: 'sow' },
            { month: 7, task: 'Apply nitrogen-phosphorus fertilizer', type: 'fertilize' },
            { month: 8, task: 'Monitor for shoot fly and stem borer', type: 'monitor' },
            { month: 10, task: 'Harvest when grains are fully mature', type: 'harvest' },
        ],
    },
    'Barley': {
        icon: '🌾', category: 'cereal',
        seasons: {
            tropical: { sow: [10, 11], fertilize: [11, 12], harvest: [3, 4] },
            subtropical: { sow: [10, 11], fertilize: [11, 12], harvest: [3, 4] },
            temperate: { sow: [10, 11], fertilize: [11, 12], harvest: [4, 5] },
        },
        tasks: [
            { month: 10, task: 'Sow seeds in well-prepared soil', type: 'sow' },
            { month: 11, task: 'Apply DAP at sowing + nitrogen top dress', type: 'fertilize' },
            { month: 2, task: 'Monitor for stripe rust', type: 'monitor' },
            { month: 4, task: 'Harvest when golden and grain is hard', type: 'harvest' },
        ],
    },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const TASK_COLORS = {
    sow: { bg: 'bg-green-500/10', text: 'text-green-500', icon: '🌱' },
    fertilize: { bg: 'bg-amber-500/10', text: 'text-amber-500', icon: '🧪' },
    harvest: { bg: 'bg-orange-500/10', text: 'text-orange-500', icon: '🌾' },
    monitor: { bg: 'bg-blue-500/10', text: 'text-blue-500', icon: '🔍' },
    water: { bg: 'bg-cyan-500/10', text: 'text-cyan-500', icon: '💧' },
    prep: { bg: 'bg-purple-500/10', text: 'text-purple-500', icon: '🛠️' },
};

/** Get user's selected crops from localStorage */
export function getUserCrops() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

/** Save user's selected crops */
export function setUserCrops(crops) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(crops));
}

/** Get completed tasks log */
export function getCompletedTasks() {
    try {
        const raw = localStorage.getItem(TASKS_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
}

/** Mark a task as completed */
export function toggleTask(cropName, month, taskIndex) {
    const completed = getCompletedTasks();
    const key = `${cropName}__${month}__${taskIndex}`;
    if (completed[key]) {
        delete completed[key];
    } else {
        completed[key] = Date.now();
    }
    localStorage.setItem(TASKS_KEY, JSON.stringify(completed));
    return completed;
}

/** Check if task is completed */
export function isTaskCompleted(cropName, month, taskIndex) {
    const completed = getCompletedTasks();
    return Boolean(completed[`${cropName}__${month}__${taskIndex}`]);
}

/** Get upcoming tasks for a user's crops in the next N months */
export function getUpcomingTasks(state, selectedCropNames, lookaheadMonths = 2) {
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // 1-indexed

    const upcoming = [];

    for (const cropName of selectedCropNames) {
        const crop = CROP_DATA[cropName];
        if (!crop) continue;

        for (const taskItem of crop.tasks) {
            // Check if this task is within the lookahead window
            for (let offset = 0; offset < lookaheadMonths; offset++) {
                const checkMonth = ((currentMonth - 1 + offset) % 12) + 1;
                if (taskItem.month === checkMonth) {
                    const daysUntil = offset === 0 ? 0 : offset * 30; // approximate
                    upcoming.push({
                        crop: cropName,
                        icon: crop.icon,
                        task: taskItem.task,
                        type: taskItem.type,
                        typeConfig: TASK_COLORS[taskItem.type] || TASK_COLORS.prep,
                        month: MONTH_FULL[taskItem.month - 1],
                        monthNum: taskItem.month,
                        daysUntil,
                        urgent: offset === 0,
                    });
                }
            }
        }
    }

    return upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
}

/** Get full calendar for a crop in a zone */
export function getCropCalendar(cropName, state) {
    const zone = getZone(state);
    const crop = CROP_DATA[cropName];
    if (!crop) return null;

    const seasons = crop.seasons[zone] || crop.seasons.subtropical;

    return {
        name: cropName,
        icon: crop.icon,
        zone,
        seasons,
        tasks: crop.tasks,
        monthLabels: MONTHS,
    };
}

/** Get all available crop names */
export function getAllCrops() {
    return Object.entries(CROP_DATA).map(([name, data]) => ({
        name,
        icon: data.icon,
        category: data.category || 'other',
    }));
}

/** Get crop category labels */
export const CROP_CATEGORIES = {
    all: 'All',
    cereal: 'Cereals & Grains',
    vegetable: 'Vegetables',
    fruit: 'Fruits',
    pulse: 'Pulses & Legumes',
    spice: 'Spices & Condiments',
    oilseed: 'Oilseeds',
    leafy: 'Leafy Greens',
    fiber: 'Fiber Crops',
    plantation: 'Plantation',
    cash_crop: 'Cash Crops',
};

export { CROP_DATA, MONTHS, MONTH_FULL, TASK_COLORS };
