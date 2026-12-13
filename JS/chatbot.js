
/* ==========================================================
   GREENCONNECT 3.0
   RENEWABLE ENERGY AI CHATBOT
========================================================== */

"use strict";

const GreenChatbot = (() => {

    const knowledgeBase = [
        {
            keywords: ["solar", "sunlight", "sun"],
            answer:
                "Solar energy converts sunlight into electricity using solar panels. It is a clean and renewable energy source."
        },
        {
            keywords: ["wind", "turbine"],
            answer:
                "Wind energy uses wind turbines to convert moving air into electricity. Wind farms are usually built in windy locations."
        },
        {
            keywords: ["hydro", "water"],
            answer:
                "Hydropower generates electricity using flowing or falling water. It is commonly produced in hydroelectric plants."
        },
        {
            keywords: ["biomass", "biogas"],
            answer:
                "Biomass energy uses organic materials such as agricultural waste. Biogas can be produced from biodegradable waste."
        },
        {
            keywords: ["carbon", "emission", "co2"],
            answer:
                "Carbon emissions are greenhouse gases released through activities such as burning fossil fuels. Renewable energy can help reduce them."
        },
        {
            keywords: ["save", "saving", "electricity", "energy"],
            answer:
                "Save electricity by switching off unused appliances, using LED lights, choosing efficient devices and making good use of natural light."
        },
        {
            keywords: ["solar panel", "installation"],
            answer:
                "Solar panel installation depends on your electricity usage, available roof space, sunlight, equipment and local regulations."
        },
        {
            keywords: ["renewable", "green energy"],
            answer:
                "Renewable energy comes from naturally replenished sources such as sunlight, wind, water and biomass."
        },
        {
            keywords: ["government", "scheme", "subsidy"],
            answer:
                "India offers renewable-energy support programmes. Check official government portals for current eligibility, benefits and application details."
        },
        {
            keywords: ["hello", "hi", "hey"],
            answer:
                "Hello! Welcome to GREENCONNECT. Ask me anything about renewable energy and sustainable living."
        },
        {
            keywords: ["thank", "thanks"],
            answer:
                "You're welcome! Let's work together for a greener future."
        }
    ];

    const fallbackResponse =
        "I am still learning about that topic. Try asking me about solar energy, wind energy, hydropower, biomass or energy conservation.";

    function getResponse(message) {

        const text = String(message || "")
            .toLowerCase()
            .trim();

        if (!text) {
            return "Please enter a question.";
        }

        const matchedItem = knowledgeBase.find(item =>
            item.keywords.some(keyword =>
                text.includes(keyword)
            )
        );

        return matchedItem
            ? matchedItem.answer
            : fallbackResponse;
    }

    function createMessage(message, sender) {

        const messageElement = document.createElement("div");

        messageElement.className =
            sender === "user"
                ? "chat-message user-message"
                : "chat-message bot-message";

        const textElement = document.createElement("p");

        // Use textContent to prevent HTML injection.
        textElement.textContent = message;

        messageElement.appendChild(textElement);

        return messageElement;
    }

    function sendMessage() {

        const input = document.getElementById(
            "chatbotInput"
        );

        const messages = document.getElementById(
            "chatbotMessages"
        );

        if (!input || !messages) return;

        const message = input.value.trim();

        if (!message) return;

        messages.appendChild(
            createMessage(message, "user")
        );

        input.value = "";

        const response = getResponse(message);

        messages.appendChild(
            createMessage(response, "bot")
        );

        messages.scrollTop = messages.scrollHeight;
    }

    function handleKeyPress(event) {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();
            sendMessage();
        }
    }

    function toggleChatbot() {

        const chatbot = document.getElementById(
            "chatbotWindow"
        );

        if (!chatbot) return;

        const isHidden =
            getComputedStyle(chatbot).display === "none";

        chatbot.style.display =
            isHidden ? "flex" : "none";
    }

    function initialize() {

        const sendButton = document.getElementById(
            "chatbotSend"
        );

        const input = document.getElementById(
            "chatbotInput"
        );

        const toggleButton = document.getElementById(
            "chatbotToggle"
        );

        if (sendButton) {
            sendButton.addEventListener(
                "click",
                sendMessage
            );
        }

        if (input) {
            input.addEventListener(
                "keydown",
                handleKeyPress
            );
        }

        if (toggleButton) {
            toggleButton.addEventListener(
                "click",
                toggleChatbot
            );
        }

        console.log("GREENCONNECT Chatbot initialized.");
    }

    return {
        initialize,
        getResponse,
        sendMessage,
        toggleChatbot
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenChatbot.initialize();
});

window.GREENCONNECT_CHATBOT = GreenChatbot;
