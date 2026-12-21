
/* =====================================
   ASN 2.0
   INQUIRY PAGE
   Supabase + EN/MM + Feedback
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

const inquiryForm =
    document.getElementById("inquiryForm");

const formMessage =
    document.getElementById("formMessage");

const submitButton =
    document.getElementById("submitButton");

const ratingValue =
    document.getElementById("ratingValue");

const ratingText =
    document.getElementById("ratingText");

const starButtons =
    document.querySelectorAll(".star-btn");


/* =====================================
   3. TRANSLATIONS
===================================== */

const inquiryTranslations = {

    en: {

        title: "Inquiry & Feedback",

        description:
            "Contact ASN or send us your feedback and suggestions.",

        home: "← Home",

        formTitle: "Send an Inquiry",

        formDescription:
            "Please complete the following information.",

        name: "Full Name",

        email: "Email Address",

        subject: "Subject",

        type: "Inquiry Type",

        typePlaceholder: "Select Inquiry Type",

        general: "General Inquiry",

        university: "University Information",

        technical: "Technical Support",

        feedback: "Feedback / Suggestion",

        other: "Other",

        message: "Message",

        ratingTitle: "Rate Your Experience",

        ratingDescription:
            "Rate your experience with the ASN Website.",

        ratingSelect: "Please select a rating.",

        ratingNames: [
            "",
            "1 - Poor",
            "2 - Fair",
            "3 - Good",
            "4 - Very Good",
            "5 - Excellent"
        ],

        submit: "Submit Inquiry",

        sending: "Sending...",

        success:
            "Your inquiry has been submitted successfully.",

        error:
            "Unable to submit your inquiry. Please try again.",

        invalid:
            "Please complete all required fields.",

        ratingInvalid:
            "Please select a 5-star rating.",

        footer:
            "© 2026 Academic Society Network (ASN)"

    },


    my: {

        title: "စုံစမ်းမေးမြန်းခြင်းနှင့် အကြံပြုချက်",

        description:
            "ASN သို့ ဆက်သွယ်မေးမြန်းခြင်းနှင့် အကြံပြုချက်များ ပေးပို့နိုင်ပါသည်။",

        home: "← ပင်မစာမျက်နှာ",

        formTitle: "စုံစမ်းမေးမြန်းရန်",

        formDescription:
            "အောက်ပါအချက်အလက်များကို ဖြည့်စွက်ပေးပါ။",

        name: "အမည်",

        email: "အီးမေးလ်လိပ်စာ",

        subject: "အကြောင်းအရာ",

        type: "မေးမြန်းမှုအမျိုးအစား",

        typePlaceholder: "အမျိုးအစားရွေးချယ်ပါ",

        general: "အထွေထွေမေးမြန်းခြင်း",

        university: "တက္ကသိုလ်အချက်အလက်",

        technical: "နည်းပညာအကူအညီ",

        feedback: "အကြံပြုချက်",

        other: "အခြား",

        message: "အသေးစိတ်အကြောင်းအရာ",

        ratingTitle: "အတွေ့အကြုံ အဆင့်သတ်မှတ်ရန်",

        ratingDescription:
            "ASN Website အသုံးပြုမှုအတွေ့အကြုံကို အဆင့်သတ်မှတ်ပေးပါ။",

        ratingSelect: "ကြယ်ပွင့်အဆင့် ရွေးချယ်ပေးပါ။",

        ratingNames: [
            "",
            "၁ - မကောင်းပါ",
            "၂ - သင့်တင့်ပါသည်",
            "၃ - ကောင်းပါသည်",
            "၄ - အလွန်ကောင်းပါသည်",
            "၅ - အထူးကောင်းမွန်ပါသည်"
        ],

        submit: "ပေးပို့ရန်",

        sending: "ပေးပို့နေပါသည်...",

        success:
            "သင်၏ မေးမြန်းချက်ကို အောင်မြင်စွာ ပေးပို့ပြီးပါပြီ။",

        error:
            "ပေးပို့၍မရပါ။ ထပ်မံကြိုးစားကြည့်ပါ။",

        invalid:
            "လိုအပ်သော အချက်အလက်များကို ဖြည့်စွက်ပေးပါ။",

        ratingInvalid:
            "ကြယ်ပွင့်အဆင့် ရွေးချယ်ပေးပါ။",

        footer:
            "© 2026 Academic Society Network (ASN)"

    }

};


/* =====================================
   4. CURRENT LANGUAGE
===================================== */

let currentLanguage =
    localStorage.getItem("asn-language") || "my";


/* =====================================
   5. UPDATE LANGUAGE
===================================== */

function updateInquiryLanguage() {

    const t = inquiryTranslations[currentLanguage];


    const textElements = {

        pageTitle: t.title,

        pageDescription: t.description,

        homeLink: t.home,

        formTitle: t.formTitle,

        formDescription: t.formDescription,

        nameLabel: t.name,

        emailLabel: t.email,

        subjectLabel: t.subject,

        typeLabel: t.type,

        typePlaceholder: t.typePlaceholder,

        generalOption: t.general,

        universityOption: t.university,

        technicalOption: t.technical,

        feedbackOption: t.feedback,

        otherOption: t.other,

        messageLabel: t.message,

        ratingTitle: t.ratingTitle,

        ratingDescription: t.ratingDescription,

        submitButton: t.submit,

    };


    Object.entries(textElements).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    });


    document.querySelectorAll(".lang-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.lang === currentLanguage
        );

    });


    const footer = document.querySelector("footer p");

    if (footer) {

        footer.textContent = t.footer;

    }


    if (Number(ratingValue.value) === 0) {

        ratingText.textContent = t.ratingSelect;

    } else {

        ratingText.textContent =
            t.ratingNames[Number(ratingValue.value)];

    }

}


/* =====================================
   6. LANGUAGE BUTTONS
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

            updateInquiryLanguage();

        });

    });

}


/* =====================================
   7. STAR RATING
===================================== */

function setupStarRating() {

    starButtons.forEach(button => {

        button.addEventListener("click", () => {

            const rating =
                Number(button.dataset.rating);

            ratingValue.value = rating;

            updateStars(rating);

        });

    });

}


function updateStars(rating) {

    const t = inquiryTranslations[currentLanguage];

    starButtons.forEach(button => {

        const value =
            Number(button.dataset.rating);

        button.classList.toggle(
            "selected",
            value <= rating
        );

    });


    ratingText.textContent =
        t.ratingNames[rating];

}


/* =====================================
   8. FORM MESSAGE
===================================== */

function showFormMessage(message, type) {

    formMessage.textContent = message;

    formMessage.className =
        "form-message " + type;

}


/* =====================================
   9. VALIDATE FORM
===================================== */

function validateInquiryForm() {

    const t = inquiryTranslations[currentLanguage];

    const name =
        document.getElementById("fullName").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const subject =
        document.getElementById("subject").value.trim();

    const inquiryType =
        document.getElementById("inquiryType").value;

    const message =
        document.getElementById("message").value.trim();

    const rating =
        Number(ratingValue.value);


    if (
        !name ||
        !email ||
        !subject ||
        !inquiryType ||
        !message
    ) {

        showFormMessage(t.invalid, "error");

        return false;

    }


    if (!document.getElementById("email").checkValidity()) {

        showFormMessage(t.invalid, "error");

        return false;

    }


    if (rating < 1 || rating > 5) {

        showFormMessage(t.ratingInvalid, "error");

        return false;

    }


    return true;

}


/* =====================================
   10. SUBMIT INQUIRY
===================================== */

async function submitInquiry(event) {

    event.preventDefault();


    if (!validateInquiryForm()) return;


    const t = inquiryTranslations[currentLanguage];


    submitButton.disabled = true;

    submitButton.textContent = t.sending;


    const inquiryData = {

        full_name:
            document.getElementById("fullName").value.trim(),

        email:
            document.getElementById("email").value.trim(),

        subject:
            document.getElementById("subject").value.trim(),

        inquiry_type:
            document.getElementById("inquiryType").value,

        message:
            document.getElementById("message").value.trim(),

        rating:
            Number(ratingValue.value),

        status: "new"

    };


    try {

        const { error } = await db

            .from("inquiries")

            .insert(inquiryData);


        if (error) {

            console.error(
                "Inquiry submission error:",
                error
            );

            showFormMessage(t.error, "error");

            return;

        }


        inquiryForm.reset();

        ratingValue.value = 0;

        updateStars(0);

        showFormMessage(t.success, "success");


    } catch (error) {

        console.error(
            "Unexpected inquiry error:",
            error
        );

        showFormMessage(t.error, "error");

    } finally {

        submitButton.disabled = false;

        submitButton.textContent = t.submit;

    }

}


/* =====================================
   11. INITIALIZE PAGE
===================================== */

function initializeInquiryPage() {

    setupLanguageButtons();

    setupStarRating();

    updateInquiryLanguage();


    if (inquiryForm) {

        inquiryForm.addEventListener(
            "submit",
            submitInquiry
        );

    }

}


/* =====================================
   12. START
===================================== */

initializeInquiryPage();
