// Comprehensive disease database for local image analysis
export const diseases = [
  {
    id: 1,
    crop_name: "Tomato",
    disease_name: "Early Blight",
    symptoms: "Dark concentric spots on leaves, yellowing around spots, leaf drop, stem lesions",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.25, yellow: 0.2, green: 0.3, dark: 0.15 },
  },
  {
    id: 2,
    crop_name: "Potato",
    disease_name: "Late Blight",
    symptoms: "Water-soaked lesions, white mold on leaf underside, dark brown patches, rapid wilting",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.3, yellow: 0.1, green: 0.25, dark: 0.25 },
  },
  {
    id: 3,
    crop_name: "Rice",
    disease_name: "Bacterial Leaf Blight",
    symptoms: "Yellowing and wilting of leaves, drying of leaf tips, wavy leaf margins",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.15, yellow: 0.35, green: 0.3, dark: 0.05 },
  },
  {
    id: 4,
    crop_name: "Tomato",
    disease_name: "Leaf Curl Virus",
    symptoms: "Upward curling of leaves, stunted growth, yellowing, thickened leaf veins",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.05, yellow: 0.35, green: 0.45, dark: 0.05 },
  },
  {
    id: 5,
    crop_name: "Wheat",
    disease_name: "Rust (Puccinia)",
    symptoms: "Orange-brown pustules on leaves and stems, reduced vigor, premature drying",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.2, yellow: 0.25, green: 0.2, dark: 0.1, orange: 0.2 },
  },
  {
    id: 6,
    crop_name: "Cotton",
    disease_name: "Bacterial Blight",
    symptoms: "Angular water-soaked spots on leaves, dark brown to black lesions, defoliation",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.3, yellow: 0.1, green: 0.3, dark: 0.2 },
  },
  {
    id: 7,
    crop_name: "Apple",
    disease_name: "Apple Scab",
    symptoms: "Olive-green to dark spots on leaves and fruit, velvety texture, leaf curling",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.15, yellow: 0.1, green: 0.35, dark: 0.3 },
  },
  {
    id: 8,
    crop_name: "Grape",
    disease_name: "Powdery Mildew",
    symptoms: "White powdery coating on leaves and fruit, leaf curling, stunted growth",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.05, yellow: 0.1, green: 0.35, dark: 0.05, white: 0.35 },
  },
  {
    id: 9,
    crop_name: "Corn",
    disease_name: "Northern Leaf Blight",
    symptoms: "Long elliptical gray-green lesions on leaves, lesions turn tan, lower leaves affected first",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.2, yellow: 0.15, green: 0.35, dark: 0.15 },
  },
  {
    id: 10,
    crop_name: "Mango",
    disease_name: "Anthracnose",
    symptoms: "Black spots on leaves and fruit, sunken lesions, fruit rot, blossom blight",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.2, yellow: 0.1, green: 0.2, dark: 0.4 },
  },
  {
    id: 11,
    crop_name: "Banana",
    disease_name: "Panama Wilt (Fusarium)",
    symptoms: "Yellowing of older leaves, wilting, splitting of pseudostem, vascular browning",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.25, yellow: 0.3, green: 0.2, dark: 0.1 },
  },
  {
    id: 12,
    crop_name: "Citrus",
    disease_name: "Citrus Canker",
    symptoms: "Raised brown lesions on leaves and fruit, yellow halo around spots, premature fruit drop",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.2, yellow: 0.25, green: 0.3, dark: 0.1 },
  },
  {
    id: 13,
    crop_name: "Chilli",
    disease_name: "Leaf Spot (Cercospora)",
    symptoms: "Circular spots with gray centers and brown margins, defoliation, fruit spots",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.25, yellow: 0.15, green: 0.3, dark: 0.15 },
  },
  {
    id: 14,
    crop_name: "Groundnut",
    disease_name: "Tikka Disease (Leaf Spot)",
    symptoms: "Small circular dark brown spots on leaves, defoliation, reduced yield",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.3, yellow: 0.1, green: 0.3, dark: 0.2 },
  },
  {
    id: 15,
    crop_name: "Sugarcane",
    disease_name: "Red Rot",
    symptoms: "Red discoloration inside stem, white patches in red areas, withering of crown leaves",
    severity_type: ["Mild", "Moderate", "Severe"],
    colorProfile: { brown: 0.2, yellow: 0.15, green: 0.2, dark: 0.15, red: 0.2 },
  },
];

export const treatments = [
  {
    disease_id: 1,
    pesticide_name: "Mancozeb 75% WP",
    active_ingredient: "Mancozeb",
    dosage: "2.5g per litre of water",
    spray_frequency: "Once every 7 days",
    duration: "3 weeks",
    safety_waiting_period: "7 days",
    precautions: ["Wear gloves & mask", "Do not spray during rain", "Avoid overuse", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹850 – ₹1200 per acre"
  },
  {
    disease_id: 2,
    pesticide_name: "Metalaxyl 8% + Mancozeb 64% WP",
    active_ingredient: "Metalaxyl, Mancozeb",
    dosage: "2g per litre of water",
    spray_frequency: "Once every 10 days",
    duration: "4 weeks",
    safety_waiting_period: "10 days",
    precautions: ["Wear gloves & mask", "Do not spray during rain", "Avoid overuse", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹1000 – ₹1400 per acre"
  },
  {
    disease_id: 3,
    pesticide_name: "Streptomycin 90% + Tetracycline 10% WP",
    active_ingredient: "Streptomycin, Tetracycline",
    dosage: "1g per litre of water",
    spray_frequency: "Once every 7 days",
    duration: "3 weeks",
    safety_waiting_period: "7 days",
    precautions: ["Wear gloves & mask", "Do not spray during rain", "Avoid overuse", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹700 – ₹1000 per acre"
  },
  {
    disease_id: 4,
    pesticide_name: "Imidacloprid 17.8% SL (for whitefly vector)",
    active_ingredient: "Imidacloprid",
    dosage: "0.5ml per litre of water",
    spray_frequency: "Once every 14 days",
    duration: "3 weeks",
    safety_waiting_period: "14 days",
    precautions: ["Wear protective clothing", "Toxic to bees – avoid during flowering", "Do not mix with alkaline pesticides", "Keep away from water bodies", "Follow withdrawal period"],
    estimated_cost: "₹600 – ₹900 per acre"
  },
  {
    disease_id: 5,
    pesticide_name: "Propiconazole 25% EC",
    active_ingredient: "Propiconazole",
    dosage: "1ml per litre of water",
    spray_frequency: "Once every 15 days",
    duration: "3 weeks",
    safety_waiting_period: "21 days",
    precautions: ["Wear gloves & mask", "Avoid contact with skin", "Do not spray in windy conditions", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹900 – ₹1300 per acre"
  },
  {
    disease_id: 6,
    pesticide_name: "Copper Hydroxide 77% WP",
    active_ingredient: "Copper Hydroxide",
    dosage: "2.5g per litre of water",
    spray_frequency: "Once every 10 days",
    duration: "4 weeks",
    safety_waiting_period: "7 days",
    precautions: ["Wear gloves & mask", "Avoid spraying in hot sun", "Do not mix with other chemicals", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹800 – ₹1100 per acre"
  },
  {
    disease_id: 7,
    pesticide_name: "Captan 50% WP",
    active_ingredient: "Captan",
    dosage: "2g per litre of water",
    spray_frequency: "Once every 10 days",
    duration: "4 weeks",
    safety_waiting_period: "14 days",
    precautions: ["Wear protective equipment", "Avoid inhalation", "Do not spray during rain", "Keep away from food", "Follow withdrawal period"],
    estimated_cost: "₹1000 – ₹1500 per acre"
  },
  {
    disease_id: 8,
    pesticide_name: "Sulfur 80% WDG",
    active_ingredient: "Sulfur",
    dosage: "3g per litre of water",
    spray_frequency: "Once every 10 days",
    duration: "3 weeks",
    safety_waiting_period: "7 days",
    precautions: ["Do not apply in temperatures above 35°C", "Wear mask to avoid inhalation", "Avoid mixing with oil-based sprays", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹500 – ₹800 per acre"
  },
  {
    disease_id: 9,
    pesticide_name: "Zineb 75% WP",
    active_ingredient: "Zineb",
    dosage: "2.5g per litre of water",
    spray_frequency: "Once every 7 days",
    duration: "3 weeks",
    safety_waiting_period: "7 days",
    precautions: ["Wear gloves & mask", "Do not spray during rain", "Avoid overuse", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹750 – ₹1100 per acre"
  },
  {
    disease_id: 10,
    pesticide_name: "Carbendazim 50% WP",
    active_ingredient: "Carbendazim",
    dosage: "1g per litre of water",
    spray_frequency: "Once every 14 days",
    duration: "4 weeks",
    safety_waiting_period: "14 days",
    precautions: ["Wear protective clothing", "Avoid skin contact", "Do not spray near water sources", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹700 – ₹1000 per acre"
  },
  {
    disease_id: 11,
    pesticide_name: "Carbendazim 50% WP (soil drench)",
    active_ingredient: "Carbendazim",
    dosage: "2g per litre of water (soil drench)",
    spray_frequency: "Once every 21 days",
    duration: "6 weeks",
    safety_waiting_period: "21 days",
    precautions: ["Apply to soil around base", "Wear gloves", "Remove and destroy infected plants", "Do not overwater", "Follow withdrawal period"],
    estimated_cost: "₹1200 – ₹1800 per acre"
  },
  {
    disease_id: 12,
    pesticide_name: "Copper Oxychloride 50% WP",
    active_ingredient: "Copper Oxychloride",
    dosage: "3g per litre of water",
    spray_frequency: "Once every 14 days",
    duration: "4 weeks",
    safety_waiting_period: "14 days",
    precautions: ["Wear gloves & mask", "Avoid spraying in hot sun", "Do not mix with other chemicals", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹900 – ₹1300 per acre"
  },
  {
    disease_id: 13,
    pesticide_name: "Chlorothalonil 75% WP",
    active_ingredient: "Chlorothalonil",
    dosage: "2g per litre of water",
    spray_frequency: "Once every 10 days",
    duration: "3 weeks",
    safety_waiting_period: "7 days",
    precautions: ["Wear protective equipment", "Avoid inhalation", "Do not spray near water bodies", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹800 – ₹1200 per acre"
  },
  {
    disease_id: 14,
    pesticide_name: "Mancozeb 75% WP + Carbendazim 50% WP",
    active_ingredient: "Mancozeb, Carbendazim",
    dosage: "2g + 1g per litre of water",
    spray_frequency: "Once every 10 days",
    duration: "4 weeks",
    safety_waiting_period: "14 days",
    precautions: ["Wear gloves & mask", "Alternate with other fungicides", "Do not spray during rain", "Keep away from livestock", "Follow withdrawal period"],
    estimated_cost: "₹850 – ₹1200 per acre"
  },
  {
    disease_id: 15,
    pesticide_name: "Thiophanate-methyl 70% WP",
    active_ingredient: "Thiophanate-methyl",
    dosage: "1.5g per litre of water",
    spray_frequency: "Once every 14 days",
    duration: "4 weeks",
    safety_waiting_period: "14 days",
    precautions: ["Treat setts before planting", "Remove infected canes", "Avoid waterlogging", "Keep tools sanitized", "Follow withdrawal period"],
    estimated_cost: "₹1100 – ₹1600 per acre"
  },
];

export const fertilizers = [
  {
    disease_id: 1,
    fertilizer_name: "Urea",
    nutrient_type: "Nitrogen",
    organic_option: "Vermicompost",
    soil_correction_suggestion: "Add organic matter to improve nitrogen content"
  },
  {
    disease_id: 2,
    fertilizer_name: "Potash",
    nutrient_type: "Potassium",
    organic_option: "Wood Ash",
    soil_correction_suggestion: "Apply potash to correct potassium deficiency"
  },
  {
    disease_id: 3,
    fertilizer_name: "DAP",
    nutrient_type: "Phosphorus",
    organic_option: "Bone Meal",
    soil_correction_suggestion: "Apply DAP or bone meal to improve phosphorus content"
  },
  {
    disease_id: 4,
    fertilizer_name: "NPK 19:19:19",
    nutrient_type: "Balanced NPK",
    organic_option: "Neem Cake",
    soil_correction_suggestion: "Use balanced NPK and neem cake to boost plant immunity"
  },
  {
    disease_id: 5,
    fertilizer_name: "Zinc Sulphate",
    nutrient_type: "Zinc + Sulphur",
    organic_option: "FYM (Farmyard Manure)",
    soil_correction_suggestion: "Apply zinc sulphate and improve organic matter content"
  },
  {
    disease_id: 6,
    fertilizer_name: "SSP (Single Super Phosphate)",
    nutrient_type: "Phosphorus + Sulphur",
    organic_option: "Green Manure",
    soil_correction_suggestion: "Apply SSP and green manure to improve soil health"
  },
  {
    disease_id: 7,
    fertilizer_name: "Calcium Ammonium Nitrate",
    nutrient_type: "Calcium + Nitrogen",
    organic_option: "Compost",
    soil_correction_suggestion: "Add calcium to strengthen cell walls and prevent scab"
  },
  {
    disease_id: 8,
    fertilizer_name: "Potassium Sulphate",
    nutrient_type: "Potassium + Sulphur",
    organic_option: "Seaweed Extract",
    soil_correction_suggestion: "Improve potassium levels to enhance disease resistance"
  },
  {
    disease_id: 9,
    fertilizer_name: "Urea + DAP",
    nutrient_type: "Nitrogen + Phosphorus",
    organic_option: "Vermicompost",
    soil_correction_suggestion: "Balanced N-P application to maintain plant vigor"
  },
  {
    disease_id: 10,
    fertilizer_name: "NPK 10:26:26",
    nutrient_type: "High P-K",
    organic_option: "Neem Cake + FYM",
    soil_correction_suggestion: "Boost phosphorus and potassium for fruit bearing crops"
  },
  {
    disease_id: 11,
    fertilizer_name: "Potash + Zinc Sulphate",
    nutrient_type: "Potassium + Zinc",
    organic_option: "Banana Stem Compost",
    soil_correction_suggestion: "Improve drainage and apply potash to strengthen roots"
  },
  {
    disease_id: 12,
    fertilizer_name: "NPK 12:32:16",
    nutrient_type: "High Phosphorus",
    organic_option: "Vermicompost + Neem Oil",
    soil_correction_suggestion: "Maintain balanced nutrition and soil pH around 6.0-6.5"
  },
  {
    disease_id: 13,
    fertilizer_name: "NPK 20:20:20",
    nutrient_type: "Balanced NPK",
    organic_option: "Panchagavya",
    soil_correction_suggestion: "Apply balanced fertilizer and improve organic content"
  },
  {
    disease_id: 14,
    fertilizer_name: "Gypsum + SSP",
    nutrient_type: "Calcium + Phosphorus + Sulphur",
    organic_option: "Groundnut Shell Compost",
    soil_correction_suggestion: "Apply gypsum to improve soil structure and calcium levels"
  },
  {
    disease_id: 15,
    fertilizer_name: "Urea + MOP",
    nutrient_type: "Nitrogen + Potassium",
    organic_option: "Press Mud Compost",
    soil_correction_suggestion: "Apply nitrogen and potassium for healthy cane growth"
  },
];
