
/* =====================================
   ASN 2.0
   UNIVERSITY LIST PAGE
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

const ministryId =
    new URLSearchParams(window.location.search).get("ministry");

const homeLink = document.getElementById("homeLink");
const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");
const ministryName = document.getElementById("ministryName");
const universityStatus = document.getElementById("universityStatus");
const universityContainer = document.getElementById("universityContainer");


/* =====================================
   3. LANGUAGE DATA
===================================== */

const universityTranslations = {

    en: {
        home: "Home",
        title: "Universities",
        description: "Explore universities under each institution type.",
        loading: "Loading universities...",
        noMinistry: "Ministry information is missing.",
        noUniversities: "No published universities found.",
        error: "Unable to load universities. Please try again.",
        university: "University",
        view: "View University",
        noName: "University information"
    },

    my: {
        home: "ပင်မစာမျက်နှာ",
        title: "တက္ကသိုလ်များ",
        description: "အဖွဲ့အစည်းအမျိုးအစားအလိုက် တက္ကသိုလ်များကို လေ့လာနိုင်ပါသည်။",
        loading: "တက္ကသိုလ်များကို ရယူနေပါသည်...",
        noMinistry: "ဝန်ကြီးဌာန အချက်အလက် မတွေ့ရှိပါ။",
        noUniversities: "ထုတ်ပြန်ထားသော တက္ကသိုလ် မရှိသေးပါ။",
        error: "တက္ကသိုလ်များ ရယူ၍မရပါ။ ထပ်မံကြိုးစားပါ။",
        university: "တက္ကသိုလ်",
        view: "တက္ကသိုလ်ကြည့်ရန်",
        noName: "တက္ကသိုလ်အချက်အလက်"
    }

};


/* =====================================
   4. CURRENT LANGUAGE
===================================== */

let currentLanguage =
    localStorage.getItem("asn-language") || "my";

let universityData = [];
let institutionTypeData = [];


/* =====================================
   5. LANGUAGE UPDATE
===================================== */

function updateUniversityLanguage() {

    const t = universityTranslations[currentLanguage];

    document.documentElement.lang =
        currentLanguage === "my" ? "my" : "en";

    if (homeLink) {
        homeLink.textContent = t.home;
        homeLink.href = "index.html";
    }

    if (pageTitle) {
        pageTitle.textContent = t.title;
    }

    if (pageDescription) {
        pageDescription.textContent = t.description;
    }

    document.querySelectorAll(".lang-btn").forEach(button => {

        const language = button.dataset.lang;

        button.classList.toggle(
            "active",
            language === currentLanguage
        );

    });

    renderUniversities();

}


/* =====================================
   6. LANGUAGE BUTTONS
===================================== */

function setupUniversityLanguageButtons() {

    document.querySelectorAll(".lang-btn").forEach(button => {

        button.addEventListener("click", () => {

            const language = button.dataset.lang;

            if (!language) return;

            currentLanguage = language;

            localStorage.setItem(
                "asn-language",
                currentLanguage
            );

            updateUniversityLanguage();

        });

    });

}


/* =====================================
   7. LOAD MINISTRY INFORMATION
===================================== */

async function loadMinistryInformation() {

    if (!ministryId) {

        if (ministryName) {
            ministryName.textContent =
                universityTranslations[currentLanguage].noMinistry;
        }

        return false;
    }

    const { data, error } = await db
        .from("ministries")
        .select("id,name_en,name_mm")
        .eq("id", ministryId)
        .eq("is_active", true)
        .maybeSingle();

    if (error || !data) {

        if (ministryName) {
            ministryName.textContent =
                universityTranslations[currentLanguage].noMinistry;
        }

        console.error("Ministry loading error:", error);

        return false;
    }

    if (ministryName) {

        ministryName.textContent =
            currentLanguage === "my"
                ? (data.name_mm || data.name_en)
                : (data.name_en || data.name_mm);

    }

    return true;

}


/* =====================================
   8. LOAD INSTITUTION TYPES
===================================== */

async function loadInstitutionTypes() {

    const { data, error } = await db
        .from("institution_types")
        .select("id,name_en,name_mm")
        .eq("is_active", true);

    if (error) {

        console.error(
            "Institution type loading error:",
            error
        );

        institutionTypeData = [];

        return;
    }

    institutionTypeData = data || [];

}


/* =====================================
   9. LOAD UNIVERSITIES
===================================== */

async function loadUniversities() {

    if (!ministryId) return;

    if (universityStatus) {
        universityStatus.textContent =
            universityTranslations[currentLanguage].loading;
    }

    const { data, error } = await db
        .from("universities")
        .select("id,ministry_id,institution_type_id,slug,status")
        .eq("ministry_id", ministryId)
        .eq("status", "published")
        .order("slug", { ascending: true });

    if (error) {

        console.error("University loading error:", error);

        universityData = [];

        if (universityStatus) {
            universityStatus.textContent =
                universityTranslations[currentLanguage].error;
        }

        renderUniversities();

        return;
    }

    universityData = data || [];

    renderUniversities();

}


/* =====================================
   10. GET INSTITUTION TYPE NAME
===================================== */

function getInstitutionTypeName(typeId) {

    const type = institutionTypeData.find(
        item => item.id === typeId
    );

    if (!type) {

        return currentLanguage === "my"
            ? "အခြားအဖွဲ့အစည်းများ"
            : "Other Institutions";

    }

    return currentLanguage === "my"
        ? (type.name_mm || type.name_en)
        : (type.name_en || type.name_mm);

}


/* =====================================
   11. GET UNIVERSITY NAME
===================================== */

function getUniversityName(university) {

    /*
       University translations are not yet
       available in the current database.

       Use slug as temporary display name.
    */

    if (university.slug) {

        return university.slug
            .replace(/-/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());

    }

    return universityTranslations[currentLanguage].noName;

}


/* =====================================
   12. RENDER UNIVERSITIES
===================================== */

function renderUniversities() {

    if (!universityContainer) return;

    const t = universityTranslations[currentLanguage];

    universityContainer.innerHTML = "";

    if (universityData.length === 0) {

        if (universityStatus) {
            universityStatus.textContent = t.noUniversities;
        }

        return;
    }

    if (universityStatus) {
        universityStatus.textContent = "";
    }

    const groupedUniversities = {};

    universityData.forEach(university => {

        const typeId =
            university.institution_type_id || "other";

        if (!groupedUniversities[typeId]) {
            groupedUniversities[typeId] = [];
        }

        groupedUniversities[typeId].push(university);

    });


    Object.keys(groupedUniversities).forEach(typeId => {

        const section = document.createElement("section");

        section.className = "institution-section";


        const heading = document.createElement("h2");

        heading.className = "institution-heading";

        heading.textContent =
            getInstitutionTypeName(typeId);


        const grid = document.createElement("div");

        grid.className = "university-grid";


        groupedUniversities[typeId].forEach(university => {

            const card = document.createElement("a");

            card.className = "university-card";

            card.href =
                "university-profile.html?id=" +
                encodeURIComponent(university.id);


            const name = document.createElement("h3");

            name.className = "university-card-name";

            name.textContent =
                getUniversityName(university);


            const view = document.createElement("span");

            view.className = "university-card-link";

            view.textContent = t.view;


            card.appendChild(name);

            card.appendChild(view);

            grid.appendChild(card);

        });


        section.appendChild(heading);

        section.appendChild(grid);

        universityContainer.appendChild(section);

    });

}


/* =====================================
   13. INITIALIZE PAGE
===================================== */

async function initializeUniversitiesPage() {

    setupUniversityLanguageButtons();

    updateUniversityLanguage();

    if (!ministryId) {

        if (universityStatus) {
            universityStatus.textContent =
                universityTranslations[currentLanguage].noMinistry;
        }

        return;
    }

    const ministryLoaded =
        await loadMinistryInformation();

    if (!ministryLoaded) return;

    await loadInstitutionTypes();

    await loadUniversities();

}


/* =====================================
   14. START
===================================== */

initializeUniversitiesPage();
