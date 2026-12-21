
/* =========================================
   ASN 2.0 — ADMIN LOGIN
   Authentication + Role + Mandatory MFA
========================================= */


/* 1. SUPABASE CONFIGURATION */

const SUPABASE_URL =
    "https://oamqrvradnmqodiyoovn.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_wAQdz-ghNxTIkeOVUv6W1g_RlKfG7U-";

const asnSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


/* 2. HTML ELEMENTS */

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const togglePassword = document.getElementById("togglePassword");

const formMessage = document.getElementById("formMessage");
const verificationSection =
    document.getElementById("verificationSection");

const verificationCode =
    document.getElementById("verificationCode");

const verifyButton =
    document.getElementById("verifyButton");


/* 3. LOGIN STATE */

let pendingFactorId = null;
let pendingUserId = null;


/* 4. MESSAGE */

function showMessage(message, type = "error") {

    if (!formMessage) return;

    formMessage.textContent = message;
    formMessage.style.display = "block";

    formMessage.style.color =
        type === "success" ? "#087d45" : "#c62828";
}


function clearMessage() {

    if (!formMessage) return;

    formMessage.textContent = "";
    formMessage.style.display = "none";
}


/* 5. LOADING */

function setLoginLoading(loading) {

    if (!loginButton) return;

    loginButton.disabled = loading;

    loginButton.textContent = loading
        ? "Please wait..."
        : "Login";
}


function setVerifyLoading(loading) {

    if (!verifyButton) return;

    verifyButton.disabled = loading;

    verifyButton.textContent = loading
        ? "Verifying..."
        : "Verify";
}


/* 6. CHECK PROFILE ROLE */

async function checkAdminRole(userId) {

    const { data, error } = await asnSupabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", userId)
        .maybeSingle();

    if (error) {
        throw new Error(
            "Unable to verify account permissions."
        );
    }

    if (!data) {
        throw new Error(
            "This account is not registered in ASN."
        );
    }

    if (!["founder", "admin"].includes(data.role)) {
        throw new Error(
            "You do not have permission to access the Admin Dashboard."
        );
    }

    return data;
}


/* 7. SIGN OUT */

async function clearSession() {

    await asnSupabase.auth.signOut();
}


/* 8. CHECK MFA FACTORS */

async function checkMFA(userId) {

    const { data, error } =
        await asnSupabase.auth.mfa.listFactors();

    if (error) {
        throw new Error(
            "Unable to check two-step verification."
        );
    }

    const verifiedFactor = (data.totp || []).find(
        factor => factor.status === "verified"
    );

    if (!verifiedFactor) {

        // No verified factor: require secure setup.

        window.location.replace(
            "admin-2sv-setup.html"
        );

        return false;
    }

    pendingFactorId = verifiedFactor.id;
    pendingUserId = userId;

    if (loginForm) {
        loginForm.style.display = "none";
    }

    if (verificationSection) {
        verificationSection.style.display = "block";
    }

    showMessage(
        "Password accepted. Enter your authenticator code.",
        "success"
    );

    return true;
}


/* 9. COMPLETE LOGIN */

async function completeLogin(userId) {

    // Verify role again.

    await checkAdminRole(userId);

    const { data, error } =
        await asnSupabase.auth.mfa
            .getAuthenticatorAssuranceLevel();

    if (error) {
        throw new Error(
            "Unable to verify security level."
        );
    }

    if (data.currentLevel !== "aal2") {
        throw new Error(
            "Two-step verification is required."
        );
    }

    showMessage(
        "Login successful.",
        "success"
    );

    window.location.replace(
        "admin-dashboard.html"
    );
}


/* 10. EMAIL + PASSWORD LOGIN */

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        clearMessage();
        setLoginLoading(true);

        pendingFactorId = null;
        pendingUserId = null;

        try {

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                throw new Error(
                    "Please enter your email and password."
                );
            }

            const { data, error } =
                await asnSupabase.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            if (!data.user) {
                throw new Error(
                    "Unable to identify your account."
                );
            }

            // Verify Founder / Admin role.

            await checkAdminRole(data.user.id);

            // Check mandatory MFA.

            await checkMFA(data.user.id);

        } catch (error) {

            console.error("Login Error:", error);

            await clearSession();

            showMessage(
                error.message || "Login failed."
            );
        }

        setLoginLoading(false);
    });
}


/* 11. VERIFY MFA CODE */

if (verifyButton) {

    verifyButton.addEventListener("click", async function() {

        clearMessage();
        setVerifyLoading(true);

        try {

            const code =
                verificationCode.value.trim();

            if (!pendingFactorId || !pendingUserId) {
                throw new Error(
                    "Verification session expired. Please login again."
                );
            }

            if (!/^[0-9]{6}$/.test(code)) {
                throw new Error(
                    "Enter a valid 6-digit verification code."
                );
            }

            const { data, error } =
                await asnSupabase.auth.mfa.challengeAndVerify({
                    factorId: pendingFactorId,
                    code: code
                });

            if (error) throw error;

            if (!data) {
                throw new Error(
                    "Verification was unsuccessful."
                );
            }

            await completeLogin(pendingUserId);

        } catch (error) {

            console.error("MFA Error:", error);

            showMessage(
                error.message || "Verification failed."
            );
        }

        setVerifyLoading(false);
    });
}


/* 12. PASSWORD VISIBILITY */

if (togglePassword && passwordInput) {

    togglePassword.addEventListener("click", function() {

        const show =
            passwordInput.type === "password";

        passwordInput.type =
            show ? "text" : "password";

        togglePassword.textContent =
            show ? "Hide" : "Show";
    });
}


/* 13. CODE INPUT */

if (verificationCode) {

    verificationCode.addEventListener("input", function() {

        this.value = this.value
            .replace(/[^0-9]/g, "")
            .slice(0, 6);
    });
}


/* 14. INITIALIZATION */

if (verificationSection) {
    verificationSection.style.display = "none";
}
