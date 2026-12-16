/* ==========================================================
   GREENCONNECT 3.0
   AI ENERGY INSIGHTS AND PREDICTION SYSTEM
   Charts | Forecast | Energy Analysis
========================================================== */

"use strict";

const GreenPrediction = (() => {

    const historicalData = [
        { day: "Mon", usage: 35 },
        { day: "Tue", usage: 38 },
        { day: "Wed", usage: 40 },
        { day: "Thu", usage: 37 },
        { day: "Fri", usage: 43 },
        { day: "Sat", usage: 41 },
        { day: "Sun", usage: 42 }
    ];

    const chartInstances = {};

    function getElement(id) {
        return document.getElementById(id);
    }

    function createChart(id, config) {

        const canvas = getElement(id);

        if (!canvas || typeof Chart === "undefined") return;

        if (chartInstances[id]) {
            chartInstances[id].destroy();
        }

        chartInstances[id] = new Chart(canvas, config);
    }

    function predictNextSevenDays(data = historicalData) {

        const average = data.reduce(
            (sum, item) => sum + item.usage,
            0
        ) / data.length;

        const days = [
            "Next Mon",
            "Next Tue",
            "Next Wed",
            "Next Thu",
            "Next Fri",
            "Next Sat",
            "Next Sun"
        ];

        return days.map((day, index) => {

            const variation = Math.sin(index * 1.2) * 1.5;

            return {
                day,
                usage: Number(
                    Math.max(0, average + variation).toFixed(1)
                )
            };
        });
    }

    function initializeDemandChart() {

        const forecast = predictNextSevenDays();

        createChart("demandChart", {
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
                        backgroundColor: "rgba(23,107,69,0.12)",
                        fill: true,
                        tension: 0.35
                    },
                    {
                        label: "Demo Forecast",
                        data: [
                            ...Array(6).fill(null),
                            historicalData[6].usage,
                            ...forecast.map(item => item.usage)
                        ],
                        borderColor: "#e6a23c",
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

    function initializeSolarChart() {

        createChart("solarChart", {
            type: "bar",

            data: {
                labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

                datasets: [{
                    label: "Solar Generation (kWh)",
                    data: [20, 24, 26, 22, 29, 31, 28],
                    backgroundColor: "#e9b949",
                    borderRadius: 6
                }]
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function initializeConsumptionChart() {

        createChart("consumptionChart", {
            type: "line",

            data: {
                labels: [
                    "6 AM", "8 AM", "10 AM",
                    "12 PM", "2 PM", "4 PM",
                    "6 PM", "8 PM", "10 PM"
                ],

                datasets: [{
                    label: "Energy Usage (kWh)",
                    data: [2, 3, 4, 6, 5, 4, 7, 8, 3],
                    borderColor: "#3286c8",
                    backgroundColor: "rgba(50,134,200,0.12)",
                    fill: true,
                    tension: 0.4
                }]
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function initializeRenewableChart() {

        createChart("renewableChart", {
            type: "doughnut",

            data: {
                labels: ["Solar", "Wind", "Hydro", "Other"],

                datasets: [{
                    data: [55, 20, 15, 10],
                    backgroundColor: [
                        "#e9b949",
                        "#4c9bd6",
                        "#328bba",
                        "#70b77e"
                    ],
                    borderWidth: 2
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    }

    function initializeCharts() {

        initializeDemandChart();
        initializeSolarChart();
        initializeConsumptionChart();
        initializeRenewableChart();

    }

    function generateAnalysis() {

        const usageInput = getElement("dailyUsage");
        const goalInput = getElement("energyGoal");
        const result = getElement("analysisResult");

        if (!usageInput || !goalInput || !result) return;

        const usage = Number(usageInput.value);
        const goal = goalInput.value;

        if (
            usageInput.value.trim() === "" ||
            !Number.isFinite(usage) ||
            usage <= 0 ||
            usage > 100000
        ) {
            result.style.display = "block";
            result.textContent =
                "Please enter a daily energy usage greater than 0 and no more than 100000 kWh.";
            return;
        }

        const monthlyUsage = usage * 30;
        const yearlyUsage = usage * 365;
        const nextDayDemand = usage * 1.10;

        let recommendation = "";

        if (goal === "saving") {

            recommendation =
                "Reduce unnecessary appliance usage, switch off unused lights and monitor your monthly electricity consumption.";

        } else if (goal === "solar") {

            recommendation =
                "Use high-energy appliances during daylight hours and explore rooftop solar options.";

        } else if (goal === "carbon") {

            recommendation =
                "Increase renewable energy usage and reduce unnecessary electricity consumption.";

        } else {

            recommendation =
                "Use energy-efficient appliances and avoid running several high-power devices simultaneously.";

        }

        if (usage > 30) {

            recommendation +=
                " Your entered daily usage is relatively high. Review which appliances consume the most electricity.";

        } else if (usage < 5) {

            recommendation +=
                " Your entered daily usage is relatively low. Continue monitoring it to maintain efficiency.";

        }

        result.style.display = "block";

        result.innerHTML = `
            <strong>🤖 Energy Analysis Result</strong>
            <br><br>

            Daily usage:
            ${usage.toFixed(1)} kWh

            <br>

            Estimated monthly usage:
            ${monthlyUsage.toFixed(1)} kWh

            <br>

            Estimated yearly usage:
            ${yearlyUsage.toFixed(1)} kWh

            <br>

            Illustrative next-day demand:
            ${nextDayDemand.toFixed(1)} kWh

            <br><br>

            <strong>Recommendation:</strong>
            <br>

            ${recommendation}

            <br><br>

            <small>
                This is a rule-based demonstration, not a trained AI prediction.
            </small>
        `;
    }

    function initializeAnalysis() {

        const button = getElement("analyzeButton");

        if (!button) return;

        button.addEventListener("click", generateAnalysis);

    }

    function initialize() {

        initializeCharts();
        initializeAnalysis();

        console.log(
            "GREENCONNECT AI Energy Insights initialized successfully."
        );

    }

    return {
        initialize,
        predict: predictNextSevenDays,
        historicalData
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenPrediction.initialize();
});

window.GREENCONNECT_PREDICTION = GreenPrediction;
