
/* FISHING LOCATIONS */
const locations = {
    conroe: { name: "Lake Conroe", lat: 30.40, lon: -95.60 },
    livingston: { name: "Lake Livingston", lat: 30.75, lon: -95.17 },
    travis: { name: "Lake Travis", lat: 30.43, lon: -97.95 },
    galveston: { name: "Galveston Bay", lat: 29.55, lon: -94.95 },
    matagorda: { name: "Matagorda Bay", lat: 28.65, lon: -96.15 }
};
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
/* WIND DIRECTION */
function windDirection(degrees) {
    if (degrees == null) return "--";
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return directions[Math.round(degrees / 45) % 8];
}
/* FORMAT SUNRISE AND SUNSET */
function formatTime(value) {
    if (!value) return "--";
    const [hour, minute] = value.split("T")[1].split(":").map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}
/* FORMAT FORECAST DAYS */
function formatDay(date, index) {
    if (index === 0) return "Today";
    if (index === 1) return "Tomorrow";
    return new Date(date + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "long"
    });
}
/* UPDATE HTML VALUES */
function updateValue(id, value) {
    document.getElementById(id).textContent = value;
}
function formatNumber(value, unit, decimals = 0) {
    return value == null ? "--" : Number(value).toFixed(decimals) + unit;
}
/* RETRIEVE WEATHER INFORMATION */
let requestNumber = 0;
async function loadWeather() {
    const request = ++requestNumber;
    const selected = document.getElementById("location-select").value;
    const location = locations[selected];
    updateValue("weather-location", location.name + ", Texas");
    updateValue("weather-status", "Loading weather information...");
    const fields = [
        "temperature", "conditions", "wind", "precipitation",
        "humidity", "feelslike", "pressure", "visibility",
        "fishing-wind", "fishing-rain", "wind-direction",
        "sunrise", "sunset"
    ];
    fields.forEach(id => updateValue(id, "--"));
    updateValue("fishing-summary", "Weather Overview");
    document.getElementById("forecast-body").innerHTML =
        '<tr><td colspan="4">Loading forecast...</td></tr>';
    const parameters = new URLSearchParams({
        latitude: location.lat,
        longitude: location.lon,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "pressure_msl",
            "wind_speed_10m",
            "wind_direction_10m"
        ].join(","),
        hourly: [
            "visibility",
            "precipitation_probability"
        ].join(","),
        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "precipitation_probability_max",
            "sunrise",
            "sunset"
        ].join(","),
        temperature_unit: "fahrenheit",
        wind_speed_unit: "mph",
        precipitation_unit: "inch",
        timezone: "America/Chicago",
        forecast_days: 7
    });
    const url = "https://api.open-meteo.com/v1/forecast?" + parameters;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Weather service unavailable.");
        }
        const data = await response.json();
        if (request !== requestNumber) return;
        const current = data.current;
        const hourly = data.hourly;
        const daily = data.daily;
        /* FIND THE CURRENT HOUR */
        const currentHour = current.time.slice(0, 13) + ":00";
        const hourIndex = hourly.time.indexOf(currentHour);
        const rainChance = hourly.precipitation_probability[hourIndex];
        const visibility = hourly.visibility[hourIndex];
        /* CURRENT CONDITIONS */
        updateValue("temperature",
            formatNumber(current.temperature_2m, "°F"));
        updateValue("conditions",
            weatherDescription(current.weather_code));
        updateValue("wind",
            formatNumber(current.wind_speed_10m, " mph"));
        updateValue("precipitation",
            formatNumber(rainChance, "%"));
        updateValue("humidity",
            formatNumber(current.relative_humidity_2m, "%"));
        updateValue("feelslike",
            formatNumber(current.apparent_temperature, "°F"));
        updateValue("pressure",
            formatNumber(current.pressure_msl == null ? null :
                current.pressure_msl * 0.02953, " inHg", 2));
        updateValue("visibility",
            formatNumber(visibility == null ? null :
                visibility / 1609.344, " miles", 1));
        /* FISHING CONDITIONS SIDEBAR */
        updateValue("fishing-summary",
            weatherDescription(current.weather_code));
        updateValue("fishing-wind",
            formatNumber(current.wind_speed_10m, " mph"));
        updateValue("fishing-rain",
            formatNumber(rainChance, "%"));
        updateValue("wind-direction",
            windDirection(current.wind_direction_10m));
        /* SUNRISE AND SUNSET */
        updateValue("sunrise", formatTime(daily.sunrise[0]));
        updateValue("sunset", formatTime(daily.sunset[0]));
        /* SEVEN-DAY FORECAST */
        const forecastBody = document.getElementById("forecast-body");
        forecastBody.innerHTML = "";
        for (let i = 0; i < daily.time.length; i++) {
            const row = document.createElement("tr");
            const values = [
                formatDay(daily.time[i], i),
                weatherDescription(daily.weather_code[i]),
                formatNumber(daily.temperature_2m_max[i], "°F") +
                    " / " + formatNumber(daily.temperature_2m_min[i], "°F"),
                formatNumber(daily.precipitation_probability_max[i], "%")
            ];
            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            forecastBody.appendChild(row);
        }
        /* UPDATE STATUS */
        updateValue("weather-status",
            "Weather valid at " + formatTime(current.time) +
            " CT | Automatically refreshed every 15 minutes.");
    } catch (error) {
        if (request !== requestNumber) return;
        updateValue("weather-status",
            "Unable to load weather. Please try refreshing.");
        updateValue("conditions", "Unavailable");
        document.getElementById("forecast-body").innerHTML =
            '<tr><td colspan="4">Forecast temporarily unavailable.</td></tr>';
        console.error("Weather API Error:", error);
    }
}
/* LOCATION SELECTOR AND REFRESH BUTTON */
document.getElementById("location-select")
    .addEventListener("change", loadWeather);
document.getElementById("refresh-weather")
    .addEventListener("click", loadWeather);
/* LOAD WEATHER WHEN PAGE OPENS */
loadWeather();
/* AUTOMATIC REFRESH EVERY 15 MINUTES */
setInterval(loadWeather, 15 * 60 * 1000);
