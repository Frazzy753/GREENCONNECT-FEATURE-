
/* ==========================================================
   GREENCONNECT 3.0
   CARBON FOOTPRINT CALCULATOR
========================================================== */

"use strict";

const GreenCarbonCalculator = (() => {

    // Illustrative emission factors.
    // Replace with verified regional factors for production use.
    const EMISSION_FACTORS = {
        electricity: 0.716, // kg CO2 per kWh
        petrol: 2.31,       // kg CO2 per litre
        diesel: 2.68,       // kg CO2 per litre
        lpg: 3.0            // kg CO2 per kg LPG
    };

    const getElement = id => document.getElementById(id);

    const formatNumber = value => {
        return Number(value).toFixed(2);
    };

    function calculateFootprint(
        electricity,
        petrol,
        diesel,
        lpg
    ) {

        const values = [
            electricity,
            petrol,
            diesel,
            lpg
        ].map(Number);

        if (
            !values.every(Number.isFinite) ||
            values.some(value => value < 0)
        ) {
            throw new Error(
                "Enter valid non-negative consumption values."
            );
        }

        const [
            electricityUsage,
            petrolUsage,
            dieselUsage,
            lpgUsage
        ] = values;

        const electricityEmission =
            electricityUsage * EMISSION_FACTORS.electricity;

        const petrolEmission =
            petrolUsage * EMISSION_FACTORS.petrol;

        const dieselEmission =
            dieselUsage * EMISSION_FACTORS.diesel;

        const lpgEmission =
            lpgUsage * EMISSION_FACTORS.lpg;

        const total =
            electricityEmission +
            petrolEmission +
            dieselEmission +
            lpgEmission;

        const monthlyTotal = total;

        const yearlyTotal = monthlyTotal * 12;

        return {
            electricityEmission,
            petrolEmission,
            dieselEmission,
            lpgEmission,
            monthlyTotal,
            yearlyTotal
        };
    }

    function updateResult(id, value) {

        const element = getElement(id);

        if (element) {
            element.textContent = value;
        }
    }

    function displayResults(result) {

        updateResult(
            "electricityEmission",
            formatNumber(result.electricityEmission) + " kg"
        );

        updateResult(
            "petrolEmission",
            formatNumber(result.petrolEmission) + " kg"
        );

        updateResult(
            "dieselEmission",
            formatNumber(result.dieselEmission) + " kg"
        );

        updateResult(
            "lpgEmission",
            formatNumber(result.lpgEmission) + " kg"
        );

        updateResult(
            "totalMonthlyEmission",
            formatNumber(result.monthlyTotal) + " kg CO₂"
        );

        updateResult(
            "totalYearlyEmission",
            formatNumber(result.yearlyTotal) + " kg CO₂"
        );

        const resultBox = getElement("carbonResults");

        if (resultBox) {
            resultBox.hidden = false;

            resultBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }

    function handleCalculation(event) {

        event.preventDefault();

        try {

            const electricity =
                getElement("carbonElectricity")?.value;

            const petrol =
                getElement("carbonPetrol")?.value;

            const diesel =
                getElement("carbonDiesel")?.value;

            const lpg =
                getElement("carbonLpg")?.value;

            const result = calculateFootprint(
                electricity,
                petrol,
                diesel,
                lpg
            );

            displayResults(result);

        } catch (error) {

            alert(error.message);
        }
    }

    function initialize() {

        const form = getElement("carbonCalculatorForm");

        if (form) {
            form.addEventListener(
                "submit",
                handleCalculation
            );
        }

        console.log(
            "GREENCONNECT Carbon Calculator initialized."
        );
    }

    return {
        initialize,
        calculate: calculateFootprint,
        displayResults,
        emissionFactors: EMISSION_FACTORS
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenCarbonCalculator.initialize();
});

window.GREENCONNECT_CARBON = GreenCarbonCalculator;
