
/* ==========================================================
   GREENCONNECT 3.0
   RENEWABLE ENERGY AWARENESS SYSTEM
========================================================== */

"use strict";

const GreenAwareness = (() => {

    const energySources = [
        {
            id: "solar",
            name: "Solar Energy",
            icon: "☀️",
            category: "solar",
            description:
                "Solar energy uses sunlight to generate clean electricity through photovoltaic panels.",
            benefits: [
                "Reduces electricity bills",
                "Renewable and sustainable",
                "Low operating costs",
                "Suitable for rooftops"
            ],
            applications:
                "Homes, schools, industries and solar farms."
        },
        {
            id: "wind",
            name: "Wind Energy",
            icon: "🌬️",
            category: "wind",
            description:
                "Wind energy converts the movement of air into electricity using wind turbines.",
            benefits: [
                "Clean electricity generation",
                "No fuel required",
                "Reduces carbon emissions",
                "Useful in windy locations"
            ],
            applications:
                "Wind farms, coastal regions and open landscapes."
        },
        {
            id: "hydro",
            name: "Hydropower",
            icon: "💧",
            category: "hydro",
            description:
                "Hydropower generates electricity using the energy of flowing or falling water.",
            benefits: [
                "Reliable electricity generation",
                "Renewable energy source",
                "Can support grid stability",
                "Long operating life"
            ],
            applications:
                "Dams, rivers and small hydroelectric plants."
        },
        {
            id: "biomass",
            name: "Biomass Energy",
            icon: "🌱",
            category: "biomass",
            description:
                "Biomass energy uses organic materials such as agricultural waste and plant matter to produce useful energy.",
            benefits: [
                "Uses agricultural waste",
                "Supports waste management",
                "Can produce biogas",
                "Creates rural opportunities"
            ],
            applications:
                "Biogas plants, industries and rural communities."
        }
    ];

    const getElement = id => document.getElementById(id);

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function renderSources() {
        const container = getElement("energySources");

        if (!container) return;

        container.innerHTML = energySources.map(source => `
            <article class="card awareness-card"
                data-energy-source="${source.id}">

                <div class="awareness-icon">
                    ${source.icon}
                </div>

                <h3>${escapeHTML(source.name)}</h3>

                <p>${escapeHTML(source.description)}</p>

                <button
                    type="button"
                    class="btn btn-primary"
                    data-learn-more="${source.id}">
                    Learn More
                </button>

            </article>
        `).join("");
    }

    function showSourceDetails(sourceId) {
        const source = energySources.find(item =>
            item.id === sourceId
        );

        if (!source) return;

        const details = getElement("energySourceDetails");

        if (!details) {
            alert(
                source.name + "\n\n" +
                source.description + "\n\n" +
                "Applications: " + source.applications
            );
            return;
        }

        details.innerHTML = `
            <div class="source-details-content">

                <h2>${source.icon} ${escapeHTML(source.name)}</h2>

                <p>${escapeHTML(source.description)}</p>

                <h3>Key Benefits</h3>

                <ul>
                    ${source.benefits.map(benefit =>
                        `<li>${escapeHTML(benefit)}</li>`
                    ).join("")}
                </ul>

                <h3>Applications</h3>

                <p>${escapeHTML(source.applications)}</p>

            </div>
        `;

        details.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    function filterSources(category) {
        const cards = document.querySelectorAll(
            "[data-energy-source]"
        );

        cards.forEach(card => {
            const matches =
                category === "all" ||
                card.dataset.energySource === category;

            card.hidden = !matches;
        });
    }

    function handleSourceClick(event) {
        const button = event.target.closest("[data-learn-more]");

        if (!button) return;

        showSourceDetails(button.dataset.learnMore);
    }

    function handleFilterClick(event) {
        const button = event.target.closest("[data-energy-filter]");

        if (!button) return;

        filterSources(button.dataset.energyFilter);

        document.querySelectorAll("[data-energy-filter]")
            .forEach(item => {
                item.classList.toggle(
                    "active",
                    item === button
                );
            });
    }

    function initialize() {
        const container = getElement("energySources");

        if (container) {
            container.addEventListener(
                "click",
                handleSourceClick
            );
        }

        document.addEventListener(
            "click",
            handleFilterClick
        );

        renderSources();

        console.log("GREENCONNECT Awareness initialized.");
    }

    return {
        initialize,
        renderSources,
        filterSources,
        showSourceDetails,
        energySources
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenAwareness.initialize();
});

window.GREENCONNECT_AWARENESS = GreenAwareness;
