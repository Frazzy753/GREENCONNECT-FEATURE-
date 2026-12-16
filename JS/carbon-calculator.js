/* ==========================================================
   GREENCONNECT 3.0
   CARBON FOOTPRINT CALCULATOR
   Emission Estimation | Results | Frontend Integration
========================================================== */

"use strict";

const GreenCarbonCalculator = (() => {

    /* ======================================================
       01. EMISSION FACTORS
    ====================================================== */

    // Illustrative emission factors.
    // Replace with verified regional factors for production use.

    const EMISSION_FACTORS = {
        electricity: 0.716, // kg CO2 per kWh
        petrol: 2.31,       // kg CO2 per litre
        diesel: 2.68,       // kg CO2 per litre
        lpg: 3.0            // kg CO2 per kg LPG
    };


    /* ======================================================
       02. DOM SELECTOR
    ====================================================== */

    const getElement = id => document.getElementById(id);


    /* ======================================================
       03. NUMBER FORMATTER
    ====================================================== */

    const formatNumber = (value, decimals = 2) => {

        return Number(value).toFixed(decimals);

    };


    /* ======================================================
       04. CARBON FOOTPRINT ENGINE
    ====================================================== */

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
                "Please enter valid non-negative consumption values."
            );

        }


        const [
            electricityUsage,
            petrolUsage,
            dieselUsage,
            lpgUsage
        ] = values;


        // Calculate individual emissions.

        const electricityEmission =
            electricityUsage * EMISSION_FACTORS.electricity;

        const petrolEmission =
            petrolUsage * EMISSION_FACTORS.petrol;

        const dieselEmission =
            dieselUsage * EMISSION_FACTORS.diesel;

        const lpgEmission =
            lpgUsage * EMISSION_FACTORS.lpg;


        // Calculate monthly total.

        const monthlyTotal =
            electricityEmission +
            petrolEmission +
            dieselEmission +
            lpgEmission;


        // Estimate yearly emissions.

        const yearlyTotal = monthlyTotal * 12;


        // Find the largest emission source.

        const emissionBreakdown = {
            electricity: electricityEmission,
            petrol: petrolEmission,
            diesel: dieselEmission,
            lpg: lpgEmission
        };

        const largestSource = Object.entries(
            emissionBreakdown
        ).sort((a, b) => b[1] - a[1])[0];


        return {

            electricityEmission,

            petrolEmission,

            dieselEmission,

            lpgEmission,

            monthlyTotal,

            yearlyTotal,

            largestSource: largestSource[1] > 0
                ? largestSource[0]
                : "none"

        };

    }


    /* ======================================================
       05. UPDATE HTML RESULTS
    ====================================================== */

    function updateResult(id, value) {

        const element = getElement(id);

        if (element) {

            element.textContent = value;

        }

    }


    /* ======================================================
       06. DISPLAY RESULTS
    ====================================================== */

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

        updateResult(
            "largestEmissionSource",
            result.largestSource === "none"
                ? "No emissions"
                : result.largestSource.toUpperCase()
        );


        // Show results.

        const resultBox = getElement("carbonResults");

        if (resultBox) {

            resultBox.hidden = false;

            resultBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }


        // Hide initial placeholder.

        const placeholder = getElement("carbonPlaceholder");

        if (placeholder) {

            placeholder.hidden = true;

        }

    }


    /* ======================================================
       07. ERROR HANDLING
    ====================================================== */

    function showError(message) {

        const errorBox = getElement("carbonError");

        if (errorBox) {

            errorBox.textContent = message;
            errorBox.hidden = false;

        } else {

            alert(message);

        }

    }


    function clearError() {

        const errorBox = getElement("carbonError");

        if (errorBox) {

            errorBox.textContent = "";
            errorBox.hidden = true;

        }

    }


    /* ======================================================
       08. HANDLE FORM SUBMISSION
    ====================================================== */

    function handleCalculation(event) {

        event.preventDefault();

        clearError();

        try {

            const electricity =
                getElement("carbonElectricity")?.value ?? 0;

            const petrol =
                getElement("carbonPetrol")?.value ?? 0;

            const diesel =
                getElement("carbonDiesel")?.value ?? 0;

            const lpg =
                getElement("carbonLpg")?.value ?? 0;


            const result = calculateFootprint(
                electricity,
                petrol,
                diesel,
                lpg
            );


            displayResults(result);


            console.log(
                "GREENCONNECT Carbon Footprint:",
                result
            );

        } catch (error) {

            showError(error.message);

        }

    }


    /* ======================================================
       09. RESET CALCULATOR
    ====================================================== */

    function resetCalculator() {

        const form = getElement("carbonCalculatorForm");

        if (form) {

            form.reset();

        }


        const resultBox = getElement("carbonResults");

        if (resultBox) {

            resultBox.hidden = true;

        }


        const placeholder = getElement("carbonPlaceholder");

        if (placeholder) {

            placeholder.hidden = false;

        }


        clearError();

    }


    /* ======================================================
       10. INITIALIZE CALCULATOR
    ====================================================== */

    function initialize() {

        const form = getElement("carbonCalculatorForm");

        if (form) {

            form.addEventListener(
                "submit",
                handleCalculation
            );

        }


        const resetButton = getElement("resetCarbonCalculator");

        if (resetButton) {

            resetButton.addEventListener(
                "click",
                resetCalculator
            );

        }


        // Initial page state.

        const resultBox = getElement("carbonResults");

        if (resultBox) {

            resultBox.hidden = true;

        }


        clearError();


        console.log(
            "GREENCONNECT Carbon Calculator initialized successfully."
        );

    }


    /* ======================================================
       11. PUBLIC FUNCTIONS
    ====================================================== */

    return {

        initialize,

        calculate: calculateFootprint,

        displayResults,

        reset: resetCalculator,

        emissionFactors: EMISSION_FACTORS

    };

})();


/* ==========================================================
   12. PAGE INITIALIZATION
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    GreenCarbonCalculator.initialize
);


/* ==========================================================
   13. GLOBAL PROJECT CONNECTION
========================================================== */

window.GREENCONNECT_CARBON = GreenCarbonCalculator;
