
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for request logging
app.use((req, res, next) => {
    console.log(req.method + " " + req.url);
    next();
});

// Middleware for form processing
app.use(express.urlencoded({ extended: false }));

// Static file serving
app.use(express.static(path.join(__dirname, "public"), {
    index: false
}));

// GET route
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

// Function to generate response pages
function page(title, content) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta name="viewport"
              content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <link rel="stylesheet" href="/style.css">
    </head>
    <body>
        <div class="container">
            <h1>${title}</h1>
            ${content}
            <a href="/" class="back-btn">Go Back</a>
        </div>
    </body>
    </html>`;
}

// POST route for weather form
app.post("/weather", (req, res) => {

    const data = req.body || {};

    const location = String(data.location || "").trim();

    const temperature = Number(data.temperature);
    const humidity = Number(data.humidity);
    const pressure = Number(data.pressure);
    const windSpeed = Number(data.windSpeed);

    let errors = [];

    // Server-side validation
    if (!/^[a-zA-Z0-9 ,.-]{1,60}$/.test(location)) {
        errors.push("Enter a valid station location.");
    }

    function validNumber(value, min, max) {
        return typeof value === "string" &&
               value.trim() !== "" &&
               Number.isFinite(Number(value)) &&
               Number(value) >= min &&
               Number(value) <= max;
    }

    if (!validNumber(data.temperature, -90, 60)) {
        errors.push("Temperature must be between -90 and 60°C.");
    }

    if (!validNumber(data.humidity, 0, 100)) {
        errors.push("Humidity must be between 0 and 100%.");
    }

    if (!validNumber(data.pressure, 300, 1100)) {
        errors.push("Pressure must be between 300 and 1100 hPa.");
    }

    if (!validNumber(data.windSpeed, 0, 400)) {
        errors.push("Wind speed must be between 0 and 400 km/h.");
    }

    // Display validation errors
    if (errors.length > 0) {
        return res.status(400).send(
            page("Invalid Weather Data",
                `<div class="error">
                    ${errors.map(error =>
                        `<p>${error}</p>`
                    ).join("")}
                </div>`
            )
        );
    }

    // Basic temperature classification
    let condition;

    if (temperature < 15) {
        condition = "Cold";
    } else if (temperature <= 30) {
        condition = "Moderate";
    } else {
        condition = "Hot";
    }

    // Generate weather report
    res.status(200).send(
        page("Weather Report", `

            <p class="subtitle">
                Station: ${location}
            </p>

            <div class="weather-grid">

                <div class="weather-card">
                    Temperature
                    <h2>${temperature}°C</h2>
                </div>

                <div class="weather-card">
                    Humidity
                    <h2>${humidity}%</h2>
                </div>

                <div class="weather-card">
                    Pressure
                    <h2>${pressure} hPa</h2>
                </div>

                <div class="weather-card">
                    Wind Speed
                    <h2>${windSpeed} km/h</h2>
                </div>

            </div>

            <p>
                <b>Temperature Condition:</b>
                ${condition}
            </p>

            <p class="success">
                Weather data submitted successfully!
            </p>
        `)
    );
});

// Additional GET route
app.get("/about", (req, res) => {
    res.send(page("About",
        "<p>Weather Station System developed using Node.js and Express.js.</p>"
    ));
});

// 404 error handling
app.use((req, res) => {
    res.status(404).send(
        page("404 - Page Not Found",
            "<p>The requested page does not exist.</p>")
    );
});

// Server error handling middleware
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).send(
        page("500 - Server Error",
            "<p>Something went wrong on the server.</p>")
    );
});

// Start server
app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});
