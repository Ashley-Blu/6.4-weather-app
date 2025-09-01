const cityInput = document.querySelector('.city-input');
const searchBtn = document.querySelector('.search-btn');
const themeToggleBtn = document.querySelector('.theme-toggle-btn');
const weatherInfo = document.querySelector('.weather-info');
const cityNotFound = document.querySelector('.city-not-found');

const apiKey = '8c3e1be686d9eecd665edd57befa33b8';
const cacheKey = 'weatherData';
let isDarkMode = true;

// Initialize theme from localStorage
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    isDarkMode = savedTheme ? savedTheme === 'dark' : true;
    document.body.classList.toggle('dark-mode', isDarkMode);
    document.body.classList.toggle('light-mode', !isDarkMode);
    themeToggleBtn.querySelector('span').textContent = isDarkMode ? 'dark_mode' : 'light_mode';
    
    // Get current location weather on load
    getCurrentLocationWeather();
});

// Theme toggle
themeToggleBtn.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    document.body.classList.toggle('light-mode', !isDarkMode);
    themeToggleBtn.querySelector('span').textContent = isDarkMode ? 'dark_mode' : 'light_mode';
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
});

// Search functionality
searchBtn.addEventListener('click', () => {
    if (cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
    }
});

cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
    }
});

// Get current location
function getCurrentLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await fetch(
                        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
                    );
                    const data = await response.json();
                    if (data.cod === 200) {
                        updateWeatherDisplay(data);
                        cacheWeatherData(data);
                    }
                } catch (error) {
                    showCityNotFound();
                }
            },
            () => {
                showCityNotFound();
            }
        );
    } else {
        showCityNotFound();
    }
}

// Fetch weather data
async function getFetchData(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const data = await response.json();
        if (data.cod === 200) {
            cacheWeatherData(data);
            return data;
        } else {
            throw new Error('City not found');
        }
    } catch (error) {
        throw error;
    }
}

// Cache weather data
function cacheWeatherData(data) {
    localStorage.setItem(cacheKey, JSON.stringify({
        data,
        timestamp: new Date().getTime()
    }));
}

// Get cached data
function getCachedData() {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        const age = (new Date().getTime() - timestamp) / 1000 / 60;
        if (age < 30) return data; // Cache valid for 30 minutes
    }
    return null;
}

// Update weather display
async function updateWeatherInfo(city) {
    try {
        weatherInfo.style.display = 'flex';
        cityNotFound.style.display = 'none';
        
        const cachedData = getCachedData();
        if (cachedData && cachedData.name.toLowerCase() === city.toLowerCase()) {
            updateWeatherDisplay(cachedData);
            return;
        }

        const weatherData = await getFetchData(city);
        updateWeatherDisplay(weatherData);
    } catch (error) {
        showCityNotFound();
    }
}

// Display weather data
function updateWeatherDisplay(data) {
    const countryTxt = document.querySelector('.country-txt');
    const currentDateTxt = document.querySelector('.current-date-txt');
    const tempTxt = document.querySelector('.temp-txt');
    const conditionTxt = document.querySelector('.condition-txt');
    const humidityTxt = document.querySelector('.humidity-value-txt');
    const windTxt = document.querySelector('.wind-value-txt');
    const weatherImg = document.querySelector('.weather-summary-image');

    countryTxt.textContent = data.name;
    currentDateTxt.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
    });
    tempTxt.textContent = `${Math.round(data.main.temp)} °C`;
    conditionTxt.textContent = data.weather[0].main;
    humidityTxt.textContent = `${data.main.humidity} %`;
    windTxt.textContent = `${data.wind.speed} M/s`;
    weatherImg.src = `assets/weather/${data.weather[0].main.toLowerCase()}.svg`;
}

// Show error message
function showCityNotFound() {
    weatherInfo.style.display = 'none';
    cityNotFound.style.display = 'flex';
}