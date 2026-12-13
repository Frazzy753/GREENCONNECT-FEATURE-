
/* ==========================================================
   GREENCONNECT 3.0
   SMART GRID AND MICROGRID SIMULATION
========================================================== */

"use strict";

const GreenSmartGrid = (() => {

    const BATTERY = {
        capacity: 100,
        initialCharge: 65
    };

    let batteryCharge = BATTERY.initialCharge;

    const getElement = id => document.getElementById(id);

    function calculateGrid(solar, wind, demand) {

        solar = Number(solar);
        wind = Number(wind);
        demand = Number(demand);

        if (
            ![solar, wind, demand].every(Number.isFinite) ||
            solar < 0 ||
            wind < 0 ||
            demand < 0
        ) {
            throw new Error(
                "Enter valid non-negative energy values."
            );
        }

        const renewableSupply = solar + wind;
        const balance = renewableSupply - demand;

        let surplus = 0;
        let deficit = 0;
        let batteryUsed = 0;
        let batteryStored = 0;
        let gridImport = 0;
        let gridExport = 0;

        if (balance > 0) {

            surplus = balance;

            batteryStored = Math.min(
                surplus,
                BATTERY.capacity - batteryCharge
            );

            batteryCharge += batteryStored;

            gridExport = surplus - batteryStored;

        } else if (balance < 0) {

            deficit = Math.abs(balance);

            batteryUsed = Math.min(
                deficit,
                batteryCharge
            );

            batteryCharge -= batteryUsed;

            gridImport = deficit - batteryUsed;
        }

        return {
            solar,
            wind,
            demand,
            renewableSupply,
            surplus,
            deficit,
            batteryUsed,
            batteryStored,
            batteryCharge,
            gridImport,
            gridExport,
            status: gridImport > 0
                ? "Grid Import Required"
                : deficit > 0
                    ? "Battery Supporting Demand"
                    : surplus > 0
                        ? "Renewable Energy Surplus"
                        : "Energy Balanced"
        };
    }

    function updateDisplay(result) {

        const values = {
            "gridSolar": result.solar.toFixed(1) + " kWh",
            "gridWind": result.wind.toFixed(1) + " kWh",
            "gridSupply": result.renewableSupply.toFixed(1) + " kWh",
            "gridDemand": result.demand.toFixed(1) + " kWh",
            "gridSurplus": result.surplus.toFixed(1) + " kWh",
            "gridDeficit": result.deficit.toFixed(1) + " kWh",
            "gridBattery": result.batteryCharge.toFixed(1) + " kWh",
            "gridImport": result.gridImport.toFixed(1) + " kWh",
            "gridExport": result.gridExport.toFixed(1) + " kWh",
            "gridStatus": result.status
        };

        Object.entries(values).forEach(([id, value]) => {
            const element = getElement(id);

            if (element) {
                element.textContent = value;
            }
        });

        const batteryBar = getElement("batteryLevel");

        if (batteryBar) {
            const percentage =
                result.batteryCharge / BATTERY.capacity * 100;

            batteryBar.style.width =
                percentage.toFixed(1) + "%";

            batteryBar.setAttribute(
                "aria-valuenow",
                percentage.toFixed(1)
            );
        }

        const statusElement = getElement("gridStatus");

        if (statusElement) {
            statusElement.classList.toggle(
                "success",
                result.gridImport === 0
            );

            statusElement.classList.toggle(
                "danger",
                result.gridImport > 0
            );
        }
    }

    function runSimulation(event) {

        if (event) {
            event.preventDefault();
        }

        try {

            const solar = getElement("solarSupply")?.value;
            const wind = getElement("windSupply")?.value;
            const demand = getElement("energyDemand")?.value;

            const result = calculateGrid(
                solar,
                wind,
                demand
            );

            updateDisplay(result);

            return result;

        } catch (error) {

            alert(error.message);
            return null;
        }
    }

    function resetSimulation() {

        batteryCharge = BATTERY.initialCharge;

        const form = getElement("smartGridForm");

        if (form) {
            form.reset();
        }

        const result = calculateGrid(20, 10, 25);

        updateDisplay(result);
    }

    function initialize() {

        const form = getElement("smartGridForm");

        const resetButton = getElement("resetGrid");

        if (form) {
            form.addEventListener(
                "submit",
                runSimulation
            );
        }

        if (resetButton) {
            resetButton.addEventListener(
                "click",
                resetSimulation
            );
        }

        updateDisplay(calculateGrid(20, 10, 25));

        console.log(
            "GREENCONNECT Smart Grid initialized."
        );
    }

    return {
        initialize,
        calculate: calculateGrid,
        reset: resetSimulation,
        runSimulation
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenSmartGrid.initialize();
});

window.GREENCONNECT_SMART_GRID = GreenSmartGrid;
