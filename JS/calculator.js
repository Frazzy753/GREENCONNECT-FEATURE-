
/* ==========================================================
   GREENCONNECT 3.0
   SOLAR ENERGY CALCULATOR
========================================================== */

"use strict";

const GreenSolarCalculator = (() => {

    const CONFIG = {
        panelCapacityKW: 0.55,
        monthlyGenerationPerKW: 120,
        costPerKW: 60000,
        electricityUnitRate: 7,
        installationCost: 10000,
        systemEfficiency: 0.85
    };

    const getElement = id => document.getElementById(id);

    const formatCurrency = amount => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    };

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
                "Enter valid positive values in all fields."
            );
        }

        // Estimate monthly electricity consumption.
        const monthlyConsumption = monthlyBill / unitRate;

        // Estimate required solar system capacity.
        const requiredCapacity =
            monthlyConsumption /
            (
                CONFIG.monthlyGenerationPerKW *
                CONFIG.systemEfficiency
            );

        // Estimate usable roof area at 10 square metres per kW.
        const roofCapacity = roofArea / 10;

        // Final system capacity cannot exceed roof capacity.
        const systemCapacity = Math.min(
            requiredCapacity,
            roofCapacity
        );

        // Estimate number of solar panels.
        const panelCount = Math.ceil(
            systemCapacity / CONFIG.panelCapacityKW
        );

        // Calculate actual installed capacity.
        const installedCapacity =
            panelCount * CONFIG.panelCapacityKW;

        // Estimate monthly generation.
        const monthlyGeneration =
            installedCapacity *
            CONFIG.monthlyGenerationPerKW *
            CONFIG.systemEfficiency;

        // Estimate monthly savings.
        const monthlySavings = Math.min(
            monthlyBill,
            monthlyGeneration * unitRate
        );

        // Estimate system cost.
        const installationPrice =
            installedCapacity * CONFIG.costPerKW +
            CONFIG.installationCost;

        // Estimate simple payback period.
        const paybackMonths =
            monthlySavings > 0
                ? installationPrice / monthlySavings
                : 0;

        return {
            monthlyConsumption:
                Number(monthlyConsumption.toFixed(1)),

            systemCapacity:
                Number(installedCapacity.toFixed(2)),

            panelCount,

            monthlyGeneration:
                Number(monthlyGeneration.toFixed(1)),

            monthlySavings:
                Number(monthlySavings.toFixed(0)),

            yearlySavings:
                Number((monthlySavings * 12).toFixed(0)),

            installationPrice:
                Number(installationPrice.toFixed(0)),

            paybackYears:
                Number((paybackMonths / 12).toFixed(1)),

            roofLimitReached:
                roofCapacity < requiredCapacity
        };
    }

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

        const warning = getElement("solarWarning");

        if (warning) {
            warning.textContent = result.roofLimitReached
                ? "Your roof area may limit the recommended solar system size."
                : "";
        }

        const resultBox = getElement("solarResults");

        if (resultBox) {
            resultBox.hidden = false;
            resultBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }

    function updateResult(id, value) {
        const element = getElement(id);

        if (element) {
            element.textContent = value;
        }
    }

    function handleCalculation(event) {
        event.preventDefault();

        try {
            const monthlyBill = getElement("monthlyBill")?.value;
            const roofArea = getElement("roofArea")?.value;
            const unitRate =
                getElement("unitRate")?.value || CONFIG.electricityUnitRate;

            const result = calculateSolar(
                monthlyBill,
                roofArea,
                unitRate
            );

            displayResults(result);

        } catch (error) {
            alert(error.message);
        }
    }

    function initialize() {

        const form = getElement("solarCalculatorForm");

        if (form) {
            form.addEventListener(
                "submit",
                handleCalculation
            );
        }

        console.log("GREENCONNECT Solar Calculator initialized.");
    }

    return {
        initialize,
        calculate: calculateSolar,
        displayResults
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenSolarCalculator.initialize();
});

window.GREENCONNECT_SOLAR = GreenSolarCalculator;
