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
    dashboardPage: "Pages/dashboard.html"
};


/* ==========================================================
   02. DOM HELPERS
========================================================== */

const authSelect = (selector, parent = document) =>
    parent.querySelector(selector);

const authSelectAll = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const authRootPath = () =>
    window.location.pathname.toLowerCase().includes("/pages/")
        ? "../"
        : "";


/* ==========================================================
   03. VALIDATION
========================================================== */

const AuthValidation = {

    name(value) {
        return /^[a-zA-Z\s.'-]{2,100}$/.test(value.trim());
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
   04. SUPABASE CONNECTION CHECK
========================================================== */

function getAuthService() {

    if (
        typeof GREENCONNECT_SUPABASE === "undefined" ||
        !GREENCONNECT_SUPABASE
    ) {
        throw new Error(
            "Supabase is not initialized. Check JS/supabase.js."
        );
    }

    return GREENCONNECT_SUPABASE;
}


/* ==========================================================
   05. MESSAGE HANDLING
========================================================== */

function clearAuthMessage() {

    const messageBox = authSelect("#authMessage");

    if (!messageBox) return;

    messageBox.textContent = "";
    messageBox.style.display = "none";
}


function authNotify(title, message, type = "info") {

    const messageBox = authSelect("#authMessage");

    if (messageBox) {

        const colors = {
            success: {
                background: "#e7f5ec",
                color: "#176b45"
            },
            error: {
                background: "#fff0ef",
                color: "#c0392b"
            },
            warning: {
                background: "#fff6e5",
                color: "#946200"
            },
            info: {
                background: "#edf4ff",
                color: "#2456a6"
            }
        };

        const style = colors[type] || colors.info;

        messageBox.textContent = `${title}: ${message}`;
        messageBox.style.background = style.background;
        messageBox.style.color = style.color;
        messageBox.style.display = "block";

        return;
    }

    if (typeof showNotification === "function") {
        showNotification(title, message, type);
    } else {
        alert(`${title}\n\n${message}`);
    }
}


/* ==========================================================
   06. FIELD ERROR HANDLING
========================================================== */

function showFieldError(input, message) {

    if (!input) return;

    input.classList.add("gc-input-error");

    let error = input.parentElement.querySelector(".auth-error");

    if (!error) {

        error = document.createElement("small");
        error.className = "auth-error";

        error.style.cssText = `
            display: block;
            color: #e05b55;
            font-size: 12px;
            margin-top: 5px;
        `;

        input.parentElement.appendChild(error);
    }

    error.textContent = message;
    input.setAttribute("aria-invalid", "true");
}


function clearFieldError(input) {

    if (!input) return;

    input.classList.remove("gc-input-error");
    input.removeAttribute("aria-invalid");

    const error = input.parentElement.querySelector(".auth-error");

    if (error) error.remove();
}


/* ==========================================================
   07. PASSWORD VISIBILITY
========================================================== */

function initializePasswordVisibility() {

    authSelectAll("[data-toggle-password]").forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(
                button.dataset.togglePassword
            );

            if (!input) return;

            const showing = input.type === "text";

            input.type = showing ? "password" : "text";

            button.setAttribute(
                "aria-label",
                showing ? "Show password" : "Hide password"
            );

            button.classList.toggle(
                "password-visible",
                !showing
            );
        });
    });
}


/* ==========================================================
   08. PASSWORD STRENGTH
========================================================== */

function checkPasswordStrength(password) {

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (!password) {
        return {
            label: "Password strength",
            score: 0,
            color: "#cccccc"
        };
    }

    if (score <= 2) {
        return {
            label: "Weak",
            score,
            color: "#e05b55"
        };
    }

    if (score <= 4) {
        return {
            label: "Medium",
            score,
            color: "#e8a32b"
        };
    }

    return {
        label: "Strong",
        score,
        color: "#20a464"
    };
}


function initializePasswordStrength() {

    const passwordInput = authSelect("#registerPassword");
    const strengthText = authSelect("#passwordStrengthText");
    const strengthBar = authSelect("#passwordStrengthBar");

    if (!passwordInput) return;

    passwordInput.addEventListener("input", () => {

        const result = checkPasswordStrength(
            passwordInput.value
        );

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
}


/* ==========================================================
   09. BUTTON LOADING
========================================================== */

function setAuthLoading(
    button,
    loading,
    loadingText = "Please wait..."
) {

    if (!button) return;

    if (loading) {

        button.dataset.originalText = button.textContent.trim();
        button.disabled = true;
        button.textContent = loadingText;

    } else {

        button.disabled = false;

        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
        }
    }
}


/* ==========================================================
   10. REGISTRATION
========================================================== */

function initializeRegistration() {

    const registerForm = authSelect("#registerForm");

    if (!registerForm) return;

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();
        clearAuthMessage();

        const name = authSelect("#registerName");
        const phone = authSelect("#registerPhone");
        const email = authSelect("#registerEmail");
        const username = authSelect("#registerUsername");
        const password = authSelect("#registerPassword");
        const confirmPassword = authSelect("#confirmPassword");
        const terms = authSelect("#acceptTerms");

        const fields = [
            name,
            phone,
            email,
            username,
            password,
            confirmPassword
        ];

        fields.forEach(clearFieldError);

        if (fields.some(field => !field)) {

            authNotify(
                "Form error",
                "Some registration fields are missing. Check your HTML IDs.",
                "error"
            );

            return;
        }

        let valid = true;

        if (!AuthValidation.name(name.value)) {

            showFieldError(
                name,
                "Enter your valid full name."
            );

            valid = false;
        }

        if (!AuthValidation.phone(phone.value)) {

            showFieldError(
                phone,
                "Enter a valid 10-digit Indian mobile number."
            );

            valid = false;
        }

        if (!AuthValidation.email(email.value)) {

            showFieldError(
                email,
                "Enter a valid email address."
            );

            valid = false;
        }

        if (!AuthValidation.username(username.value)) {

            showFieldError(
                username,
                "Username must contain 4-20 letters, numbers or underscores."
            );

            valid = false;
        }

        if (!AuthValidation.password(password.value)) {

            showFieldError(
                password,
                "Password must contain at least 8 characters."
            );

            valid = false;
        }

        if (!AuthValidation.confirmPassword(
            password.value,
            confirmPassword.value
        )) {

            showFieldError(
                confirmPassword,
                "Passwords do not match."
            );

            valid = false;
        }

        if (!terms || !terms.checked) {

            authNotify(
                "Terms required",
                "Please accept the terms and conditions.",
                "warning"
            );

            valid = false;
        }

        if (!valid) return;

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        try {

            setAuthLoading(
                submitButton,
                true,
                "Creating account..."
            );

            const supabase = getAuthService();

            if (typeof supabase.signUp !== "function") {
                throw new Error("Supabase signUp function is missing.");
            }

            const result = await supabase.signUp({

                name: name.value.trim(),
                phone: phone.value.trim(),
                username: username.value.trim(),
                email: email.value.trim(),
                password: password.value

            });

            if (result?.error) {
                throw result.error;
            }

            authNotify(
                "Registration successful",
                "Your account has been created. Check your email if verification is required.",
                "success"
            );

            window.setTimeout(() => {

                window.location.href =
                    authRootPath() + GREENCONNECT_AUTH.loginPage;

            }, 1200);

        } catch (error) {

            console.error(
                "GREENCONNECT Registration Error:",
                error
            );

            authNotify(
                "Registration failed",
                error.message || "Unable to create your account.",
                "error"
            );

        } finally {

            setAuthLoading(submitButton, false);
        }
    });
}


/* ==========================================================
   11. LOGIN
========================================================== */

function initializeLogin() {

    const loginForm = authSelect("#loginForm");

    if (!loginForm) return;

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();
        clearAuthMessage();

        const email = authSelect("#loginEmail");
        const password = authSelect("#loginPassword");

        if (!email || !password) {

            authNotify(
                "Form error",
                "Login email or password field is missing.",
                "error"
            );

            return;
        }

        clearFieldError(email);
        clearFieldError(password);

        let valid = true;

        if (!AuthValidation.email(email.value)) {

            showFieldError(
                email,
                "Enter a valid email address."
            );

            valid = false;
        }

        if (!AuthValidation.password(password.value)) {

            showFieldError(
                password,
                "Password must contain at least 8 characters."
            );

            valid = false;
        }

        if (!valid) return;

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        try {

            setAuthLoading(
                submitButton,
                true,
                "Signing in..."
            );

            const supabase = getAuthService();

            if (typeof supabase.signIn !== "function") {
                throw new Error("Supabase signIn function is missing.");
            }

            const result = await supabase.signIn({

                email: email.value.trim(),
                password: password.value

            });

            if (result?.error) {
                throw result.error;
            }

            window.location.href =
                authRootPath() + GREENCONNECT_AUTH.dashboardPage;

        } catch (error) {

            console.error(
                "GREENCONNECT Login Error:",
                error
            );

            authNotify(
                "Login failed",
                error.message || "Check your email and password.",
                "error"
            );

        } finally {

            setAuthLoading(submitButton, false);
        }
    });
}


/* ==========================================================
   12. FORGOT PASSWORD
========================================================== */

function initializeForgotPassword() {

    const forgotPassword = authSelect("#forgotPassword");

    if (!forgotPassword) return;

    forgotPassword.addEventListener("click", async event => {

        event.preventDefault();

        const email = authSelect("#loginEmail");

        if (!email || !AuthValidation.email(email.value)) {

            authNotify(
                "Email required",
                "Enter a valid email address first.",
                "warning"
            );

            email?.focus();

            return;
        }

        try {

            const supabase = getAuthService();

            if (typeof supabase.resetPassword !== "function") {
                throw new Error("Password reset function is missing.");
            }

            const result = await supabase.resetPassword(
                email.value.trim()
            );

            if (result?.error) {
                throw result.error;
            }

            authNotify(
                "Password reset",
                "Check your email for password reset instructions.",
                "success"
            );

        } catch (error) {

            console.error("Password Reset Error:", error);

            authNotify(
                "Password reset failed",
                error.message || "Unable to send reset instructions.",
                "error"
            );
        }
    });
}


/* ==========================================================
   13. SOCIAL LOGIN
========================================================== */

async function signInWithProvider(provider) {

    const supportedProviders = [
        "google",
        "apple",
        "github"
    ];

    if (!supportedProviders.includes(provider)) {

        authNotify(
            "Unsupported provider",
            "This login provider is not supported.",
            "warning"
        );

        return;
    }

    try {

        const supabase = getAuthService();

        if (typeof supabase.signInWithProvider !== "function") {
            throw new Error("Social login function is missing.");
        }

        const result = await supabase.signInWithProvider(provider);

        if (result?.error) {
            throw result.error;
        }

    } catch (error) {

        console.error("Social Login Error:", error);

        authNotify(
            "Social login failed",
            error.message || `${provider} login failed.`,
            "error"
        );
    }
}


function initializeSocialLogin() {

    authSelectAll("[data-auth-provider]").forEach(button => {

        button.addEventListener("click", event => {

            event.preventDefault();

            signInWithProvider(button.dataset.authProvider);

        });
    });
}


/* ==========================================================
   14. LOGOUT
========================================================== */

async function logoutUser() {

    try {

        const supabase = getAuthService();

        if (typeof supabase.signOut !== "function") {
            throw new Error("Supabase signOut function is missing.");
        }

        const result = await supabase.signOut();

        if (result?.error) {
            throw result.error;
        }

        window.location.href =
            authRootPath() + GREENCONNECT_AUTH.loginPage;

    } catch (error) {

        console.error("GREENCONNECT Logout Error:", error);

        authNotify(
            "Logout failed",
            error.message || "Unable to log out.",
            "error"
        );
    }
}


/* ==========================================================
   15. AUTHENTICATION INITIALIZATION
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    initializePasswordVisibility();
    initializePasswordStrength();
    initializeRegistration();
    initializeLogin();
    initializeForgotPassword();
    initializeSocialLogin();

    console.log(
        "GREENCONNECT 3.0 Authentication Module Initialized."
    );

});
