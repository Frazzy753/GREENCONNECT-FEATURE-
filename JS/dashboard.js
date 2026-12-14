
/* ==========================================================
   GREENCONNECT 3.0
   ENERGY DASHBOARD CONTROLLER
========================================================== */

"use strict";

const GreenDashboard = (() => {

    const sampleData = {
        generated: 124.8,
        consumed: 86.4,
        saved: 38.4,
        carbonReduced: 52.6
    };

    const formatNumber = (value, decimals = 1) => {
        return Number(value).toFixed(decimals);
    };

    function updateElement(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    function updateDashboardStats(data = sampleData) {
        updateElement(
            "totalGenerated",
            formatNumber(data.generated) + " kWh"
        );

        updateElement(
            "totalConsumed",
            formatNumber(data.consumed) + " kWh"
        );

        updateElement(
            "totalSaved",
            formatNumber(data.saved) + " kWh"
        );

        updateElement(
            "carbonReduced",
            formatNumber(data.carbonReduced) + " kg"
        );
    }

    function calculateEnergyBalance(generated, consumed) {
        const balance = generated - consumed;

        return {
            balance: formatNumber(Math.abs(balance)),
            status: balance >= 0 ? "Surplus" : "Energy Deficit",
            isSurplus: balance >= 0
        };
    }

    function updateEnergyBalance(generated, consumed) {
        const result = calculateEnergyBalance(
            generated,
            consumed
        );

        updateElement(
            "energyBalance",
            result.balance + " kWh"
        );

        updateElement(
            "energyStatus",
            result.status
        );

        const statusElement =
            document.getElementById("energyStatus");

        if (statusElement) {
            statusElement.classList.toggle(
                "success",
                result.isSurplus
            );

            statusElement.classList.toggle(
                "danger",
                !result.isSurplus
            );
        }

        return result;
    }

    function createWeeklyEnergyData() {
        return [
            { day: "Mon", generated: 18, consumed: 13 },
            { day: "Tue", generated: 22, consumed: 15 },
            { day: "Wed", generated: 20, consumed: 14 },
            { day: "Thu", generated: 25, consumed: 17 },
            { day: "Fri", generated: 23, consumed: 16 },
            { day: "Sat", generated: 28, consumed: 18 },
            { day: "Sun", generated: 26, consumed: 19 }
        ];
    }

    function createMonthlyEnergyData() {
        return [
            { month: "Jan", generated: 420, consumed: 310 },
            { month: "Feb", generated: 450, consumed: 325 },
            { month: "Mar", generated: 480, consumed: 340 },
            { month: "Apr", generated: 510, consumed: 360 },
            { month: "May", generated: 550, consumed: 390 },
            { month: "Jun", generated: 530, consumed: 375 }
        ];
    }

    function renderEnergyChart(canvasId, data, period = "weekly") {
        const canvas = document.getElementById(canvasId);

        if (!canvas || typeof Chart === "undefined") {
            return;
        }

        const labels = data.map(item =>
            period === "weekly" ? item.day : item.month
        );

        const generated = data.map(item => item.generated);
        const consumed = data.map(item => item.consumed);

        const existingChart = Chart.getChart(canvas);

        if (existingChart) {
            existingChart.destroy();
        }

        new Chart(canvas, {
            type: "line",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Energy Generated",
                        data: generated,
                        borderColor: "#168653",
                        backgroundColor: "rgba(22,134,83,0.12)",
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: "Energy Consumed",
                        data: consumed,
                        borderColor: "#e5a52b",
                        backgroundColor: "rgba(229,165,43,0.08)",
                        fill: true,
                        tension: 0.4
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function initializeDashboard() {
        updateDashboardStats();

        updateEnergyBalance(
            sampleData.generated,
            sampleData.consumed
        );

        renderEnergyChart(
            "weeklyEnergyChart",
            createWeeklyEnergyData(),
            "weekly"
        );

        renderEnergyChart(
            "monthlyEnergyChart",
            createMonthlyEnergyData(),
            "monthly"
        );

        console.log("GREENCONNECT Dashboard initialized.");
    }

    return {
        initialize: initializeDashboard,
        updateStats: updateDashboardStats,
        updateBalance: updateEnergyBalance,
        weeklyData: createWeeklyEnergyData,
        monthlyData: createMonthlyEnergyData
    };

})();

document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("totalGenerated")) {
        GreenDashboard.initialize();
    }

});

window.GREENCONNECT_DASHBOARD = GreenDashboard;

/* ==========================================================
   GREENCONNECT 3.0
   DASHBOARD EXTENDED FEATURES
   Date | Energy Filters | Export | Refresh
========================================================== */


/* 16. DASHBOARD CURRENT DATE */

document.addEventListener("DOMContentLoaded", () => {

    const dateElement = document.getElementById("dashboardDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

});


/* 17. WEEKLY / MONTHLY CHART FILTER */

document.addEventListener("DOMContentLoaded", () => {

    const filterButtons = document.querySelectorAll(
        "[data-energy-period]"
    );

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            const period = button.dataset.energyPeriod;

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            if (period === "weekly") {

                GreenDashboard.initialize();

            } else if (period === "monthly") {

                const canvas = document.getElementById("weeklyEnergyChart");

                if (canvas && typeof Chart !== "undefined") {
                    GreenDashboard.updateStats();
                }

            }

        });

    });

});


/* 18. DASHBOARD REFRESH */

document.addEventListener("DOMContentLoaded", () => {

    const refreshButton = document.getElementById("refreshDashboard");

    if (!refreshButton) return;

    refreshButton.addEventListener("click", () => {

        GreenDashboard.initialize();

        if (typeof showNotification === "function") {
            showNotification(
                "Dashboard refreshed",
                "Sample energy dashboard data has been refreshed.",
                "success"
            );
        }

    });

});


/* 19. ENERGY DATA EXPORT */

document.addEventListener("DOMContentLoaded", () => {

    const exportButton = document.getElementById("exportEnergyData");

    if (!exportButton) return;

    exportButton.addEventListener("click", () => {

        const data = GreenDashboard.weeklyData();

        const csvRows = [
            ["Day", "Generated (kWh)", "Consumed (kWh)"],
            ...data.map(item => [
                item.day,
                item.generated,
                item.consumed
            ])
        ];

        const csv = csvRows
            .map(row => row.join(","))
            .join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "GREENCONNECT-energy-report.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

    });

});

