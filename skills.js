const skillCards = document.querySelectorAll(".skills-card");
const scrollProgress = document.querySelector(".scroll-progress");
const interactiveCards = document.querySelectorAll(".skills-card, .portfolio-card");

if ("IntersectionObserver" in window) {
    const cardObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");

                const progressBar = entry.target.querySelector(".skills-progress-fill");
                if (progressBar && !progressBar.dataset.animated) {
                    const target = parseInt(progressBar.dataset.progress || "0", 10);
                    progressBar.dataset.animated = "true";
                    requestAnimationFrame(() => {
                        progressBar.style.width = `${target}%`;
                    });
                }

                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px"
    });

    skillCards.forEach(card => cardObserver.observe(card));
} else {
    skillCards.forEach(card => {
        card.classList.add("is-visible");
        const progressBar = card.querySelector(".skills-progress-fill");
        if (progressBar) {
            const target = parseInt(progressBar.dataset.progress || "0", 10);
            progressBar.style.width = `${target}%`;
        }
    });
}

const updateScrollUi = () => {
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const width = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

    if (scrollProgress) {
        scrollProgress.style.width = `${width}%`;
    }
};

window.addEventListener("scroll", updateScrollUi);
document.addEventListener("pagechange", updateScrollUi);
updateScrollUi();

interactiveCards.forEach(card => {
    card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
        const percentX = ((event.clientX - rect.left) / rect.width) * 100;
        const percentY = ((event.clientY - rect.top) / rect.height) * 100;
        const baseHue = parseFloat(getComputedStyle(card).getPropertyValue("--cursor-hue")) || 140;
        const baseHueTwo = parseFloat(getComputedStyle(card).getPropertyValue("--cursor-hue-two")) || 190;
        const dynamicHue = (baseHue + percentX * 0.35 + percentY * 0.15) % 360;
        const dynamicHueTwo = (baseHueTwo + percentY * 0.4 + percentX * 0.12) % 360;

        card.style.setProperty("--cursor-x", `${percentX}%`);
        card.style.setProperty("--cursor-y", `${percentY}%`);
        card.style.setProperty("--cursor-hue", dynamicHue.toFixed(2));
        card.style.setProperty("--cursor-hue-two", dynamicHueTwo.toFixed(2));
        card.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.removeProperty("--cursor-x");
        card.style.removeProperty("--cursor-y");
        card.style.removeProperty("--cursor-hue");
        card.style.removeProperty("--cursor-hue-two");
        card.style.transform = "";
    });
});
