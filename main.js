const whatsappNumber = "256751751465";
const pageSections = document.querySelectorAll(".page-section");
const navLinks = document.querySelectorAll(".navbar a");
const navbar = document.querySelector(".navbar");
const menuToggle = document.querySelector(".menu-toggle");
const typeTarget = document.querySelector(".text");

if (typeTarget) {
    const words = (typeTarget.dataset.words || "")
        .split(",")
        .map(word => word.trim())
        .filter(Boolean);
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const type = () => {
        const currentWord = words[wordIndex] || "";
        typeTarget.textContent = currentWord.slice(0, charIndex);

        if (!deleting && charIndex < currentWord.length) {
            charIndex += 1;
            setTimeout(type, 90);
            return;
        }

        if (deleting && charIndex > 0) {
            charIndex -= 1;
            setTimeout(type, 45);
            return;
        }

        if (!deleting) {
            deleting = true;
            setTimeout(type, 1200);
            return;
        }

        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 250);
    };

    if (words.length > 0) {
        type();
    }
}

const closeMenu = () => {
    if (!navbar || !menuToggle) return;
    navbar.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
};

const showPage = () => {
    const requestedPage = window.location.hash.replace("#", "") || "home";
    const pageExists = [...pageSections].some(section => section.id === requestedPage);
    const activePage = pageExists ? requestedPage : "home";

    pageSections.forEach(section => {
        const isActive = section.id === activePage;
        section.hidden = !isActive;
        section.classList.toggle("is-active", isActive);
    });

    navLinks.forEach(link => {
        const isActive = link.getAttribute("href") === `#${activePage}`;
        link.classList.toggle("active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    document.title = `${activePage.charAt(0).toUpperCase()}${activePage.slice(1)} | ACOWA ENOCK`;
    window.scrollTo({ top: 0, behavior: "auto" });
    closeMenu();
    document.dispatchEvent(new CustomEvent("pagechange", { detail: { page: activePage } }));
};

if (menuToggle && navbar) {
    menuToggle.addEventListener("click", () => {
        const open = !navbar.classList.contains("is-open");
        navbar.classList.toggle("is-open", open);
        menuToggle.classList.toggle("is-open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
}

navLinks.forEach(link => link.addEventListener("click", closeMenu));
window.addEventListener("hashchange", showPage);
showPage();

document.addEventListener("mousemove", event => {
    document.body.style.setProperty("--mouse-x", `${event.clientX}px`);
    document.body.style.setProperty("--mouse-y", `${event.clientY}px`);
});

const interestButtons = document.querySelectorAll(".interest-btn");
const selectedInterest = document.querySelector("#selected-interest");
const serviceSelect = document.querySelector("#service-select");
let activeInterest = "General Inquiry";

const syncInterest = interest => {
    activeInterest = interest || "General Inquiry";

    if (selectedInterest) {
        selectedInterest.textContent = activeInterest;
    }

    if (serviceSelect && [...serviceSelect.options].some(option => option.value === activeInterest)) {
        serviceSelect.value = activeInterest;
    }

    interestButtons.forEach(button => {
        button.classList.toggle("is-active", button.dataset.interest === activeInterest);
    });
};

interestButtons.forEach(button => {
    button.addEventListener("click", () => {
        syncInterest(button.dataset.interest);
        window.location.hash = "contact";
    });
});

if (serviceSelect) {
    serviceSelect.addEventListener("change", () => syncInterest(serviceSelect.value));
}

syncInterest(activeInterest);

const inquiryForm = document.querySelector("#inquiry-form");

if (inquiryForm) {
    const steps = [...inquiryForm.querySelectorAll(".wizard-step")];
    const progressItems = [...inquiryForm.querySelectorAll(".wizard-progress span")];
    const currentStepLabel = inquiryForm.querySelector("#current-step");
    const backButton = inquiryForm.querySelector(".wizard-back");
    const nextButton = inquiryForm.querySelector(".wizard-next");
    const sendButton = inquiryForm.querySelector(".wizard-send");
    const formAlert = inquiryForm.querySelector("#form-alert");
    const preview = inquiryForm.querySelector("#inquiry-preview");
    let currentStep = 0;

    const fieldValue = name => inquiryForm.elements[name]?.value.trim() || "";

    const updatePreview = () => {
        if (!preview) return;
        const items = [
            ["Client", fieldValue("clientName")],
            ["WhatsApp", fieldValue("clientPhone")],
            ["Location", fieldValue("location")],
            ["Service", fieldValue("service")],
            ["Timing", fieldValue("timing")],
            ["Budget", fieldValue("budget")]
        ];

        preview.replaceChildren(...items.map(([label, value]) => {
            const item = document.createElement("div");
            const key = document.createElement("span");
            const content = document.createElement("strong");
            item.className = "preview-item";
            key.textContent = label;
            content.textContent = value || "Not provided";
            item.append(key, content);
            return item;
        }));
    };

    const setAlert = message => {
        if (!formAlert) return;
        formAlert.textContent = message;
        formAlert.hidden = !message;
    };

    const validateStep = stepIndex => {
        const requiredFields = [...steps[stepIndex].querySelectorAll("[required]")];
        let firstInvalid = null;

        requiredFields.forEach(field => {
            const isValid = field.checkValidity();
            field.classList.toggle("is-invalid", !isValid);
            if (field.type === "checkbox") {
                field.closest(".form-consent")?.classList.toggle("is-invalid", !isValid);
            }
            if (!isValid && !firstInvalid) firstInvalid = field;
        });

        if (firstInvalid) {
            setAlert("Please complete all required fields before continuing.");
            firstInvalid.focus();
            return false;
        }

        setAlert("");
        return true;
    };

    const renderStep = () => {
        steps.forEach((step, index) => {
            const active = index === currentStep;
            step.hidden = !active;
            step.classList.toggle("is-active", active);
        });
        progressItems.forEach((item, index) => item.classList.toggle("is-active", index <= currentStep));
        currentStepLabel.textContent = String(currentStep + 1);
        backButton.hidden = currentStep === 0;
        nextButton.hidden = currentStep === steps.length - 1;
        sendButton.hidden = currentStep !== steps.length - 1;
        if (currentStep === steps.length - 1) updatePreview();
    };

    nextButton.addEventListener("click", () => {
        if (!validateStep(currentStep)) return;
        currentStep = Math.min(currentStep + 1, steps.length - 1);
        renderStep();
    });

    backButton.addEventListener("click", () => {
        setAlert("");
        currentStep = Math.max(currentStep - 1, 0);
        renderStep();
    });

    inquiryForm.addEventListener("input", event => {
        event.target.classList.remove("is-invalid");
        event.target.closest(".form-consent")?.classList.remove("is-invalid");
        setAlert("");
    });

    inquiryForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!validateStep(currentStep)) return;

        const message = [
            "Hello ACOWA ENOCK, I would like to request your services.",
            "",
            "CLIENT INFORMATION",
            `Name: ${fieldValue("clientName")}`,
            `WhatsApp: ${fieldValue("clientPhone")}`,
            `Location: ${fieldValue("location")}`,
            "",
            "PROJECT INFORMATION",
            `Service: ${fieldValue("service")}`,
            `Preferred timing: ${fieldValue("timing")}`,
            `Budget: ${fieldValue("budget")}`,
            `Details: ${fieldValue("projectDetails")}`
        ].join("\n");

        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });

    renderStep();
}
