
/* =====================================
   ASN 2.0
   UNIVERSITY PROFILE PAGE
   Supabase + EN/MM Language
===================================== */


/* =====================================
   1. SUPABASE CONFIGURATION
===================================== */

const SUPABASE_URL =
    "https://oamqrvradnmqodiyoovn.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_wAQdz-ghNxTIkeOVUv6W1g_RlKfG7U-";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


/* =====================================
   2. PAGE ELEMENTS
===================================== */

const universityId =
    new URLSearchParams(window.location.search).get("id");

const profileElements = {

    backLink: document.getElementById("backLink"),

    cover: document.getElementById("universityCover"),
    logo: document.getElementById("universityLogo"),

    name: document.getElementById("universityName"),
    subtitle: document.getElementById("universitySubtitle"),

    officialWebsite: document.getElementById("officialWebsite"),

    ministry: document.getElementById("universityMinistry"),
    type: document.getElementById("universityType"),
    location: document.getElementById("universityLocation"),
    year: document.getElementById("universityYear"),

    about: document.getElementById("universityAbout"),

    email: document.getElementById("universityEmail"),
    phone: document.getElementById("universityPhone"),

    shareButton: document.getElementById("shareButton"),
    copyLinkButton: document.getElementById("copyLinkButton")

};


/* =====================================
   3. TRANSLATIONS
===================================== */

const profileTranslations = {

    en: {

        back: "← Back to Universities",

        loading: "Loading university profile...",

        notFound: "University profile not found.",

        error: "Unable to load university profile.",

        subtitle: "Academic Society Network",

        officialWebsite: "Official Website",

        share: "Share",

        copyLink: "Copy Link",

        copied: "Link copied.",

        copyFailed: "Unable to copy link.",

        overview: "Overview",

        aboutTab: "About",

        contact: "Contact",

        overviewTitle: "University Information",

        aboutTitle: "About University",

        contactTitle: "Contact Information",

        ministry: "Ministry",

        type: "Institution Type",

        location: "Location",

        year: "Established Year",

        noInformation: "Information not available."

    },


    my: {

        back: "← တက္ကသိုလ်များသို့ ပြန်သွားရန်",

        loading: "တက္ကသိုလ်အချက်အလက် ရယူနေပါသည်...",

        notFound: "တက္ကသိုလ်အချက်အလက် မတွေ့ရှိပါ။",

        error: "တက္ကသိုလ်အချက်အလက် ရယူ၍မရပါ။",

        subtitle: "Academic Society Network",

        officialWebsite: "တရားဝင် Website",

        share: "မျှဝေရန်",

        copyLink: "Link ကူးယူရန်",

        copied: "Link ကူးယူပြီးပါပြီ။",

        copyFailed: "Link ကူးယူ၍မရပါ။",

        overview: "အချက်အလက်",

        aboutTab: "အကြောင်းအရာ",

        contact: "ဆက်သွယ်ရန်",

        overviewTitle: "တက္ကသိုလ်အချက်အလက်",

        aboutTitle: "တက္ကသိုလ်အကြောင်း",

        contactTitle: "ဆက်သွယ်ရန် အချက်အလက်",

        ministry: "ဝန်ကြီးဌာန",

        type: "အဖွဲ့အစည်းအမျိုးအစား",

        location: "တည်နေရာ",

        year: "တည်ထောင်သည့်နှစ်",

        noInformation: "အချက်အလက် မရှိသေးပါ။"

    }

};


/* =====================================
   4. PAGE DATA
===================================== */

let currentLanguage =
    localStorage.getItem("asn-language") || "my";

let universityData = null;

let ministryData = null;

let institutionTypeData = null;


/* =====================================
   5. SAFE TEXT HELPER
===================================== */

function setText(element, value) {

    if (!element) return;

    const t = profileTranslations[currentLanguage];

    element.textContent =
        value || t.noInformation;

}


/* =====================================
   6. LANGUAGE UPDATE
===================================== */

function updateProfileLanguage() {

    const t = profileTranslations[currentLanguage];

    document.documentElement.lang =
        currentLanguage === "my" ? "my" : "en";


    if (profileElements.backLink) {

        profileElements.backLink.textContent = t.back;

    }


    const overviewTitle =
        document.getElementById("overviewTitle");

    const aboutTitle =
        document.getElementById("aboutTitle");

    const contactTitle =
        document.getElementById("contactTitle");

    const ministryLabel =
        document.getElementById("ministryLabel");

    const typeLabel =
        document.getElementById("typeLabel");

    const locationLabel =
        document.getElementById("locationLabel");

    const yearLabel =
        document.getElementById("yearLabel");


    setText(overviewTitle, t.overviewTitle);

    setText(aboutTitle, t.aboutTitle);

    setText(contactTitle, t.contactTitle);

    setText(ministryLabel, t.ministry);

    setText(typeLabel, t.type);

    setText(locationLabel, t.location);

    setText(yearLabel, t.year);


    document.querySelectorAll(".tab-btn").forEach(button => {

        const tab = button.dataset.tab;

        if (tab === "overview") {
            button.textContent = t.overview;
        }

        if (tab === "about") {
            button.textContent = t.aboutTab;
        }

        if (tab === "contact") {
            button.textContent = t.contact;
        }

    });


    if (profileElements.officialWebsite) {

        profileElements.officialWebsite.textContent =
            t.officialWebsite;

    }


    if (profileElements.shareButton) {

        profileElements.shareButton.textContent =
            t.share;

    }


    if (profileElements.copyLinkButton) {

        profileElements.copyLinkButton.textContent =
            t.copyLink;

    }


    document.querySelectorAll(".lang-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.lang === currentLanguage
        );

    });


    if (universityData) {

        renderUniversityProfile();

    }

}


/* =====================================
   7. LANGUAGE BUTTONS
===================================== */

function setupLanguageButtons() {

    document.querySelectorAll(".lang-btn").forEach(button => {

        button.addEventListener("click", () => {

            const language = button.dataset.lang;

            if (!language) return;

            currentLanguage = language;

            localStorage.setItem(
                "asn-language",
                currentLanguage
            );

            updateProfileLanguage();

        });

    });

}


/* =====================================
   8. LOAD UNIVERSITY
===================================== */

async function loadUniversity() {

    if (!universityId) {

        setText(
            profileElements.name,
            profileTranslations[currentLanguage].notFound
        );

        return false;

    }


    const { data, error } = await db

        .from("universities")

        .select("*")

        .eq("id", universityId)

        .eq("status", "published")

        .maybeSingle();


    if (error) {

        console.error(
            "University loading error:",
            error
        );

        setText(
            profileElements.name,
            profileTranslations[currentLanguage].error
        );

        return false;

    }


    if (!data) {

        setText(
            profileElements.name,
            profileTranslations[currentLanguage].notFound
        );

        return false;

    }


    universityData = data;

    return true;

}


/* =====================================
   9. LOAD MINISTRY
===================================== */

async function loadMinistry() {

    if (!universityData?.ministry_id) return;


    const { data, error } = await db

        .from("ministries")

        .select("id,name_en,name_mm")

        .eq("id", universityData.ministry_id)

        .maybeSingle();


    if (error) {

        console.error(
            "Ministry loading error:",
            error
        );

        return;

    }


    ministryData = data;

}


/* =====================================
   10. LOAD INSTITUTION TYPE
===================================== */

async function loadInstitutionType() {

    if (!universityData?.institution_type_id) return;


    const { data, error } = await db

        .from("institution_types")

        .select("id,name_en,name_mm")

        .eq("id", universityData.institution_type_id)

        .maybeSingle();


    if (error) {

        console.error(
            "Institution type loading error:",
            error
        );

        return;

    }


    institutionTypeData = data;

}


/* =====================================
   11. GET DISPLAY NAME
===================================== */

function getUniversityName() {

    if (!universityData) return "";

    if (currentLanguage === "my") {

        return (
            universityData.name_mm ||
            universityData.name_en ||
            universityData.slug
        );

    }

    return (
        universityData.name_en ||
        universityData.name_mm ||
        universityData.slug
    );

}


/* =====================================
   12. RENDER PROFILE
===================================== */

function renderUniversityProfile() {

    if (!universityData) return;


    const t = profileTranslations[currentLanguage];


    /* UNIVERSITY NAME */

    const name = getUniversityName();

    setText(profileElements.name, name);


    /* PAGE TITLE */

    document.title =
        "ASN | " + (name || "University Profile");


    /* SUBTITLE */

    setText(
        profileElements.subtitle,
        t.subtitle
    );


    /* MINISTRY */

    let ministryName = "";

    if (ministryData) {

        ministryName =
            currentLanguage === "my"
                ? ministryData.name_mm
                : ministryData.name_en;

    }

    setText(
        profileElements.ministry,
        ministryName
    );


    /* INSTITUTION TYPE */

    let typeName = "";

    if (institutionTypeData) {

        typeName =
            currentLanguage === "my"
                ? institutionTypeData.name_mm
                : institutionTypeData.name_en;

    }

    setText(
        profileElements.type,
        typeName
    );


    /* LOCATION */

    setText(
        profileElements.location,
        universityData.location
    );


    /* ESTABLISHED YEAR */

    setText(
        profileElements.year,
        universityData.established_year
    );


    /* ABOUT */

    const aboutText =
        currentLanguage === "my"
            ? universityData.about_mm
            : universityData.about_en;

    setText(
        profileElements.about,
        aboutText
    );


    /* CONTACT */

    setText(
        profileElements.email,
        universityData.email
    );

    setText(
        profileElements.phone,
        universityData.phone
    );


    /* UNIVERSITY LOGO */

    if (
        profileElements.logo &&
        universityData.logo_url
    ) {

        profileElements.logo.src =
            universityData.logo_url;

    }


    /* COVER IMAGE */

    if (
        profileElements.cover &&
        universityData.cover_url
    ) {

        profileElements.cover.style.backgroundImage =
            `url("${universityData.cover_url}")`;

    }


    /* OFFICIAL WEBSITE */

    if (
        profileElements.officialWebsite &&
        universityData.official_website
    ) {

        try {

            const websiteURL =
                new URL(universityData.official_website);

            if (
                websiteURL.protocol === "https:" ||
                websiteURL.protocol === "http:"
            ) {

                profileElements.officialWebsite.href =
                    websiteURL.href;

                profileElements.officialWebsite.hidden =
                    false;

            } else {

                profileElements.officialWebsite.hidden =
                    true;

            }

        } catch {

            profileElements.officialWebsite.hidden =
                true;

        }

    } else if (profileElements.officialWebsite) {

        profileElements.officialWebsite.hidden = true;

    }

}


/* =====================================
   13. PROFILE TABS
===================================== */

function setupProfileTabs() {

    document.querySelectorAll(".tab-btn").forEach(button => {

        button.addEventListener("click", () => {

            const tabName = button.dataset.tab;

            document.querySelectorAll(".tab-btn").forEach(item => {

                item.classList.remove("active");

            });


            document.querySelectorAll(".tab-panel").forEach(panel => {

                panel.classList.remove("active");

            });


            button.classList.add("active");


            const selectedPanel =
                document.getElementById(tabName);

            if (selectedPanel) {

                selectedPanel.classList.add("active");

            }

        });

    });

}


/* =====================================
   14. SHARE PROFILE
===================================== */

async function shareUniversityProfile() {

    const name = getUniversityName();

    const shareData = {

        title: name || "ASN University",

        text: name || "University Profile",

        url: window.location.href

    };


    if (navigator.share) {

        try {

            await navigator.share(shareData);

        } catch (error) {

            if (error.name !== "AbortError") {

                console.error("Share error:", error);

            }

        }

    } else {

        copyUniversityLink();

    }

}


/* =====================================
   15. COPY PROFILE LINK
===================================== */

async function copyUniversityLink() {

    const t = profileTranslations[currentLanguage];

    try {

        await navigator.clipboard.writeText(
            window.location.href
        );

        alert(t.copied);

    } catch (error) {

        console.error("Copy link error:", error);

        alert(t.copyFailed);

    }

}


/* =====================================
   16. SETUP ACTION BUTTONS
===================================== */

function setupProfileActions() {

    if (profileElements.shareButton) {

        profileElements.shareButton.addEventListener(
            "click",
            shareUniversityProfile
        );

    }


    if (profileElements.copyLinkButton) {

        profileElements.copyLinkButton.addEventListener(
            "click",
            copyUniversityLink
        );

    }

}


/* =====================================
   17. INITIALIZE PAGE
===================================== */

async function initializeUniversityProfile() {

    setupLanguageButtons();

    setupProfileTabs();

    setupProfileActions();

    updateProfileLanguage();


    const loaded = await loadUniversity();

    if (!loaded) return;


    await loadMinistry();

    await loadInstitutionType();


    renderUniversityProfile();

}


/* =====================================
   18. START
===================================== */

initializeUniversityProfile();
