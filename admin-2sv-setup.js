
/* =========================================
   ASN 2.0 — TWO-STEP VERIFICATION SETUP
   Supabase Authenticator TOTP
========================================= */


/* =========================================
   1. SUPABASE CONFIGURATION
========================================= */

const SUPABASE_URL =
    "https://oamqrvradnmqodiyoovn.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_wAQdz-ghNxTIkeOVUv6W1g_RlKfG7U-";

const asnSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


/* =========================================
   2. HTML ELEMENTS
========================================= */

const qrContainer =
    document.getElementById("qrContainer");

const qrImage =
    document.getElementById("qrImage");

const secretContainer =
    document.getElementById("secretContainer");

const secretKey =
    document.getElementById("secretKey");

const copySecretButton =
    document.getElementById("copySecretButton");

const verificationCode =
    document.getElementById("verificationCode");

const verifyButton =
    document.getElementById("verifyButton");

const formMessage =
    document.getElementById("formMessage");


/* =========================================
   3. STATE
========================================= */

let currentUser = null;
let currentFactorId = null;


/* =========================================
   4. MESSAGE SYSTEM
========================================= */

function showMessage(message, type = "error") {

    if (!formMessage) return;

    formMessage.textContent = message;

    formMessage.style.display = "block";

    formMessage.style.color =
        type === "success" ? "#087d45" : "#c62828";
}


/* =========================================
   5. BUTTON LOADING
========================================= */

function setVerifyLoading(loading) {

    if (!verifyButton) return;

    verifyButton.disabled = loading;

    verifyButton.textContent = loading
        ? "Verifying..."
        : "Verify and Enable 2SV";
}


/* =========================================
   6. CHECK AUTHENTICATED USER
========================================= */

async function checkCurrentUser() {

    const { data, error } =
        await asnSupabase.auth.getUser();

    if (error || !data.user) {

        window.location.replace("admin-login.html");

        return false;
    }

    currentUser = data.user;

    return true;
}


/* =========================================
   7. CHECK FOUNDER / ADMIN ROLE
========================================= */

async function checkProfileRole() {

    const { data, error } = await asnSupabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", currentUser.id)
        .maybeSingle();

    if (error) {

        console.error("Profile Error:", error);

        throw new Error(
            "Unable to verify account permissions."
        );
    }

    if (!data) {

        throw new Error(
            "Your account is not registered in ASN profiles."
        );
    }

    if (!["founder", "admin"].includes(data.role)) {

        throw new Error(
            "You do not have permission to configure ASN security."
        );
    }

    return data;
}


/* =========================================
   8. CHECK EXISTING MFA FACTORS
========================================= */

async function checkExistingFactors() {

    const { data, error } =
        await asnSupabase.auth.mfa.listFactors();

    if (error) {

        throw new Error(
            "Unable to check existing verification methods."
        );
    }

    const verifiedFactor = (data.totp || []).find(
        factor => factor.status === "verified"
    );

    if (verifiedFactor) {

        showMessage(
            "Two-step verification is already enabled for this account.",
            "success"
        );

        if (verifyButton) {
            verifyButton.disabled = true;
        }

        return true;
    }

    const unverifiedFactor = (data.totp || []).find(
        factor => factor.status === "unverified"
    );

    if (unverifiedFactor) {

        throw new Error(
            "An unfinished authenticator setup already exists. Contact the ASN Founder for secure recovery."
        );
    }

    return false;
}


/* =========================================
   9. ENROLL AUTHENTICATOR
========================================= */

async function enrollAuthenticator() {

    const { data, error } =
        await asnSupabase.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: "ASN Authenticator"
        });

    if (error) {

        console.error("MFA Enroll Error:", error);

        throw new Error(
            "Unable to create authenticator setup."
        );
    }

    currentFactorId = data.id;

    if (qrImage && data.totp.qr_code) {

        qrImage.src = data.totp.qr_code;
    }

    if (qrContainer) {

        qrContainer.style.display = "block";
    }

    if (secretKey) {

        secretKey.textContent = data.totp.secret;
    }

    if (secretContainer) {

        secretContainer.style.display = "block";
    }

    showMessage(
        "Scan the QR Code or use the manual setup key.",
        "success"
    );
}


/* =========================================
   10. COPY MANUAL SETUP KEY
========================================= */

if (copySecretButton) {

    copySecretButton.addEventListener("click", async function() {

        const key = secretKey
            ? secretKey.textContent
            : "";

        if (!key) return;

        try {

            await navigator.clipboard.writeText(key);

            showMessage(
                "Setup key copied.",
                "success"
            );

        } catch (error) {

            showMessage(
                "Copy is unavailable. Please enter the key manually."
            );
        }
    });
}


/* =========================================
   11. VERIFY AUTHENTICATOR CODE
========================================= */

if (verificationCode) {

    verificationCode.addEventListener("input", function() {

        this.value = this.value
            .replace(/[^0-9]/g, "")
            .slice(0, 6);
    });
}


if (verifyButton) {

    verifyButton.addEventListener("click", async function() {

        showMessage("");

        setVerifyLoading(true);

        try {

            const code = verificationCode.value.trim();

            if (!currentFactorId) {

                throw new Error(
                    "Authenticator setup is not initialized."
                );
            }

            if (!/^[0-9]{6}$/.test(code)) {

                throw new Error(
                    "Enter a valid 6-digit verification code."
                );
            }

            const { data, error } =
                await asnSupabase.auth.mfa.challengeAndVerify({
                    factorId: currentFactorId,
                    code: code
                });

            if (error) {

                throw error;
            }

            if (!data) {

                throw new Error(
                    "Verification was unsuccessful."
                );
            }

            const { data: assurance, error: assuranceError } =
                await asnSupabase.auth.mfa
                    .getAuthenticatorAssuranceLevel();

            if (
                assuranceError ||
                assurance.currentLevel !== "aal2"
            ) {

                throw new Error(
                    "Two-step verification could not be confirmed."
                );
            }

            showMessage(
                "Two-Step Verification successfully enabled!",
                "success"
            );

            verificationCode.disabled = true;

            verifyButton.disabled = true;

            verifyButton.textContent = "2SV Enabled";

        } catch (error) {

            console.error("MFA Verification Error:", error);

            showMessage(
                error.message || "Verification failed."
            );

        }

        setVerifyLoading(false);
    });
}


/* =========================================
   12. INITIALIZATION
========================================= */

async function initializeSetup() {

    try {

        const authenticated = await checkCurrentUser();

        if (!authenticated) return;

        await checkProfileRole();

        const alreadyEnabled =
            await checkExistingFactors();

        if (alreadyEnabled) return;

        await enrollAuthenticator();

    } catch (error) {

        console.error("Setup Error:", error);

        showMessage(
            error.message || "Unable to initialize security setup."
        );
    }
}


initializeSetup();
