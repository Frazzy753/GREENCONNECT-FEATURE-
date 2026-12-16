
/* ==========================================================
   GREENCONNECT 3.0
   SUPABASE DATABASE CONNECTION
   Authentication | Database | User Profiles
========================================================== */

"use strict";

/* ==========================================================
   01. SUPABASE CONFIGURATION
========================================================== */

const SUPABASE_URL =
    "https://xxathejhicvenvybsxhm.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_7gqSL-sO6y339WGytW62yg_QQiYMcXP";

/* ==========================================================
   02. INITIALIZE SUPABASE
========================================================== */

let supabaseClient = null;

function initializeSupabase() {

    if (!window.supabase?.createClient) {
        console.error("Supabase SDK not loaded.");
        return false;
    }

    try {
        supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_ANON_KEY
        );

        console.log("GREENCONNECT Supabase initialized.");
        return true;

    } catch (error) {
        console.error("Supabase initialization failed:", error);
        return false;
    }
}

function isSupabaseConnected() {
    return supabaseClient !== null;
}

/* ==========================================================
   03. USER REGISTRATION
========================================================== */

async function signUpUser(userData) {

    if (!isSupabaseConnected()) {
        return { data: null, error: new Error("Supabase not connected.") };
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email: userData.email.trim(),
        password: userData.password,

        options: {
            data: {
                full_name: userData.name,
                phone: userData.phone,
                username: userData.username
            }
        }
    });

    return { data, error };
}

/* ==========================================================
   04. USER LOGIN
========================================================== */

async function signInUser(credentials) {

    if (!isSupabaseConnected()) {
        return { data: null, error: new Error("Supabase not connected.") };
    }

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: credentials.email.trim(),
            password: credentials.password
        });

    return { data, error };
}

/* ==========================================================
   05. SOCIAL AUTHENTICATION
========================================================== */

async function signInSocialProvider(provider) {

    if (!isSupabaseConnected()) {
        return { data: null, error: new Error("Supabase not connected.") };
    }

    const allowedProviders = ["google", "apple", "github"];

    if (!allowedProviders.includes(provider)) {
        return {
            data: null,
            error: new Error("Unsupported provider.")
        };
    }

    const redirectTo = new URL(
        "/login.html",
        window.location.origin
    ).href;

    return await supabaseClient.auth.signInWithOAuth({
        provider,
        options: { redirectTo }
    });
}

/* ==========================================================
   06. PASSWORD RESET
========================================================== */

async function sendPasswordReset(email) {

    if (!isSupabaseConnected()) {
        return { data: null, error: new Error("Supabase not connected.") };
    }

    return await supabaseClient.auth.resetPasswordForEmail(
        email.trim(),
        {
            redirectTo: new URL(
                "/login.html?mode=reset",
                window.location.origin
            ).href
        }
    );
}

/* ==========================================================
   07. UPDATE PASSWORD
========================================================== */

async function updateUserPassword(newPassword) {

    if (!isSupabaseConnected()) {
        return { error: new Error("Supabase not connected.") };
    }

    return await supabaseClient.auth.updateUser({
        password: newPassword
    });
}

/* ==========================================================
   08. USER LOGOUT
========================================================== */

async function signOutUser() {

    if (!isSupabaseConnected()) {
        return { error: new Error("Supabase not connected.") };
    }

    return await supabaseClient.auth.signOut();
}

/* ==========================================================
   09. GET CURRENT USER
========================================================== */

async function getCurrentUser() {

    if (!isSupabaseConnected()) {
        return {
            user: null,
            error: new Error("Supabase not connected.")
        };
    }

    const { data, error } = await supabaseClient.auth.getUser();

    return {
        user: data?.user || null,
        error
    };
}

/* ==========================================================
   10. GET CURRENT SESSION
========================================================== */

async function getCurrentSession() {

    if (!isSupabaseConnected()) {
        return {
            session: null,
            error: new Error("Supabase not connected.")
        };
    }

    const { data, error } =
        await supabaseClient.auth.getSession();

    return {
        session: data?.session || null,
        error
    };
}

/* ==========================================================
   11. GET USER PROFILE
========================================================== */

async function getUserProfile(userId) {

    if (!isSupabaseConnected()) {
        return { data: null, error: new Error("Supabase not connected.") };
    }

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

    return { data, error };
}

/* ==========================================================
   12. UPDATE USER PROFILE
========================================================== */

async function updateUserProfile(userId, profileData) {

    if (!isSupabaseConnected()) {
        return { data: null, error: new Error("Supabase not connected.") };
    }

    const allowedFields = [
        "full_name",
        "phone",
        "username"
    ];

    const updates = {};

    allowedFields.forEach(field => {
        if (profileData[field] !== undefined) {
            updates[field] = profileData[field];
        }
    });

    const { data, error } = await supabaseClient
        .from("profiles")
        .update(updates)
        .eq("id", userId)
        .select()
        .single();

    return { data, error };
}

/* ==========================================================
   13. AUTHENTICATION STATE LISTENER
========================================================== */

function listenToAuthChanges(callback) {

    if (!isSupabaseConnected()) {
        console.warn("Supabase not connected.");
        return null;
    }

    const { data } = supabaseClient.auth.onAuthStateChange(
        (event, session) => {

            console.log("Authentication event:", event);

            if (typeof callback === "function") {
                callback(event, session);
            }
        }
    );

    return data.subscription;
}

/* ==========================================================
   14. CHECK USER AUTHENTICATION
========================================================== */

async function requireAuthentication() {

    const { user, error } = await getCurrentUser();

    if (error || !user) {
        window.location.href = "/login.html";
        return null;
    }

    return user;
}

/* ==========================================================
   15. GREENCONNECT PUBLIC API
========================================================== */

window.GREENCONNECT_SUPABASE = {

    signUp: signUpUser,
    signIn: signInUser,

    signInWithProvider: signInSocialProvider,

    resetPassword: sendPasswordReset,
    updatePassword: updateUserPassword,

    signOut: signOutUser,

    getCurrentUser,
    getCurrentSession,

    getUserProfile,
    updateUserProfile,

    onAuthStateChange: listenToAuthChanges,

    requireAuthentication,

    isConnected: isSupabaseConnected

};

/* ==========================================================
   16. START SUPABASE
========================================================== */

initializeSupabase();

console.log("GREENCONNECT Supabase module loaded.");
