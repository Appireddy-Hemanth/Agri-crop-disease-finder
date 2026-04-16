const CACHE_KEY = 'agrivision-weather';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// Weather code descriptions
const WMO_CODES = {
    0: { desc: 'Clear sky', icon: '☀️', risk: 'low' },
    1: { desc: 'Mainly clear', icon: '🌤️', risk: 'low' },
    2: { desc: 'Partly cloudy', icon: '⛅', risk: 'low' },
    3: { desc: 'Overcast', icon: '☁️', risk: 'medium' },
    45: { desc: 'Foggy', icon: '🌫️', risk: 'high' },
    48: { desc: 'Depositing rime fog', icon: '🌫️', risk: 'high' },
    51: { desc: 'Light drizzle', icon: '🌦️', risk: 'medium' },
    53: { desc: 'Moderate drizzle', icon: '🌦️', risk: 'medium' },
    55: { desc: 'Dense drizzle', icon: '🌧️', risk: 'high' },
    61: { desc: 'Slight rain', icon: '🌧️', risk: 'medium' },
    63: { desc: 'Moderate rain', icon: '🌧️', risk: 'high' },
    65: { desc: 'Heavy rain', icon: '🌧️', risk: 'high' },
    71: { desc: 'Slight snow', icon: '🌨️', risk: 'medium' },
    73: { desc: 'Moderate snow', icon: '🌨️', risk: 'medium' },
    75: { desc: 'Heavy snow', icon: '❄️', risk: 'high' },
    80: { desc: 'Slight showers', icon: '🌦️', risk: 'medium' },
    81: { desc: 'Moderate showers', icon: '🌧️', risk: 'high' },
    82: { desc: 'Violent showers', icon: '⛈️', risk: 'high' },
    95: { desc: 'Thunderstorm', icon: '⛈️', risk: 'high' },
    96: { desc: 'Thunderstorm w/ hail', icon: '⛈️', risk: 'high' },
    99: { desc: 'Thunderstorm w/ heavy hail', icon: '⛈️', risk: 'high' },
};

/**
 * Get user coordinates via browser geolocation.
 * Falls back to IP-based location.
 */
function getUserLocation() {
    return new Promise((resolve) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
                () => getLocationByIP().then(resolve),
                { timeout: 5000 }
            );
        } else {
            getLocationByIP().then(resolve);
        }
    });
}

async function getLocationByIP() {
    try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        return { lat: data.latitude, lon: data.longitude, city: data.city, region: data.region };
    } catch {
        // Default: New Delhi
        return { lat: 28.6139, lon: 77.209, city: 'New Delhi', region: 'Delhi' };
    }
}

/**
 * Fetch current weather + 3-day forecast from Open-Meteo (free, no API key).
 */
export async function getWeather() {
    // Check cache
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
        if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
            return cached.data;
        }
    } catch { /* ignore */ }

    const location = await getUserLocation();
    const { lat, lon } = location;

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&timezone=auto&forecast_days=4`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        // Get city name
        let city = location.city;
        if (!city) {
            try {
                const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10`);
                const geoData = await geoRes.json();
                city = geoData.address?.city || geoData.address?.town || geoData.address?.state || 'Your Location';
            } catch {
                city = 'Your Location';
            }
        }

        const current = data.current;
        const weatherInfo = WMO_CODES[current.weather_code] || { desc: 'Unknown', icon: '🌡️', risk: 'low' };

        const result = {
            city,
            temperature: Math.round(current.temperature_2m),
            humidity: current.relative_humidity_2m,
            windSpeed: Math.round(current.wind_speed_10m),
            weatherCode: current.weather_code,
            description: weatherInfo.desc,
            icon: weatherInfo.icon,
            diseaseRisk: calculateDiseaseRisk(current.temperature_2m, current.relative_humidity_2m, current.weather_code),
            forecast: data.daily.time.slice(1, 4).map((date, i) => {
                const dayCode = data.daily.weather_code[i + 1];
                const dayInfo = WMO_CODES[dayCode] || { desc: 'Unknown', icon: '🌡️' };
                return {
                    date,
                    day: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                    maxTemp: Math.round(data.daily.temperature_2m_max[i + 1]),
                    minTemp: Math.round(data.daily.temperature_2m_min[i + 1]),
                    precipitation: data.daily.precipitation_sum[i + 1],
                    icon: dayInfo.icon,
                    description: dayInfo.desc,
                };
            }),
        };

        // Cache
        localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: result }));
        return result;
    } catch (err) {
        console.error('Weather fetch failed:', err);
        return null;
    }
}

/**
 * Calculate disease risk based on weather conditions.
 * Returns: { level: 'low'|'medium'|'high', alerts: string[] }
 */
function calculateDiseaseRisk(temp, humidity, weatherCode) {
    const alerts = [];
    let riskScore = 0;

    // High humidity (>80%) strongly favors fungal diseases
    if (humidity >= 85) {
        riskScore += 3;
        alerts.push('Very high humidity — fungal diseases (blight, mildew) spread rapidly');
    } else if (humidity >= 70) {
        riskScore += 2;
        alerts.push('Elevated humidity — monitor for early signs of fungal infections');
    }

    // Temperature sweet spot for most diseases: 20-30°C
    if (temp >= 20 && temp <= 30 && humidity >= 70) {
        riskScore += 2;
        alerts.push('Warm & humid — ideal conditions for bacterial & fungal pathogens');
    }

    // Rain/moisture
    const weatherRisk = WMO_CODES[weatherCode]?.risk || 'low';
    if (weatherRisk === 'high') {
        riskScore += 2;
        alerts.push('Rain/storms — increased moisture promotes disease transmission');
    } else if (weatherRisk === 'medium') {
        riskScore += 1;
    }

    // Fog is highly dangerous
    if (weatherCode === 45 || weatherCode === 48) {
        riskScore += 2;
        alerts.push('Foggy conditions — leaf wetness promotes late blight & downy mildew');
    }

    // Determine level
    let level = 'low';
    if (riskScore >= 5) level = 'high';
    else if (riskScore >= 3) level = 'medium';

    if (alerts.length === 0) {
        alerts.push('Weather conditions are favorable — low disease risk');
    }

    return { level, alerts, score: riskScore };
}
