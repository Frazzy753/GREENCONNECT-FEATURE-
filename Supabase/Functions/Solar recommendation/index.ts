
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

function numberValue(value: unknown, fallback = 0): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Only POST requests are allowed." }, 405);
  }

  try {
    const body = await req.json();

    const monthlyBill = numberValue(body.monthlyBill, -1);
    const monthlyUnits = numberValue(body.monthlyUnits, -1);
    const roofAreaSqFt = numberValue(body.roofAreaSqFt, -1);
    const tariff = numberValue(body.tariff, 8);
    const budget = numberValue(body.budget, 0);
    const location = String(body.location || "India").slice(0, 100);

    if (
      monthlyBill < 0 ||
      monthlyUnits < -1 ||
      roofAreaSqFt < 0 ||
      tariff <= 0 ||
      budget < 0
    ) {
      return jsonResponse({
        error: "Please provide valid bill, units, roof area, tariff and budget values.",
      }, 400);
    }

    if (monthlyUnits < 0 && monthlyBill <= 0) {
      return jsonResponse({
        error: "Enter either monthly electricity units or monthly bill.",
      }, 400);
    }

    // Estimate electricity consumption when units are not provided.
    const consumption =
      monthlyUnits >= 0 ? monthlyUnits : monthlyBill / tariff;

    // Illustrative planning assumptions, not a live weather calculation.
    const generationPerKW = 120; // units per month per kW
    const roofAreaPerKW = 110; // square feet per kW
    const panelWattage = 550;
    const estimatedCostPerKW = 65000;

    // Aim to offset approximately 90% of monthly consumption.
    const demandCapacity = (consumption * 0.9) / generationPerKW;

    // Limit system size according to usable roof area.
    const roofCapacity = roofAreaSqFt / roofAreaPerKW;

    // Limit system size according to the user's budget.
    const budgetCapacity =
      budget > 0 ? budget / estimatedCostPerKW : Infinity;

    const recommendedKW = Math.max(
      0,
      Math.min(demandCapacity, roofCapacity, budgetCapacity, 20)
    );

    const monthlyGeneration = recommendedKW * generationPerKW;
    const annualGeneration = monthlyGeneration * 12;

    const estimatedPanels = Math.ceil(
      (recommendedKW * 1000) / panelWattage
    );

    const requiredRoofArea = recommendedKW * roofAreaPerKW;

    const estimatedCost = recommendedKW * estimatedCostPerKW;

    const monthlySavings =
      Math.min(monthlyGeneration, consumption) * tariff;

    const annualSavings = monthlySavings * 12;

    const paybackYears =
      annualSavings > 0 ? estimatedCost / annualSavings : null;

    let systemCategory = "No suitable system";

    if (recommendedKW > 0 && recommendedKW <= 2) {
      systemCategory = "Small Residential Solar";
    } else if (recommendedKW <= 5 && recommendedKW > 2) {
      systemCategory = "Medium Residential Solar";
    } else if (recommendedKW > 5) {
      systemCategory = "Large Rooftop Solar";
    }

    const recommendations: string[] = [];

    if (roofCapacity < demandCapacity) {
      recommendations.push(
        "Your available roof area limits the recommended solar capacity."
      );
    }

    if (budget > 0 && budgetCapacity < demandCapacity) {
      recommendations.push(
        "Your budget limits the recommended solar capacity."
      );
    }

    if (recommendedKW === 0) {
      recommendations.push(
        "Increase your available roof area or budget, or review your input values."
      );
    } else {
      recommendations.push(
        "Choose an MNRE-compliant system and a registered vendor where required."
      );
      recommendations.push(
        "Check roof strength, shade, orientation and local DISCOM requirements before installation."
      );
    }

    return jsonResponse({
      success: true,
      project: "GREENCONNECT",
      feature: "Solar Recommendation Engine",
      location,

      input: {
        monthlyBill,
        monthlyUnits: Math.round(consumption),
        roofAreaSqFt,
        tariff,
        budget,
      },

      recommendation: {
        systemCategory,
        capacityKW: Number(recommendedKW.toFixed(2)),
        estimatedPanels,
        panelWattage,
        requiredRoofAreaSqFt: Number(requiredRoofArea.toFixed(1)),
        estimatedMonthlyGeneration: Number(monthlyGeneration.toFixed(1)),
        estimatedAnnualGeneration: Number(annualGeneration.toFixed(1)),
      },

      financialEstimate: {
        estimatedInstallationCost: Math.round(estimatedCost),
        estimatedMonthlySavings: Math.round(monthlySavings),
        estimatedAnnualSavings: Math.round(annualSavings),
        estimatedPaybackYears:
          paybackYears === null ? null : Number(paybackYears.toFixed(1)),
        subsidyIncluded: false,
      },

      recommendations,

      assumptions: {
        monthlyGenerationPerKW: generationPerKW,
        roofAreaSqFtPerKW: roofAreaPerKW,
        estimatedCostPerKW,
        note:
          "Illustrative estimates only. Actual generation, installation costs, savings and payback depend on location, weather, equipment, shading, tariff and DISCOM rules. Government subsidy is not included.",
      },
    });
  } catch {
    return jsonResponse({
      error: "Unable to calculate solar recommendation. Check your request data.",
    }, 500);
  }
});
