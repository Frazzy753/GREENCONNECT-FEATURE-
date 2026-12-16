
/* ==========================================================
   GREENCONNECT 3.0
   SUPABASE DATABASE CONNECTION
   Authentication | Database | User Profiles
========================================================== */

"use strict";


/* ==========================================================
   01. SUPABASE CONFIGURATION
========================================================== */

// Get these two values from your Supabase project settings.
// Never put your service_role or secret key in this file.


const SUPABASE_URL ="https://xxathejhicvenvybsxhm.supabase.co";

const SUPABASE_ANON_KEY ="sb_publishable_7gqSL-sO6y339WGytW62yg_QQiYMcXP";


/* ==========================================================
   02. INITIALIZE SUPABASE
========================================================== */

let supabaseClient = null;

function initializeSupabase() {

    if (
        SUPABASE_URL.startsWith("YOUR_") ||
        SUPABASE_ANON_KEY.startsWith("YOUR_")
    ) {
        console.warn(
            "GREENCONNECT: Add your Supabase URL and publishable key."
        );

        return false;
    }

    if (!window.supabase || !window.supabase.createClient) {

        console.error(
            "Supabase SDK not found. Load the Supabase JavaScript library first."
        );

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


/* ==========================================================
   03. CONNECTION STATUS
========================================================== */

function isSupabaseConnected() {
    return supabaseClient !== null;
}


/* ==========================================================
   04. USER REGISTRATION
========================================================== */

async function signUpUser(userData) {

    if (!isSupabaseConnected()) {
        return {
            data: null,
            error: new Error("Supabase is not configured.")
        };
    }

    const { data, error } = await supabaseClient.auth.signUp({

        email: userData.email,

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
   05. USER LOGIN
========================================================== */

async function signInUser(credentials) {

    if (!isSupabaseConnected()) {
        return {
            data: null,
            error: new Error("Supabase is not configured.")
        };
    }

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({

            email: credentials.email,

            password: credentials.password

        });

    return { data, error };

}


/* ==========================================================
   06. SOCIAL AUTHENTICATION
========================================================== */

async function signInSocialProvider(provider) {

    if (!isSupabaseConnected()) {
        return {
            data: null,
            error: new Error("Supabase is not configured.")
        };
    }

    const allowedProviders = [
        "google",
        "apple",
        "github"
    ];

    if (!allowedProviders.includes(provider)) {

        return {
            data: null,
            error: new Error("Unsupported authentication provider.")
        };

    }

    const redirectTo = new URL(
        "login.html",
        window.location.origin
    ).href;

    const { data, error } =
        await supabaseClient.auth.signInWithOAuth({

            provider: provider,

            options: {
                redirectTo: redirectTo
            }

        });

    return { data, error };

}


/* ==========================================================
   07. PASSWORD RESET
========================================================== */

async function sendPasswordReset(email) {

    if (!isSupabaseConnected()) {
        return {
            data: null,
            error: new Error("Supabase is not configured.")
        };
    }

    const redirectTo = new URL(
        "login.html?mode=reset",
        window.location.origin
    ).href;

    const { data, error } =
        await supabaseClient.auth.resetPasswordForEmail(

            email,

            {
                redirectTo: redirectTo
            }

        );

    return { data, error };

}


/* ==========================================================
   08. USER LOGOUT
========================================================== */

async function signOutUser() {

    if (!isSupabaseConnected()) {
        return {
            error: new Error("Supabase is not configured.")
        };
    }

    const { error } = await supabaseClient.auth.signOut();

    return { error };

}


/* ==========================================================
   09. GET CURRENT USER
========================================================== */

async function getCurrentUser() {

    if (!isSupabaseConnected()) {
        return {
            user: null,
            error: new Error("Supabase is not configured.")
        };
    }

    const { data, error } =
        await supabaseClient.auth.getUser();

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
            error: new Error("Supabase is not configured.")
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
   11. USER PROFILE
========================================================== */

async function getUserProfile(userId) {

    if (!isSupabaseConnected()) {
        return {
            data: null,
            error: new Error("Supabase is not configured.")
        };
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
        return {
            data: null,
            error: new Error("Supabase is not configured.")
        };
    }

    const allowedFields = {
        full_name: profileData.full_name,
        phone: profileData.phone,
        username: profileData.username
    };

    const updates = Object.fromEntries(
        Object.entries(allowedFields).filter(
            ([key, value]) => value !== undefined
        )
    );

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
        console.warn("Supabase is not configured.");
        return null;
    }

    const { data } = supabaseClient.auth
        .onAuthStateChange((event, session) => {

            console.log("Authentication event:", event);

            if (typeof callback === "function") {
                callback(event, session);
            }

        });

    return data.subscription;

}


/* ==========================================================
   14. GREENCONNECT AUTH API
========================================================== */

window.GREENCONNECT_SUPABASE = {

    signUp: signUpUser,

    signIn: signInUser,

    signInWithProvider: signInSocialProvider,

    resetPassword: sendPasswordReset,

    signOut: signOutUser,

    getCurrentUser: getCurrentUser,

    getCurrentSession: getCurrentSession,

    getUserProfile: getUserProfile,

    updateUserProfile: updateUserProfile,

    onAuthStateChange: listenToAuthChanges,

    isConnected: isSupabaseConnected

};


/* ==========================================================
   15. START CONNECTION
========================================================== */

initializeSupabase();

console.log("GREENCONNECT Supabase module loaded.");
