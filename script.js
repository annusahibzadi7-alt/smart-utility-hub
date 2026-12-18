
// =====================================
// ToolHub V1.0 JavaScript
// Complete corrected version
// =====================================

(function () {
    "use strict";

    function initToolHub() {

        // =====================================
        // 1. Smooth scrolling for on-page links
        // =====================================

        document.querySelectorAll('a[href^="#"]').forEach((link) => {

            link.addEventListener("click", function (event) {

                const href = this.getAttribute("href");

                if (!href || href === "#") return;

                const targetId = href.slice(1);
                const targetElement = document.getElementById(targetId);

                if (!targetElement) return;

                event.preventDefault();

                targetElement.scrollIntoView({
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "auto"
                        : "smooth",
                    block: "start"
                });

            });

        });


        // =====================================
        // 2. Header shadow while scrolling
        // =====================================

        const header = document.querySelector("header");

        if (header) {

            const updateHeaderShadow = () => {

                header.style.boxShadow = window.scrollY > 50
                    ? "0 10px 30px rgba(0, 0, 0, 0.12)"
                    : "0 5px 20px rgba(0, 0, 0, 0.08)";

            };

            window.addEventListener("scroll", updateHeaderShadow, {
                passive: true
            });

            updateHeaderShadow();

        }


        // =====================================
        // 3. Button click animation
        // =====================================

        document.querySelectorAll(".btn, .tool-btn").forEach((button) => {

            button.addEventListener("click", function () {

                const previousTransform = this.style.transform;

                this.style.transform = "scale(0.96)";

                window.setTimeout(() => {

                    this.style.transform = previousTransform;

                }, 120);

            });

        });


        // =====================================
        // 4. Newsletter Form
        // No email service/backend connected yet
        // =====================================

        const newsletterForm = document.querySelector(".newsletter-form");

        if (newsletterForm) {

            newsletterForm.addEventListener("submit", function (event) {

                event.preventDefault();

                const emailInput = this.querySelector(
                    'input[type="email"], input'
                );

                if (!emailInput || !emailInput.value.trim()) {

                    window.alert("Please enter your email address.");

                    return;

                }

                window.alert(
                    "Newsletter sign-up is not connected yet. Your email has not been submitted."
                );

            });

        }


        // =====================================
        // 5. Animated Statistics Counters
        // =====================================

        const counters = document.querySelectorAll(".stat-box h2");

        const statsSection = document.querySelector(".stats");

        const counterFrames = 200;

        let countersStarted = false;


        function animateCounter(counter) {

            const originalText = counter.textContent.trim();

            const match = originalText.match(/^(\d+(?:\.\d+)?)(.*)$/);

            if (!match) return;

            const target = Number(match[1]);

            const suffix = match[2];

            // Keep 24/7 unchanged
            if (!Number.isFinite(target) || suffix.startsWith("/")) {
                return;
            }

            if (target <= 0) return;

            let count = 0;

            const increment = target / counterFrames;


            function updateCounter() {

                count = Math.min(count + increment, target);

                if (count < target) {

                    counter.textContent = Math.ceil(count) + suffix;

                    window.requestAnimationFrame(updateCounter);

                } else {

                    counter.textContent = originalText;

                }

            }

            updateCounter();

        }


        function startCounters() {

            if (countersStarted || !counters.length) return;

            countersStarted = true;

            counters.forEach(animateCounter);

        }


        if (statsSection && counters.length) {

            if ("IntersectionObserver" in window) {

                const statsObserver = new IntersectionObserver(
                    (entries, observer) => {

                        entries.forEach((entry) => {

                            if (entry.isIntersecting) {

                                startCounters();

                                observer.disconnect();

                            }

                        });

                    },
                    { threshold: 0.15 }
                );

                statsObserver.observe(statsSection);

            } else {

                const checkStatsVisibility = () => {

                    if (
                        statsSection.getBoundingClientRect().top <
                        window.innerHeight
                    ) {

                        startCounters();

                        window.removeEventListener(
                            "scroll",
                            checkStatsVisibility
                        );

                    }

                };

                window.addEventListener(
                    "scroll",
                    checkStatsVisibility,
                    { passive: true }
                );

                checkStatsVisibility();

            }

        }


        // =====================================
        // 6. ToolHub Smart Search
        // =====================================

        const searchInput = document.querySelector(".search-box input");

        const searchButton = document.querySelector(".search-box button");

        const searchCards = document.querySelectorAll(
            ".category-card, .tool-card"
        );

        const searchSection = document.querySelector(".search-section");


        let noResultsMessage = null;


        if (searchSection && searchInput) {

            noResultsMessage = document.createElement("p");

            noResultsMessage.id = "noSearchResults";

            noResultsMessage.setAttribute("role", "status");

            noResultsMessage.setAttribute("aria-live", "polite");

            noResultsMessage.textContent =
                "No tools found. Try another search.";

            noResultsMessage.style.cssText =
                "display:none;color:#dc2626;margin-top:20px;font-weight:500;";

            searchSection.appendChild(noResultsMessage);

        }


        function searchTools() {

            if (!searchInput) return null;

            const searchTerm = searchInput.value.trim().toLowerCase();

            let matchCount = 0;

            let firstMatch = null;


            searchCards.forEach((card) => {

                const cardText = card.textContent.toLowerCase();

                const matched =
                    searchTerm === "" || cardText.includes(searchTerm);

                card.style.display = matched ? "" : "none";


                if (matched && searchTerm !== "") {

                    matchCount += 1;

                    if (!firstMatch) {

                        firstMatch = card;

                    }

                }

            });


            if (noResultsMessage) {

                noResultsMessage.style.display =
                    searchTerm !== "" && matchCount === 0
                        ? "block"
                        : "none";

            }

            return firstMatch;

        }


        function scrollToFirstMatch() {

            const firstMatch = searchTools();

            if (firstMatch) {

                firstMatch.scrollIntoView({

                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",

                    block: "center"

                });

            }

        }


        if (searchInput) {

            searchInput.addEventListener("input", searchTools);


            searchInput.addEventListener("keydown", function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    scrollToFirstMatch();

                }

            });

        }


        if (searchButton) {

            searchButton.addEventListener("click", function (event) {

                event.preventDefault();

                scrollToFirstMatch();

            });

        }


        // =====================================
        // 7. Scroll Reveal Animation
        // =====================================

        const revealElements = document.querySelectorAll(
            ".category-card, .tool-card, .feature-box"
        );


        if ("IntersectionObserver" in window && revealElements.length) {

            const revealObserver = new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach((entry) => {

                        if (entry.isIntersecting) {

                            entry.target.style.opacity = "1";

                            entry.target.style.transform = "translateY(0)";

                            entry.target.style.transition =
                                "opacity 0.6s ease, transform 0.6s ease";

                            observer.unobserve(entry.target);

                        }

                    });

                },
                { threshold: 0.08 }
            );


            revealElements.forEach((element) => {

                revealObserver.observe(element);

            });

        } else {

            revealElements.forEach((element) => {

                element.style.opacity = "1";

                element.style.transform = "none";

            });

        }


        // =====================================
        // 8. Active Navigation Highlight
        // =====================================

        const pageSections = Array.from(
            document.querySelectorAll("section[id]")
        );

        const navLinks = document.querySelectorAll(
            'nav ul li a[href^="#"]'
        );


        function updateActiveNavigation() {

            let currentSectionId = "";


            pageSections.forEach((section) => {

                if (section.getBoundingClientRect().top <= 140) {

                    currentSectionId = section.id;

                }

            });


            navLinks.forEach((link) => {

                link.classList.remove("active");

                if (
                    currentSectionId &&
                    link.getAttribute("href") === "#" + currentSectionId
                ) {

                    link.classList.add("active");

                }

            });

        }


        if (pageSections.length && navLinks.length) {

            window.addEventListener(
                "scroll",
                updateActiveNavigation,
                { passive: true }
            );

            updateActiveNavigation();

        }


        // =====================================
        // 9. Button Ripple Effect
        // =====================================

        document.querySelectorAll(".btn, .tool-btn").forEach((button) => {

            button.addEventListener("click", function (event) {

                const rect = this.getBoundingClientRect();

                const ripple = document.createElement("span");

                ripple.className = "ripple";

                ripple.setAttribute("aria-hidden", "true");


                const clickX = event.clientX ||
                    (rect.left + rect.width / 2);

                const clickY = event.clientY ||
                    (rect.top + rect.height / 2);


                ripple.style.left = `${clickX - rect.left}px`;

                ripple.style.top = `${clickY - rect.top}px`;


                this.appendChild(ripple);

                window.setTimeout(() => {

                    ripple.remove();

                }, 600);

            });

        });


        // =====================================
        // 10. Console Branding
        // =====================================

        console.log(
            "%c ToolHub V1.0 Loaded Successfully 🚀",
            "color:#2563eb;font-size:16px;font-weight:bold;"
        );

    }


    // =====================================
    // Initialize after HTML loads
    // =====================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initToolHub,
            { once: true }
        );

    } else {

        initToolHub();

    }

})();
