# Weather Dashboard

A responsive weather dashboard that shows current conditions and a 5-day forecast for any city in the world.

**Live demo:** _add your GitHub Pages / Netlify link here_

![Screenshot](screenshot.png)

## Features

- Search any city worldwide
- Use your current location (browser Geolocation API)
- Current weather: temperature, feels like, humidity, wind speed, today's high/low
- 5-day forecast with weather icons and chance of rain
- Switch between °C and °F
- Dark / light mode
- Last 5 searches saved and clickable
- Remembers your last city, unit and theme (localStorage)
- Loading spinner and friendly error messages
- Fully responsive on mobile, tablet and desktop

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6+: async/await, Fetch API, template literals)
- Bootstrap 5 and Bootstrap Icons
- [Open-Meteo API](https://open-meteo.com/) for geocoding and weather data (free, no API key)

## Run Locally

1. Clone the repository
   ```bash
   git clone https://github.com/<your-username>/weather-dashboard.git
   ```
2. Open `index.html` in your browser, or use the VS Code **Live Server** extension.

## Project Structure

```
weather-dashboard/
├── index.html   # Page layout (Bootstrap)
├── style.css    # Custom styles
├── script.js    # API calls, rendering, localStorage
└── README.md
```

## What I Learned

- Calling REST APIs with `fetch` and `async/await`
- Chaining two APIs (city name → coordinates → weather)
- Handling errors and loading states
- Rendering dynamic content with the DOM
- Saving user preferences with localStorage
- Building responsive layouts with the Bootstrap grid

## Future Improvements

- City name suggestions while typing
- Hourly forecast chart with Chart.js
- Background that changes with the weather
- Spring Boot backend to save favourite cities per user