
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface PredictionRequest {
  dailyGeneration: number;
  dailyConsumption: number;
  solarCapacity: number;
  sunlightHours: number;
}

function predictEnergy(data: PredictionRequest) {
  const {
    dailyGeneration,
    dailyConsumption,
    solarCapacity,
    sunlightHours,
  } = data;

  const generation = Math.max(
    0,
    dailyGeneration * 0.7 +
      solarCapacity * sunlightHours * 0.3
  );

  const consumption = Math.max(0, dailyConsumption);

  const surplus = Math.max(0, generation - consumption);
  const deficit = Math.max(0, consumption - generation);

  const balance =
    generation > consumption
      ? "surplus"
      : generation < consumption
      ? "deficit"
      : "balanced";

  const recommendations: string[] = [];

  if (deficit > 0) {
    recommendations.push(
      "Consider shifting high-energy activities to daylight hours."
    );
  }

  if (surplus > 0) {
    recommendations.push(
      "Consider storing surplus energy in a suitable battery system."
    );
  }

  if (sunlightHours < 4) {
    recommendations.push(
      "Lower sunlight hours may reduce solar generation."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Your estimated energy generation and consumption are balanced."
    );
  }

  return {
    predictedGeneration: Number(generation.toFixed(2)),
    predictedConsumption: Number(consumption.toFixed(2)),
    surplus: Number(surplus.toFixed(2)),
    deficit: Number(deficit.toFixed(2)),
    balance,
    recommendations,
    predictionType: "rule_based_estimate",
    disclaimer:
      "Educational estimate only. This is not a trained ML model or live energy forecast.",
  };
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }

  try {
    const data: PredictionRequest = await req.json();

    const values = [
      data.dailyGeneration,
      data.dailyConsumption,
      data.solarCapacity,
      data.sunlightHours,
    ];

    if (
      !values.every(
        (value) =>
          typeof value === "number" &&
          Number.isFinite(value) &&
          value >= 0
      )
    ) {
      return new Response(
        JSON.stringify({
          error: "All inputs must be valid non-negative numbers.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const result = predictEnergy(data);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid request body." }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
