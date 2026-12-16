/* ==========================================================
   GREENCONNECT 3.0
   SOLAR ENERGY CALCULATOR
   Frontend Integration | Solar Estimation | Results
========================================================== */

"use strict";

const GreenSolarCalculator = (() => {

    /* ======================================================
       01. CONFIGURATION
    ====================================================== */

    const CONFIG = {
        panelCapacityKW: 0.55,
        monthlyGenerationPerKW: 120,
        costPerKW: 60000,
        electricityUnitRate: 7,
        installationCost: 10000,
        systemEfficiency: 0.85,
        roofAreaPerKW: 10
    };


    /* ======================================================
       02. DOM ELEMENT SELECTOR
    ====================================================== */

    const getElement = id => document.getElementById(id);


    /* ======================================================
       03. CURRENCY FORMATTER
    ====================================================== */

    const formatCurrency = amount => {

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);

    };


    /* ======================================================
       04. NUMBER FORMATTER
    ====================================================== */

    const formatNumber = (value, decimals = 1) => {

        return Number(value).toFixed(decimals);

    };


    /* ======================================================
       05. SOLAR CALCULATION ENGINE
    ====================================================== */

    function calculateSolar(monthlyBill, roofArea, unitRate) {

        monthlyBill = Number(monthlyBill);
        roofArea = Number(roofArea);
        unitRate = Number(unitRate);

        if (
            !Number.isFinite(monthlyBill) ||
            !Number.isFinite(roofArea) ||
            !Number.isFinite(unitRate) ||
            monthlyBill <= 0 ||
            roofArea <= 0 ||
            unitRate <= 0
        ) {

            throw new Error(
                "Please enter valid positive values in all fields."
            );

        }


        // Calculate monthly electricity consumption.

        const monthlyConsumption =
            monthlyBill / unitRate;


        // Calculate required solar system capacity.

        const requiredCapacity =
            monthlyConsumption /
            (
                CONFIG.monthlyGenerationPerKW *
                CONFIG.systemEfficiency
            );


        // Calculate maximum roof capacity.

        const roofCapacity =
            roofArea / CONFIG.roofAreaPerKW;


        // System capacity cannot exceed roof capacity.

        const availableCapacity = Math.min(
            requiredCapacity,
            roofCapacity
        );


        // Calculate the number of complete solar panels.

        const panelCount = Math.floor(
            availableCapacity / CONFIG.panelCapacityKW
        );


        if (panelCount < 1) {

            throw new Error(
                "Available roof area is too small for one estimated solar panel."
            );

        }


        // Calculate installed capacity.

        const installedCapacity =
            panelCount * CONFIG.panelCapacityKW;


        // Calculate monthly solar generation.

        const monthlyGeneration =
            installedCapacity *
            CONFIG.monthlyGenerationPerKW *
            CONFIG.systemEfficiency;


        // Calculate estimated monthly savings.

        const monthlySavings = Math.min(
            monthlyBill,
            monthlyGeneration * unitRate
        );


        // Calculate estimated installation cost.

        const installationPrice =
            installedCapacity * CONFIG.costPerKW +
            CONFIG.installationCost;


        // Calculate estimated payback period.

        const paybackMonths =
            monthlySavings > 0
                ? installationPrice / monthlySavings
                : 0;


        // Return calculation results.

        return {

            monthlyConsumption:
                Number(formatNumber(monthlyConsumption, 1)),

            systemCapacity:
                Number(formatNumber(installedCapacity, 2)),

            panelCount,

            monthlyGeneration:
                Number(formatNumber(monthlyGeneration, 1)),

            monthlySavings:
                Math.round(monthlySavings),

            yearlySavings:
                Math.round(monthlySavings * 12),

            installationPrice:
                Math.round(installationPrice),

            paybackYears:
                Number(formatNumber(paybackMonths / 12, 1)),

            roofLimitReached:
                roofCapacity < requiredCapacity

        };

    }


    /* ======================================================
       06. UPDATE RESULT ELEMENTS
    ====================================================== */

    function updateResult(id, value) {

        const element = getElement(id);

        if (element) {

            element.textContent = value;

        }

    }


    /* ======================================================
       07. DISPLAY CALCULATION RESULTS
    ====================================================== */

    function displayResults(result) {

        updateResult(
            "solarPanels",
            result.panelCount + " Panels"
        );

        updateResult(
            "solarCapacity",
            result.systemCapacity + " kW"
        );

        updateResult(
            "solarGeneration",
            result.monthlyGeneration + " kWh/month"
        );

        updateResult(
            "solarSavings",
            formatCurrency(result.monthlySavings) + "/month"
        );

        updateResult(
            "solarYearlySavings",
            formatCurrency(result.yearlySavings)
        );

        updateResult(
            "solarInstallationCost",
            formatCurrency(result.installationPrice)
        );

        updateResult(
            "solarPayback",
            result.paybackYears + " Years"
        );


        // Display roof warning.

        const warning = getElement("solarWarning");

        if (warning) {

            warning.textContent = result.roofLimitReached
                ? "Your roof area limits the recommended solar system size. A site assessment is recommended."
                : "Your roof area is sufficient for this estimated system.";

        }


        // Show results section.

        const resultBox = getElement("solarResults");

        if (resultBox) {

            resultBox.hidden = false;

            resultBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }

    }


    /* ======================================================
       08. ERROR HANDLING
    ====================================================== */

    function showError(message) {

        const errorBox = getElement("solarError");

        if (errorBox) {

            errorBox.textContent = message;
            errorBox.hidden = false;

        } else {

            alert(message);

        }

    }


    function clearError() {

        const errorBox = getElement("solarError");

        if (errorBox) {

            errorBox.textContent = "";
            errorBox.hidden = true;

        }

    }


    /* ======================================================
       09. HANDLE CALCULATOR FORM
    ====================================================== */

    function handleCalculation(event) {

        event.preventDefault();

        clearError();

        try {

            const monthlyBill =
                getElement("monthlyBill")?.value;

            const roofArea =
                getElement("roofArea")?.value;

            const unitRate =
                getElement("unitRate")?.value ||
                CONFIG.electricityUnitRate;


            const result = calculateSolar(
                monthlyBill,
                roofArea,
                unitRate
            );


            displayResults(result);


            console.log(
                "GREENCONNECT Solar Calculation:",
                result
            );

        } catch (error) {

            showError(error.message);

        }

    }


    /* ======================================================
       10. RESET CALCULATOR
    ====================================================== */

    function resetCalculator() {

        const form = getElement("solarCalculatorForm");

        if (form) {

            form.reset();

        }

        const resultBox = getElement("solarResults");

        if (resultBox) {

            resultBox.hidden = true;

        }

        const warning = getElement("solarWarning");

        if (warning) {

            warning.textContent = "";

        }

        clearError();

    }


    /* ======================================================
       11. INITIALIZE CALCULATOR
    ====================================================== */

    function initialize() {

        const form = getElement("solarCalculatorForm");

        if (form) {

            form.addEventListener(
                "submit",
                handleCalculation
            );

        }


        const resetButton = getElement("resetSolarCalculator");

        if (resetButton) {

            resetButton.addEventListener(
                "click",
                resetCalculator
            );

        }


        // Hide results and errors on initial page load.

        const resultBox = getElement("solarResults");

        if (resultBox) {

            resultBox.hidden = true;

        }

        clearError();


        console.log(
            "GREENCONNECT Solar Calculator initialized successfully."
        );

    }


    /* ======================================================
       12. PUBLIC FUNCTIONS
    ====================================================== */

    return {

        initialize,

        calculate: calculateSolar,

        displayResults,

        reset: resetCalculator

    };

})();


/* ==========================================================
   13. PAGE INITIALIZATION
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    GreenSolarCalculator.initialize
);


/* ==========================================================
   14. GLOBAL PROJECT CONNECTION
========================================================== */

window.GREENCONNECT_SOLAR = GreenSolarCalculator;
