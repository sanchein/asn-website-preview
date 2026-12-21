
/* =====================================
   ASN 2.0
   UNIVERSITY PAGE JAVASCRIPT
===================================== */


/* =====================================
   1. SUPABASE CONFIGURATION
===================================== */

const SUPABASE_URL =
    "https://oamqrvradnmqodiyoovn.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_wAQdz-ghNxTIkeOVUv6W1g_RlKfG7U-";


/* =====================================
   2. SUPABASE CONNECTION
===================================== */

let db = null;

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

        db = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

        console.log(
            "ASN University: Supabase Connected."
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
   3. TRANSLATIONS
===================================== */

const translations = {

    en: {

        home: "HOME",

        title: "UNIVERSITIES",

        description:
            "Explore Universities and Educational Institutions.",

        ministryHeading:
            "MINISTRIES",

        ministryDescription:
            "Select a Ministry to explore its Universities.",

        loading:
            "Loading Ministries...",

        error:
            "Unable to load Ministries.",

        empty:
            "No Ministries available."

    },

    my: {

        home: "ပင်မစာမျက်နှာ",

        title: "တက္ကသိုလ်များ",

        description:
            "တက္ကသိုလ်များနှင့် ပညာရေးအဖွဲ့အစည်းများကို လေ့လာနိုင်ပါသည်။",

        ministryHeading:
            "ဝန်ကြီးဌာနများ",

        ministryDescription:
            "သက်ဆိုင်ရာ တက္ကသိုလ်များကို လေ့လာရန် ဝန်ကြီးဌာနကို ရွေးချယ်ပါ။",

        loading:
            "ဝန်ကြီးဌာနများ ဖွင့်နေသည်...",

        error:
            "ဝန်ကြီးဌာနများ ရယူ၍မရပါ။",

        empty:
            "ဝန်ကြီးဌာန မရှိသေးပါ။"

    }

};


/* =====================================
   4. VARIABLES
===================================== */

let currentLanguage = "my";

let ministryData = [];


/* =====================================
   5. GET SAVED LANGUAGE
===================================== */

function getSavedLanguage() {

    try {

        const saved =
            localStorage.getItem("asn-language");

        if (
            saved &&
            Object.prototype.hasOwnProperty.call(
                translations,
                saved
            )
        ) {
            return saved;
        }

    } catch (error) {

        console.warn(
            "Unable to read saved language."
        );

    }

    return "my";
}


/* =====================================
   6. UPDATE LANGUAGE
===================================== */

function updateLanguage() {

    const text =
        translations[currentLanguage];

    document.documentElement.lang =
        currentLanguage === "my" ? "my" : "en";


    /* HOME LINK - OPTIONAL */

    const homeLink =
        document.getElementById("homeLink");

    if (homeLink) {

        homeLink.textContent =
            text.home;

    }


    /* PAGE TITLE */

    const pageTitle =
        document.getElementById("pageTitle");

    if (pageTitle) {

        pageTitle.textContent =
            text.title;

    }


    /* PAGE DESCRIPTION */

    const pageDescription =
        document.getElementById("pageDescription");

    if (pageDescription) {

        pageDescription.textContent =
            text.description;

    }


    /* MINISTRY HEADING */

    const ministryHeading =
        document.getElementById("ministryHeading");

    if (ministryHeading) {

        ministryHeading.textContent =
            text.ministryHeading;

    }


    /* MINISTRY DESCRIPTION */

    const ministryDescription =
        document.getElementById("ministryDescription");

    if (ministryDescription) {

        ministryDescription.textContent =
            text.ministryDescription;

    }


    /* LANGUAGE BUTTONS */

    document.querySelectorAll(".lang-btn")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.lang === currentLanguage
            );

        });


    renderMinistries();

}


/* =====================================
   7. CHANGE LANGUAGE
===================================== */

function changeLanguage(language) {

    if (!translations[language]) {
        return;
    }

    currentLanguage = language;

    try {

        localStorage.setItem(
            "asn-language",
            language
        );

    } catch (error) {

        console.warn(
            "Unable to save language."
        );

    }

    updateLanguage();

}


/* =====================================
   8. LANGUAGE BUTTON EVENTS
===================================== */

function setupLanguageButtons() {

    document.querySelectorAll(".lang-btn")
        .forEach(button => {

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
   9. SHOW STATUS
===================================== */

function showMinistryStatus(message) {

    const grid =
        document.getElementById("ministryGrid");

    if (!grid) {
        return;
    }

    grid.innerHTML = "";

    const status =
        document.createElement("p");

    status.className = "ministry-status";

    status.textContent = message;

    grid.appendChild(status);

}


/* =====================================
   10. RENDER MINISTRIES
===================================== */

function renderMinistries() {

    const grid =
        document.getElementById("ministryGrid");

    if (!grid) {
        return;
    }

    grid.innerHTML = "";


    if (ministryData.length === 0) {

        showMinistryStatus(
            translations[currentLanguage].empty
        );

        return;
    }


    ministryData.forEach(ministry => {

        const name =
            currentLanguage === "my"
                ? ministry.name_mm || ministry.name_en || "ဝန်ကြီးဌာန"
                : ministry.name_en || ministry.name_mm || "Ministry";


        /* CARD */

        const card =
            document.createElement("a");

        card.className = "ministry-card";

        card.href =
            "universities.html?ministry=" +
            encodeURIComponent(ministry.id);


        /* LOGO */

        if (ministry.logo_url) {

            const img =
                document.createElement("img");

            img.className = "ministry-icon";

            img.src = ministry.logo_url;

            img.alt = name;

            img.loading = "lazy";

            img.onerror = function () {

                const fallback =
                    document.createElement("div");

                fallback.className = "ministry-icon";

                fallback.textContent = "🏛️";

                fallback.style.display = "flex";

                fallback.style.alignItems = "center";

                fallback.style.justifyContent = "center";

                fallback.style.fontSize = "42px";

                this.replaceWith(fallback);

            };

            card.appendChild(img);

        } else {

            const icon =
                document.createElement("div");

            icon.className = "ministry-icon";

            icon.textContent = "🏛️";

            icon.style.display = "flex";

            icon.style.alignItems = "center";

            icon.style.justifyContent = "center";

            icon.style.fontSize = "42px";

            card.appendChild(icon);

        }


        /* NAME */

        const title =
            document.createElement("div");

        title.className = "ministry-name";

        title.textContent = name;

        card.appendChild(title);


        /* ADD CARD */

        grid.appendChild(card);

    });

}


/* =====================================
   11. LOAD MINISTRIES
===================================== */

async function loadMinistries() {

    const grid =
        document.getElementById("ministryGrid");

    if (!grid) {
        console.error(
            "ASN ERROR: ministryGrid not found."
        );

        return;
    }


    showMinistryStatus(
        translations[currentLanguage].loading
    );


    if (!db) {

        showMinistryStatus(
            translations[currentLanguage].error
        );

        return;
    }


    try {

        const { data, error } = await db

            .from("ministries")

            .select(
                "id,name_en,name_mm,slug,logo_url,sort_order"
            )

            .eq("is_active", true)

            .order("sort_order", {
                ascending: true
            });


        if (error) {
            throw error;
        }


        ministryData = data || [];

        renderMinistries();


        console.log(
            "ASN Ministries Loaded:",
            ministryData.length
        );


    } catch (error) {

        console.error(
            "ASN Ministry Error:",
            error
        );

        showMinistryStatus(
            translations[currentLanguage].error
        );

    }

}


/* =====================================
   12. START UNIVERSITY PAGE
===================================== */

function initializeUniversityPage() {

    console.log(
        "ASN University Page Initializing..."
    );


    /* LANGUAGE */

    currentLanguage =
        getSavedLanguage();


    /* SUPABASE */

    initializeSupabase();


    /* LANGUAGE BUTTONS */

    setupLanguageButtons();


    /* INITIAL LANGUAGE */

    updateLanguage();


    /* LOAD DATA */

    loadMinistries();

}


/* =====================================
   13. RUN
===================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeUniversityPage
    );

} else {

    initializeUniversityPage();

}
