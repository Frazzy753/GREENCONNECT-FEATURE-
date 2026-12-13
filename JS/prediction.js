
/* ==========================================================
   GREENCONNECT 3.0
   AI ENERGY PREDICTION SYSTEM
========================================================== */

"use strict";

const GreenPrediction = (() => {

    const historicalData = [
        { day: "Mon", usage: 14 },
        { day: "Tue", usage: 16 },
        { day: "Wed", usage: 13 },
        { day: "Thu", usage: 18 },
        { day: "Fri", usage: 15 },
        { day: "Sat", usage: 20 },
        { day: "Sun", usage: 17 }
    ];

    function calculateAverage(data) {
        if (!data.length) return 0;

        const total = data.reduce(
            (sum, item) => sum + item.usage,
            0
        );

        return total / data.length;
    }

    function predictNextSevenDays(data = historicalData) {

        const average = calculateAverage(data);

        const days = [
            "Day 1",
            "Day 2",
            "Day 3",
            "Day 4",
            "Day 5",
            "Day 6",
            "Day 7"
        ];

        // Demonstration forecast based on recent average usage.
        const forecast = days.map((day, index) => {

            const variation = Math.sin(index * 1.2) * 1.5;

            const predictedUsage = Math.max(
                0,
                average + variation
            );

            return {
                day,
                usage: Number(predictedUsage.toFixed(1))
            };
        });

        return forecast;
    }

    function generateInsights(forecast) {

        const average = calculateAverage(forecast);

        const insights = [];

        if (average > 18) {
            insights.push({
                type: "warning",
                title: "High Energy Consumption",
                message:
                    "Your predicted energy usage is high. Consider reducing unnecessary electricity consumption."
            });
        } else {
            insights.push({
                type: "success",
                title: "Energy Usage Stable",
                message:
                    "Your predicted energy consumption is within a moderate range."
            });
        }

        insights.push({
            type: "info",
            title: "Smart Energy Tip",
            message:
                "Use high-power appliances during periods of strong solar generation whenever practical."
        });

        return insights;
    }

    function renderForecast(forecast) {

        const container = document.getElementById(
            "predictionForecast"
        );

        if (!container) return;

        container.innerHTML = forecast.map(item => `
            <div class="forecast-item">
                <span>${item.day}</span>

                <strong>
                    ${item.usage} kWh
                </strong>

                <div class="forecast-bar">
                    <div
                        class="forecast-fill"
                        style="width:${Math.min(item.usage / 30 * 100, 100)}%">
                    </div>
                </div>
            </div>
        `).join("");
    }

    function renderInsights(insights) {

        const container = document.getElementById(
            "predictionInsights"
        );

        if (!container) return;

        container.innerHTML = insights.map(insight => `
            <article class="alert ${insight.type}">
                <h3>${insight.title}</h3>
                <p>${insight.message}</p>
            </article>
        `).join("");
    }

    function renderPredictionChart(forecast) {

        const canvas = document.getElementById(
            "predictionChart"
        );

        if (!canvas || typeof Chart === "undefined") {
            return;
        }

        const existingChart = Chart.getChart(canvas);

        if (existingChart) {
            existingChart.destroy();
        }

        new Chart(canvas, {
            type: "line",

            data: {
                labels: [
                    ...historicalData.map(item => item.day),
                    ...forecast.map(item => item.day)
                ],

                datasets: [
                    {
                        label: "Historical Usage",
                        data: [
                            ...historicalData.map(item => item.usage),
                            ...Array(7).fill(null)
                        ],
                        borderColor: "#176b45",
                        tension: 0.35
                    },
                    {
                        label: "Predicted Usage",
                        data: [
                            ...Array(6).fill(null),
                            historicalData[6].usage,
                            ...forecast.map(item => item.usage)
                        ],
                        borderColor: "#e5a52b",
                        borderDash: [6, 5],
                        tension: 0.35
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Energy Usage (kWh)"
                        }
                    }
                }
            }
        });
    }

    function initialize() {

        const forecast = predictNextSevenDays();

        const insights = generateInsights(forecast);

        renderForecast(forecast);

        renderInsights(insights);

        renderPredictionChart(forecast);

        console.log(
            "GREENCONNECT Energy Prediction initialized."
        );
    }

    return {
        initialize,
        predict: predictNextSevenDays,
        generateInsights,
        historicalData
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenPrediction.initialize();
});

window.GREENCONNECT_PREDICTION = GreenPrediction;
