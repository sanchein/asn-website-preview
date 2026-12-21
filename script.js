
/* =====================================
   ASN 2.0
   HOME PAGE JAVASCRIPT
   PART 1 / 2
   ===================================== */


/* =====================================
   1. SUPABASE CONFIGURATION
===================================== */

const ASN_SUPABASE_URL =
    "https://oamqrvradnmqodiyoovn.supabase.co";

const ASN_SUPABASE_KEY =
    "sb_publishable_wAQdz-ghNxTIkeOVUv6W1g_RlKfG7U-";

const ASN_VISITOR_FUNCTION =
    ASN_SUPABASE_URL + "/functions/v1/track-visitor";


/* =====================================
   2. SUPABASE CONNECTION
===================================== */

let asnHomeDB = null;

function initializeSupabase() {

    if (
        !window.supabase ||
        typeof window.supabase.createClient !== "function"
    ) {

        console.error(
            "ASN ERROR: Supabase Library not loaded."
        );

        return false;
    }

    try {

        asnHomeDB = window.supabase.createClient(
            ASN_SUPABASE_URL,
            ASN_SUPABASE_KEY
        );

        window.asnHomeDB = asnHomeDB;

        console.log(
            "ASN: Supabase Connected Successfully."
        );

        return true;

    } catch (error) {

        console.error(
            "ASN Supabase Error:",
            error
        );

        return false;
    }
}


/* =====================================
   3. VISITOR ID GENERATION
===================================== */

function generateASNUUID() {

    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {

        return window.crypto.randomUUID();

    }

    if (
        window.crypto &&
        typeof window.crypto.getRandomValues === "function"
    ) {

        const bytes = new Uint8Array(16);

        window.crypto.getRandomValues(bytes);

        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;

        const hex = Array.from(bytes)
            .map(byte =>
                byte.toString(16).padStart(2, "0")
            )
            .join("");

        return (
            hex.substring(0, 8) + "-" +
            hex.substring(8, 12) + "-" +
            hex.substring(12, 16) + "-" +
            hex.substring(16, 20) + "-" +
            hex.substring(20)
        );

    }

    throw new Error(
        "Secure UUID generation is unavailable."
    );

}


/* =====================================
   4. GET VISITOR ID
===================================== */

function getASNVisitorID() {

    const storageKey = "asn-visitor-id";

    let visitorID =
        localStorage.getItem(storageKey);

    if (
        !visitorID ||
        !/^[0-9a-f-]{36}$/i.test(visitorID)
    ) {

        visitorID = generateASNUUID();

        localStorage.setItem(
            storageKey,
            visitorID
        );

    }

    return visitorID;

}


/* =====================================
   5. GET SESSION ID
===================================== */

function getASNSessionID() {

    const storageKey = "asn-session-id";

    let sessionID =
        sessionStorage.getItem(storageKey);

    if (
        !sessionID ||
        !/^[0-9a-f-]{36}$/i.test(sessionID)
    ) {

        sessionID = generateASNUUID();

        sessionStorage.setItem(
            storageKey,
            sessionID
        );

    }

    return sessionID;

}


/* =====================================
   6. TRACK WEBSITE VISITOR
===================================== */

async function trackASNWebsiteVisitor() {

    try {

        const visitorID =
            getASNVisitorID();

        const sessionID =
            getASNSessionID();


        /* PREVENT REPEATED REQUESTS */

        const trackedKey =
            "asn-tracked-" + sessionID;

        if (
            sessionStorage.getItem(trackedKey) === "true"
        ) {

            console.log(
                "ASN Visitor: Session already tracked."
            );

            return;
        }


        /* CURRENT PAGE PATH */

        const pagePath =
            window.location.pathname || "/";


        /* SEND VISITOR DATA */

        const response = await fetch(
            ASN_VISITOR_FUNCTION,
            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json",

                    "apikey": ASN_SUPABASE_KEY

                },

                body: JSON.stringify({

                    visitor_id: visitorID,

                    session_id: sessionID,

                    page_path: pagePath

                }),

                cache: "no-store",

                keepalive: true

            }
        );


        /* READ RESPONSE */

        let result;

        try {

            result = await response.json();

        } catch (error) {

            throw new Error(
                "Invalid Edge Function response."
            );

        }


        /* CHECK RESPONSE */

        if (!response.ok || result.success !== true) {

            throw new Error(
                result.message ||
                "Visitor tracking failed. HTTP " +
                response.status
            );

        }


        /* SAVE TRACKED SESSION */

        sessionStorage.setItem(
            trackedKey,
            "true"
        );


        console.log(
            "ASN Visitor Tracking Successful.",
            result
        );


    } catch (error) {

        console.error(
            "ASN Visitor Tracking Error:",
            error
        );

    }

}


/* =====================================
   END OF PART 1
   CONTINUE WITH PART 2
===================================== */

/* =====================================
   7. LANGUAGE TRANSLATIONS
===================================== */

const asnTranslations = {

    my: {

        welcome:
            "ACADEMIC SOCIETY NETWORK (ASN) မှ ကြိုဆိုပါသည်",

        tagline:
            "အသိပညာများ ချိတ်ဆက်ခြင်း၊ အခွင့်အလမ်းများ ဖန်တီးခြင်း။",

        home:
            "ပင်မစာမျက်နှာ",

        university:
            "တက္ကသိုလ်များ",

        inquiry:
            "မေးမြန်းချက်များ",

        about:
            "ASN အကြောင်း",

        connect:
            "ASN နှင့် ချိတ်ဆက်ရန်",

        socialDescription:
            "Academic Society Network ၏ လူမှုကွန်ရက်များမှတစ်ဆင့် လေ့လာရေးဆိုင်ရာ အချက်အလက်များကို ရယူနိုင်ပါသည်။",

        tiktokText:
            "ကျွန်ုပ်တို့၏ Account ကို Follow လုပ်ပါ။",

        telegramText:
            "ကျွန်ုပ်တို့၏ Group သို့ ဝင်ရောက်ပါ။",

        facebookText:
            "ကျွန်ုပ်တို့၏ Page ကို Follow လုပ်ပါ။",

        socialFooter:
            "ASN ၏ တရားဝင် လူမှုကွန်ရက်များမှတစ်ဆင့် ချိတ်ဆက်နိုင်ပါသည်။"

    },


    en: {

        welcome:
            "Welcome to ACADEMIC SOCIETY NETWORK (ASN)",

        tagline:
            "Connecting Knowledge, Creating Opportunities.",

        home:
            "Home",

        university:
            "Universities",

        inquiry:
            "Inquiry",

        about:
            "About ASN",

        connect:
            "Connect with ASN",

        socialDescription:
            "Explore educational information and updates through Academic Society Network's social media platforms.",

        tiktokText:
            "Follow our Account.",

        telegramText:
            "Join our Group.",

        facebookText:
            "Follow our Page.",

        socialFooter:
            "Connect with ASN through our official social media platforms."

    }

};


/* =====================================
   8. CURRENT LANGUAGE
===================================== */

function getSavedLanguage() {

    try {

        const saved =
            localStorage.getItem("asn-language");

        if (asnTranslations[saved]) {
            return saved;
        }

    } catch (error) {

        console.warn(
            "Unable to read saved language."
        );

    }

    return "my";
}


let currentLanguage = getSavedLanguage();


/* =====================================
   9. UPDATE PAGE LANGUAGE
===================================== */

function updateLanguage() {

    const languageData =
        asnTranslations[currentLanguage];

    if (!languageData) return;


    /* UPDATE HTML LANGUAGE */

    document.documentElement.lang =
        currentLanguage === "my" ? "my" : "en";


    /* UPDATE TEXT */

    document.querySelectorAll("[data-i18n]")

        .forEach(element => {

            const key =
                element.getAttribute("data-i18n");

            if (
                Object.prototype.hasOwnProperty.call(
                    languageData,
                    key
                )
            ) {

                element.textContent =
                    languageData[key];

            }

        });


    /* UPDATE LANGUAGE BUTTONS */

    document.querySelectorAll(".lang-btn")

        .forEach(button => {

            const selected =
                button.dataset.lang === currentLanguage;

            button.classList.toggle(
                "active",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                selected ? "true" : "false"
            );

        });

}


/* =====================================
   10. CHANGE LANGUAGE
===================================== */

function changeLanguage(language) {

    if (!asnTranslations[language]) {

        console.warn(
            "Invalid language:",
            language
        );

        return;
    }

    currentLanguage = language;


    /* SAVE LANGUAGE */

    try {

        localStorage.setItem(
            "asn-language",
            currentLanguage
        );

    } catch (error) {

        console.warn(
            "Unable to save language preference."
        );

    }


    /* UPDATE PAGE */

    updateLanguage();

}


/* =====================================
   11. LANGUAGE BUTTON EVENTS
===================================== */

function setupLanguageButtons() {

    const buttons =
        document.querySelectorAll(".lang-btn");

    buttons.forEach(button => {

        button.addEventListener(
            "click",
            function () {

                const language =
                    this.dataset.lang;

                changeLanguage(language);

            }
        );

    });

}


/* =====================================
   12. START HOME PAGE
===================================== */

function initializeHomePage() {

    console.log(
        "ASN Home Page Initializing..."
    );


    /* SUPABASE */

    initializeSupabase();


    /* VISITOR TRACKING */

    trackASNWebsiteVisitor();


    /* LANGUAGE BUTTONS */

    setupLanguageButtons();


    /* INITIAL LANGUAGE */

    updateLanguage();


    console.log(
        "ASN Home Page Ready."
    );

}


/* =====================================
   13. RUN
===================================== */

initializeHomePage();
