// =====================================
// ToolHub V1.0 JavaScript
// Part 1 - Basic Functionality
// =====================================


// Smooth scroll for navigation links

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function(e) {

        const target = this.getAttribute("href");

        if (target === "#") return;

        e.preventDefault();

        document.querySelector(target).scrollIntoView({

            behavior: "smooth"

        });

    });

});


// Header shadow while scrolling

const header = document.querySelector("header");

window.addEventListener("scroll", () => {

    if(window.scrollY > 50){

        header.style.boxShadow = "0 10px 30px rgba(0,0,0,.12)";

    }else{

        header.style.boxShadow = "0 5px 20px rgba(0,0,0,.08)";

    }

});


// Button click animation

const buttons = document.querySelectorAll(".btn,.tool-btn");

buttons.forEach(button=>{

    button.addEventListener("click",function(){

        this.style.transform="scale(.96)";

        setTimeout(()=>{

            this.style.transform="scale(1)";

        },120);

    });

});


// Newsletter Form

const newsletterForm = document.querySelector(".newsletter-form");

if(newsletterForm){

newsletterForm.addEventListener("submit",function(e){

e.preventDefault();

const email=this.querySelector("input").value.trim();

if(email===""){

alert("Please enter your email address.");

return;

}

alert("Thank you for subscribing!");

this.reset();

});

}
// =====================================
// Part 2 - Animations + Search + UI Effects
// =====================================


// ==========================
// Animated Counter
// ==========================

const counters = document.querySelectorAll(".stat-box h2");

const speed = 200;


function animateCounter(counter) {

    const originalText = counter.innerText.trim();

    const match = originalText.match(/^(\d+(?:\.\d+)?)(.*)$/);

    if (!match) return;

    const target = Number(match[1]);
    const suffix = match[2];

    // Keep values like 24/7 unchanged
    if (!Number.isFinite(target) || suffix.startsWith("/")) {
        return;
    }

    let count = 0;

    const increment = target / speed;

    const updateCounter = () => {

        count += increment;

        if (count < target) {

            counter.innerText = Math.ceil(count) + suffix;

            requestAnimationFrame(updateCounter);

        } else {

            counter.innerText = originalText;

        }

    };

    updateCounter();

}

    updateCounter();

}


// Run counter when section is visible

const statsSection = document.querySelector(".stats");

let counterStarted = false;

window.addEventListener("scroll", () => {

    const sectionTop = statsSection.getBoundingClientRect().top;

    const screenHeight = window.innerHeight;

    if (sectionTop < screenHeight && !counterStarted) {

        counters.forEach(counter => animateCounter(counter));

        counterStarted = true;

    }

});



// ==========================
// ToolHub Smart Search
// Categories + Individual Tools
// ==========================

const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

const allSearchCards = document.querySelectorAll(
    ".category-card, .tool-card"
);

const searchSection = document.querySelector(".search-section");

let noResults = document.createElement("p");

noResults.id = "noSearchResults";
noResults.textContent = "No tools found. Try another search.";
noResults.style.cssText =
    "display:none;color:#dc2626;margin-top:20px;font-weight:500;";

if (searchSection) {
    searchSection.appendChild(noResults);
}

function searchTools() {

    if (!searchInput) return;

    const value = searchInput.value.trim().toLowerCase();

    let matchCount = 0;
    let firstMatch = null;

    allSearchCards.forEach(card => {

        const text = card.textContent.toLowerCase();

        const matched = value === "" || text.includes(value);

        card.style.display = matched ? "" : "none";

        if (matched && value !== "") {
            matchCount++;

            if (!firstMatch) {
                firstMatch = card;
            }
        }

    });

    if (noResults) {
        noResults.style.display =
            value !== "" && matchCount === 0 ? "block" : "none";
    }

    return firstMatch;
}

// Live search while typing
if (searchInput) {
    searchInput.addEventListener("input", searchTools);

    // Search when Enter is pressed
    searchInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            const firstMatch = searchTools();

            if (firstMatch) {
                firstMatch.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }
        }
    });
}

// Search button
if (searchButton) {
    searchButton.addEventListener("click", function() {

        const firstMatch = searchTools();

        if (firstMatch) {
            firstMatch.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

    });
}



// ==========================
// Scroll Reveal Animation
// ==========================

const revealElements = document.querySelectorAll(
    ".category-card, .tool-card, .feature-box"
);

const revealOnScroll = () => {

    revealElements.forEach(el => {

        const elementTop = el.getBoundingClientRect().top;

        const windowHeight = window.innerHeight;

        if (elementTop < windowHeight - 100) {

            el.style.opacity = "1";

            el.style.transform = "translateY(0)";

            el.style.transition = "0.6s ease";

        } else {

            el.style.opacity = "0";

            el.style.transform = "translateY(30px)";

        }

    });

};

window.addEventListener("scroll", revealOnScroll);

// initial call
revealOnScroll();
// =====================================
// Part 3 - Final Polish & Professional Setup
// =====================================


// ==========================
// Active Nav Highlight (Scroll Spy)
// ==========================

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll("nav ul li a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop - 120;

        const sectionHeight = section.clientHeight;

        if (pageYOffset >= sectionTop) {

            current = section.getAttribute("id");
        }

    });

    navLinks.forEach(link => {

        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + current) {

            link.classList.add("active");
        }

    });

});


// ==========================
// Smooth Button Ripple Effect (Optional UI polish)
// ==========================

document.querySelectorAll(".btn, .tool-btn").forEach(btn => {

    btn.addEventListener("click", function (e) {

        let ripple = document.createElement("span");

        ripple.classList.add("ripple");

        this.appendChild(ripple);

        let x = e.clientX - e.target.offsetLeft;

        let y = e.clientY - e.target.offsetTop;

        ripple.style.left = `${x}px`;

        ripple.style.top = `${y}px`;

        setTimeout(() => {

            ripple.remove();

        }, 600);

    });

});


// ==========================
// Console Branding (Optional)
// ==========================

console.log("%c ToolHub V1.0 Loaded Successfully 🚀", 
"color: #2563eb; font-size: 16px; font-weight: bold;");
