/* WEATHER CONDITION CODES */
function weatherDescription(code) {
    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mostly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55].includes(code)) return "Drizzle";
    if ([56, 57].includes(code)) return "Freezing Drizzle";
    if ([61, 63, 65].includes(code)) return "Rain";
    if ([66, 67].includes(code)) return "Freezing Rain";
    if ([71, 73, 75, 77].includes(code)) return "Snow";
    if ([80, 81, 82].includes(code)) return "Rain Showers";
    if ([85, 86].includes(code)) return "Snow Showers";
    if ([95, 96, 99].includes(code)) return "Thunderstorms";
    return "Unavailable";
}
/* FORMAT WEATHER VALUES */
function formatWeather(value, unit) {
    return value == null ? "--" : Math.round(value) + unit;
}
/* UPDATE HTML VALUES */
function updateHomeValue(id, value) {
    document.getElementById(id).textContent = value;
}
/* RETRIEVE CURRENT WEATHER */
async function loadHomeWeather() {
    const parameters = new URLSearchParams({
        latitude: 30.40,
        longitude: -95.60,
        current: [
            "temperature_2m",
            "apparent_temperature",
            "relative_humidity_2m",
            "weather_code",
            "wind_speed_10m"
        ].join(","),
        hourly: "precipitation_probability",
        temperature_unit: "fahrenheit",
        wind_speed_unit: "mph",
        timezone: "America/Chicago",
        forecast_days: 1
    });
    const url = "https://api.open-meteo.com/v1/forecast?" + parameters;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Weather service unavailable.");
        }
        const data = await response.json();
        const current = data.current;
        const hourly = data.hourly;
        const currentHour = current.time.slice(0, 13) + ":00";
        const hourIndex = hourly.time.indexOf(currentHour);
        const rainChance = hourly.precipitation_probability[hourIndex];
        updateHomeValue("home-temperature",
            formatWeather(current.temperature_2m, "°F"));
        updateHomeValue("home-conditions",
            weatherDescription(current.weather_code));
        updateHomeValue("home-feelslike",
            formatWeather(current.apparent_temperature, "°F"));
        updateHomeValue("home-wind",
            formatWeather(current.wind_speed_10m, " mph"));
        updateHomeValue("home-rain",
            formatWeather(rainChance, "%"));
        updateHomeValue("home-humidity",
            formatWeather(current.relative_humidity_2m, "%"));
    } catch (error) {
        updateHomeValue("home-temperature", "--°F");
        updateHomeValue("home-conditions", "Weather temporarily unavailable.");
        updateHomeValue("home-feelslike", "--°F");
        updateHomeValue("home-wind", "-- mph");
        updateHomeValue("home-rain", "--%");
        updateHomeValue("home-humidity", "--%");
        console.error("Weather API Error:", error);
    }
}
/* LOAD WEATHER WHEN PAGE OPENS */
loadHomeWeather();
/* AUTOMATIC REFRESH EVERY 15 MINUTES */
setInterval(loadHomeWeather, 15 * 60 * 1000);