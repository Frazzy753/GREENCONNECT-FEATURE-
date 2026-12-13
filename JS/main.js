
/* ==========================================================
   GREENCONNECT 3.0
   MAIN JAVASCRIPT
   Navigation | Animations | Scroll | Chatbot | UI
========================================================== */

"use strict";


/* ==========================================================
   01. DOM ELEMENT SELECTOR
========================================================== */

const select = (selector, parent = document) => {
    return parent.querySelector(selector);
};

const selectAll = (selector, parent = document) => {
    return [...parent.querySelectorAll(selector)];
};


/* ==========================================================
   02. PAGE LOADER
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const loader = select(".page-loader");

    if (loader) {
        window.addEventListener("load", () => {
            loader.classList.add("loader-hidden");

            setTimeout(() => {
                loader.style.display = "none";
            }, 600);
        });

        // Fallback if the load event has already happened.
        if (document.readyState === "complete") {
            loader.classList.add("loader-hidden");

            setTimeout(() => {
                loader.style.display = "none";
            }, 600);
        }
    }

});


/* ==========================================================
   03. MOBILE NAVIGATION
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = select("#menuToggle");
    const navigation = select("#navigation");

    if (!menuToggle || !navigation) return;

    menuToggle.addEventListener("click", () => {

        const isOpen = navigation.classList.toggle("active");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });

    // Close menu when a navigation link is clicked.
    selectAll(".nav-link", navigation).forEach(link => {

        link.addEventListener("click", () => {

            navigation.classList.remove("active");
            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });

    // Close menu when clicking outside it.
    document.addEventListener("click", event => {

        const clickedInside =
            navigation.contains(event.target) ||
            menuToggle.contains(event.target);

        if (!clickedInside) {

            navigation.classList.remove("active");
            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });

});


/* ==========================================================
   04. HEADER SCROLL EFFECT
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const header = select(".header");

    if (!header) return;

    const updateHeader = () => {

        if (window.scrollY > 40) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }

    };

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    updateHeader();

});


/* ==========================================================
   05. ACTIVE NAVIGATION LINK
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const sections = selectAll("main section[id]");
    const navLinks = selectAll(".nav-link");

    if (!sections.length || !navLinks.length) return;

    const updateActiveLink = () => {

        let currentSection = "";

        sections.forEach(section => {

            const sectionTop = section.offsetTop - 150;

            if (window.scrollY >= sectionTop) {
                currentSection = section.getAttribute("id");
            }

        });

        navLinks.forEach(link => {

            link.classList.remove("active");

            const href = link.getAttribute("href");

            if (href === `#${currentSection}`) {
                link.classList.add("active");
            }

        });

    };

    window.addEventListener("scroll", updateActiveLink, {
        passive: true
    });

    updateActiveLink();

});


/* ==========================================================
   06. SMOOTH SCROLLING
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    selectAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = select(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });

});


/* ==========================================================
   07. SCROLL REVEAL ANIMATION
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const revealElements = selectAll(
        ".platform-card, .workflow-card, .highlight-item, .about-content"
    );

    if (!revealElements.length) return;

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach(element => {
            element.classList.add("revealed");
        });
        return;
    }

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("revealed");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {

        element.classList.add("reveal");
        observer.observe(element);

    });

});


/* ==========================================================
   08. COUNTER ANIMATION
========================================================== */

function animateCounter(element) {

    const target = Number(element.dataset.count);

    if (!Number.isFinite(target)) return;

    const duration = 1600;
    const startTime = performance.now();

    function updateCounter(currentTime) {

        const progress = Math.min(
            (currentTime - startTime) / duration,
            1
        );

        const easedProgress = 1 - Math.pow(1 - progress, 3);

        const currentValue = Math.floor(
            target * easedProgress
        );

        element.textContent =
            currentValue.toLocaleString("en-IN");

        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }

    }

    requestAnimationFrame(updateCounter);

}


document.addEventListener("DOMContentLoaded", () => {

    const counters = selectAll("[data-count]");

    if (!counters.length) return;

    if (!("IntersectionObserver" in window)) {
        counters.forEach(animateCounter);
        return;
    }

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                animateCounter(entry.target);

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.5
    });

    counters.forEach(counter => {
        observer.observe(counter);
    });

});


/* ==========================================================
   09. BACK TO TOP BUTTON
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const backToTop = select("#backToTop");

    if (!backToTop) return;

    window.addEventListener("scroll", () => {

        if (window.scrollY > 400) {
            backToTop.classList.add("visible");
        } else {
            backToTop.classList.remove("visible");
        }

    }, {
        passive: true
    });

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});


/* ==========================================================
   10. CHATBOT LAUNCHER
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const chatbotLauncher = select("#chatbotLauncher");

    if (!chatbotLauncher) return;

    chatbotLauncher.addEventListener("click", () => {

        // Chatbot interface will be connected in chatbot.js.
        const chatbotWindow = select("#chatbotWindow");

        if (chatbotWindow) {

            chatbotWindow.classList.toggle("active");

        } else {

            showNotification(
                "GREENCONNECT AI Assistant",
                "The AI chatbot interface will be available after its setup."
            );

        }

    });

});


/* ==========================================================
   11. NOTIFICATION SYSTEM
========================================================== */

function showNotification(title, message, type = "success") {

    let container = select("#gcNotificationContainer");

    if (!container) {

        container = document.createElement("div");

        container.id = "gcNotificationContainer";

        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 99999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            width: min(340px, calc(100% - 40px));
        `;

        document.body.appendChild(container);

    }

    const notification = document.createElement("div");

    notification.className = "gc-toast";

    const colors = {
        success: "#20a464",
        error: "#e05b55",
        warning: "#e8a32b",
        info: "#3185cf"
    };

    notification.style.cssText = `
        padding: 16px;
        background: white;
        border-left: 4px solid ${colors[type] || colors.info};
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.13);
        animation: gcToastIn 0.3s ease;
        color: #173b2b;
    `;

    const heading = document.createElement("strong");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;

    description.style.cssText = `
        margin-top: 5px;
        font-size: 12px;
        line-height: 1.6;
        color: #718477;
    `;

    notification.appendChild(heading);
    notification.appendChild(description);

    container.appendChild(notification);

    setTimeout(() => {

        notification.style.opacity = "0";
        notification.style.transform = "translateX(20px)";
        notification.style.transition = "all 0.3s ease";

        setTimeout(() => {
            notification.remove();
        }, 300);

    }, 3500);

}


/* ==========================================================
   12. CURRENT YEAR IN FOOTER
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const yearElements = selectAll("[data-current-year]");

    yearElements.forEach(element => {
        element.textContent = new Date().getFullYear();
    });

});


/* ==========================================================
   13. IMAGE ERROR HANDLING
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    selectAll("img").forEach(image => {

        image.addEventListener("error", () => {

            image.classList.add("image-error");

            image.alt = "Image currently unavailable";

        });

    });

});


/* ==========================================================
   14. ONLINE / OFFLINE STATUS
========================================================== */

function updateConnectionStatus() {

    if (navigator.onLine) {

        document.documentElement.classList.remove("offline-mode");

    } else {

        document.documentElement.classList.add("offline-mode");

        showNotification(
            "Internet connection lost",
            "Please check your internet connection.",
            "warning"
        );

    }

}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);


/* ==========================================================
   15. PAGE INITIALIZATION
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    console.log(
        "%c GREENCONNECT 3.0 ",
        "background:#176b45;color:white;padding:8px 15px;border-radius:5px;font-weight:bold;"
    );

    console.log(
        "Community Renewable Energy Awareness and Management Portal"
    );

    console.log("Main JavaScript initialized successfully.");

});


