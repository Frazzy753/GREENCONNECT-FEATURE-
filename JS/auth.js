
/* ==========================================================
   GREENCONNECT 3.0
   AUTHENTICATION MODULE
   Login | Registration | Validation | Supabase Auth
========================================================== */

"use strict";


/* ==========================================================
   01. AUTH CONFIGURATION
========================================================== */

const GREENCONNECT_AUTH = {
    loginPage: "login.html",
    registerPage: "register.html",
    dashboardPage: "pages/dashboard.html"
};


/* ==========================================================
   02. DOM HELPERS
========================================================== */

const authSelect = (selector, parent = document) =>
    parent.querySelector(selector);

const authSelectAll = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];


/* ==========================================================
   03. VALIDATION FUNCTIONS
========================================================== */

const AuthValidation = {

    name(value) {
        return value.trim().length >= 2;
    },

    email(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    },

    phone(value) {
        return /^[6-9]\d{9}$/.test(value.trim());
    },

    username(value) {
        return /^[a-zA-Z0-9_]{4,20}$/.test(value.trim());
    },

    password(value) {
        return value.length >= 8;
    },

    confirmPassword(password, confirmPassword) {
        return password === confirmPassword;
    }

};


/* ==========================================================
   04. PASSWORD STRENGTH CHECKER
========================================================== */

function checkPasswordStrength(password) {

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
        return {
            label: "Weak",
            score: score,
            color: "#e05b55"
        };
    }

    if (score <= 4) {
        return {
            label: "Medium",
            score: score,
            color: "#e8a32b"
        };
    }

    return {
        label: "Strong",
        score: score,
        color: "#20a464"
    };

}


/* ==========================================================
   05. PASSWORD VISIBILITY
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    authSelectAll("[data-toggle-password]").forEach(button => {

        button.addEventListener("click", () => {

            const inputId = button.dataset.togglePassword;

            const input = document.getElementById(inputId);

            if (!input) return;

            const showing = input.type === "text";

            input.type = showing ? "password" : "text";

            button.setAttribute(
                "aria-label",
                showing ? "Show password" : "Hide password"
            );

            button.classList.toggle("password-visible", !showing);

        });

    });

});


/* ==========================================================
   06. PASSWORD STRENGTH DISPLAY
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const passwordInput = authSelect("#registerPassword");

    const strengthText = authSelect("#passwordStrengthText");

    const strengthBar = authSelect("#passwordStrengthBar");

    if (!passwordInput) return;

    passwordInput.addEventListener("input", () => {

        const result = checkPasswordStrength(passwordInput.value);

        if (strengthText) {
            strengthText.textContent = result.label;
            strengthText.style.color = result.color;
        }

        if (strengthBar) {

            strengthBar.style.width =
                `${(result.score / 5) * 100}%`;

            strengthBar.style.backgroundColor = result.color;

        }

    });

});


/* ==========================================================
   07. FIELD ERROR DISPLAY
========================================================== */

function showFieldError(input, message) {

    if (!input) return;

    input.classList.add("gc-input-error");

    let error = input.parentElement.querySelector(".auth-error");

    if (!error) {

        error = document.createElement("small");

        error.className = "auth-error";

        error.style.cssText = `
            color: #e05b55;
            font-size: 11px;
            margin-top: 5px;
        `;

        input.parentElement.appendChild(error);

    }

    error.textContent = message;

}


function clearFieldError(input) {

    if (!input) return;

    input.classList.remove("gc-input-error");

    const error = input.parentElement.querySelector(".auth-error");

    if (error) error.remove();

}


/* ==========================================================
   08. REGISTER FORM VALIDATION
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const registerForm = authSelect("#registerForm");

    if (!registerForm) return;

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name = authSelect("#registerName");
        const phone = authSelect("#registerPhone");
        const email = authSelect("#registerEmail");
        const username = authSelect("#registerUsername");
        const password = authSelect("#registerPassword");
        const confirmPassword = authSelect("#confirmPassword");
        const terms = authSelect("#acceptTerms");

        let valid = true;

        const fields = [
            name,
            phone,
            email,
            username,
            password,
            confirmPassword
        ];

        fields.forEach(clearFieldError);

        if (name && !AuthValidation.name(name.value)) {

            showFieldError(name, "Enter your full name.");

            valid = false;

        }

        if (phone && !AuthValidation.phone(phone.value)) {

            showFieldError(phone, "Enter a valid 10-digit Indian mobile number.");

            valid = false;

        }

        if (email && !AuthValidation.email(email.value)) {

            showFieldError(email, "Enter a valid email address.");

            valid = false;

        }

        if (username && !AuthValidation.username(username.value)) {

            showFieldError(
                username,
                "Use 4 to 20 letters, numbers or underscores."
            );

            valid = false;

        }

        if (password && !AuthValidation.password(password.value)) {

            showFieldError(
                password,
                "Password must contain at least 8 characters."
            );

            valid = false;

        }

        if (
            password &&
            confirmPassword &&
            !AuthValidation.confirmPassword(
                password.value,
                confirmPassword.value
            )
        ) {

            showFieldError(
                confirmPassword,
                "Passwords do not match."
            );

            valid = false;

        }

        if (terms && !terms.checked) {

            if (typeof showNotification === "function") {

                showNotification(
                    "Terms required",
                    "Please accept the terms and conditions.",
                    "warning"
                );

            } else {

                alert("Please accept the terms and conditions.");

            }

            valid = false;

        }

        if (!valid) return;

        if (
            typeof GREENCONNECT_SUPABASE === "undefined" ||
            typeof GREENCONNECT_SUPABASE.signUp !== "function"
        ) {

            alert(
                "Form validation successful. Supabase authentication is not configured yet."
            );

            return;

        }

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) submitButton.disabled = true;

            const result = await GREENCONNECT_SUPABASE.signUp({
                name: name?.value.trim(),
                phone: phone?.value.trim(),
                username: username?.value.trim(),
                email: email?.value.trim(),
                password: password?.value
            });

            if (result.error) {
                throw result.error;
            }

            alert(
                "Registration successful. Check your email if verification is required."
            );

            window.location.href = GREENCONNECT_AUTH.loginPage;

        } catch (error) {

            console.error("Registration error:", error);

            alert(
                error.message || "Registration failed. Please try again."
            );

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });

});


/* ==========================================================
   09. LOGIN FORM
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = authSelect("#loginForm");

    if (!loginForm) return;

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        const email = authSelect("#loginEmail");
        const password = authSelect("#loginPassword");

        if (!email || !password) return;

        clearFieldError(email);
        clearFieldError(password);

        let valid = true;

        if (!AuthValidation.email(email.value)) {

            showFieldError(email, "Enter a valid email address.");

            valid = false;

        }

        if (!AuthValidation.password(password.value)) {

            showFieldError(
                password,
                "Enter a password with at least 8 characters."
            );

            valid = false;

        }

        if (!valid) return;

        if (
            typeof GREENCONNECT_SUPABASE === "undefined" ||
            typeof GREENCONNECT_SUPABASE.signIn !== "function"
        ) {

            alert(
                "Login validation successful. Supabase authentication is not configured yet."
            );

            return;

        }

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) submitButton.disabled = true;

            const result = await GREENCONNECT_SUPABASE.signIn({
                email: email.value.trim(),
                password: password.value
            });

            if (result.error) {
                throw result.error;
            }

            window.location.href = GREENCONNECT_AUTH.dashboardPage;

        } catch (error) {

            console.error("Login error:", error);

            alert(
                error.message || "Login failed. Check your credentials."
            );

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });

});


/* ==========================================================
   10. FORGOT PASSWORD
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const forgotPassword = authSelect("#forgotPassword");

    if (!forgotPassword) return;

    forgotPassword.addEventListener("click", async event => {

        event.preventDefault();

        const email = authSelect("#loginEmail");

        if (!email || !AuthValidation.email(email.value)) {

            alert("Please enter your email address first.");

            email?.focus();

            return;

        }

        if (
            typeof GREENCONNECT_SUPABASE === "undefined" ||
            typeof GREENCONNECT_SUPABASE.resetPassword !== "function"
        ) {

            alert(
                "Password reset will be available after Supabase setup."
            );

            return;

        }

        try {

            const result = await GREENCONNECT_SUPABASE.resetPassword(
                email.value.trim()
            );

            if (result.error) {
                throw result.error;
            }

            alert("Password reset instructions have been sent to your email.");

        } catch (error) {

            console.error("Password reset error:", error);

            alert(
                error.message || "Unable to send password reset email."
            );

        }

    });

});


/* ==========================================================
   11. SOCIAL LOGIN
========================================================== */

async function signInWithProvider(provider) {

    const supportedProviders = [
        "google",
        "apple",
        "github"
    ];

    if (!supportedProviders.includes(provider)) {

        alert("Unsupported sign-in provider.");

        return;

    }

    if (
        typeof GREENCONNECT_SUPABASE === "undefined" ||
        typeof GREENCONNECT_SUPABASE.signInWithProvider !== "function"
    ) {

        alert(
            `${provider} sign-in requires Supabase configuration and provider setup.`
        );

        return;

    }

    try {

        const result =
            await GREENCONNECT_SUPABASE.signInWithProvider(provider);

        if (result.error) {
            throw result.error;
        }

    } catch (error) {

        console.error(`${provider} login error:`, error);

        alert(
            error.message || `${provider} sign-in failed.`
        );

    }

}


document.addEventListener("DOMContentLoaded", () => {

    authSelectAll("[data-auth-provider]").forEach(button => {

        button.addEventListener("click", () => {

            const provider = button.dataset.authProvider;

            signInWithProvider(provider);

        });

    });

});


/* ==========================================================
   12. LOGOUT
========================================================== */

async function logoutUser() {

    if (
        typeof GREENCONNECT_SUPABASE === "undefined" ||
        typeof GREENCONNECT_SUPABASE.signOut !== "function"
    ) {

        alert("Authentication is not configured yet.");

        return;

    }

    try {

        const result = await GREENCONNECT_SUPABASE.signOut();

        if (result.error) {
            throw result.error;
        }

        window.location.href = GREENCONNECT_AUTH.loginPage;

    } catch (error) {

        console.error("Logout error:", error);

        alert("Unable to log out. Please try again.");

    }

}


/* ==========================================================
   13. AUTH MODULE INITIALIZATION
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    console.log("GREENCONNECT authentication module loaded.");

});
