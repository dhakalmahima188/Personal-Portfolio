const navbar = document.getElementById("navbar");
const backToTop = document.getElementById("backToTop");
const heroSection = document.getElementById("hero");
const mobileMenu = document.getElementById("mobileMenu");
const menuToggle = document.querySelector(".menu-toggle");
const languageToggle = document.getElementById("langToggle");
const themeToggle = document.getElementById("themeToggle");
const translatableNodes = document.querySelectorAll("[data-de]");
const germanyHeroImage = document.querySelector(".germany-hero img");
const heroName = document.querySelector(".hero-name");
const reducedMotionPreference = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

function typeHeroName() {
  const nameParts = [...heroName.children].map((element) => ({
    element,
    text: element.textContent,
  }));
  const name = nameParts.map((part) => part.text).join(" ");
  if (reducedMotionPreference.matches) return;

  heroName.setAttribute("aria-label", name);
  heroName.classList.add("is-typing");
  nameParts.forEach((part) => {
    part.element.textContent = "";
  });

  let partIndex = 0;
  let characterIndex = 0;
  const typeNextCharacter = () => {
    while (
      partIndex < nameParts.length &&
      characterIndex >= nameParts[partIndex].text.length
    ) {
      partIndex++;
      characterIndex = 0;
    }

    if (partIndex >= nameParts.length) return;
    const part = nameParts[partIndex];
    part.element.textContent += part.text[characterIndex];
    characterIndex++;
    window.setTimeout(typeNextCharacter, 90);
  };

  typeNextCharacter();
}

typeHeroName();

function setAccessibleLabel(element, label) {
  element.setAttribute("aria-label", label);
  element.title = label;
}

function setTheme(theme, savePreference = true) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  setAccessibleLabel(themeToggle, isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.innerHTML = isDark
    ? '<i class="fas fa-sun" aria-hidden="true"></i>'
    : '<i class="fas fa-moon" aria-hidden="true"></i>';

  if (savePreference) {
    try {
      localStorage.setItem("site-theme", isDark ? "dark" : "light");
    } catch (error) {
      console.error("Could not save the selected theme preference.", error);
    }
  }
}

setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light", false);
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

document
  .querySelectorAll("a[aria-label], button[aria-label]")
  .forEach((element) => {
    element.title = element.getAttribute("aria-label") || "";
  });

let sparkleCount = 0;
document.addEventListener("mousemove", (event) => {
  sparkleCount++;
  if (sparkleCount % 4 !== 0) return;

  const sparkle = document.createElement("div");
  sparkle.className = "sparkle";
  sparkle.style.left = `${event.clientX + (Math.random() * 10 - 5)}px`;
  sparkle.style.top = `${event.clientY + (Math.random() * 10 - 5)}px`;
  sparkle.style.width = sparkle.style.height = `${Math.random() * 4 + 3}px`;
  sparkle.style.background = [
    "var(--palette-sand)",
    "var(--palette-peach)",
    "var(--palette-blue)",
    "var(--palette-lavender)",
    "var(--palette-mint)",
    "var(--palette-pink)",
  ][Math.floor(Math.random() * 6)];
  document.body.appendChild(sparkle);
  setTimeout(() => sparkle.remove(), 600);
});

germanyHeroImage.addEventListener("error", () => {
  germanyHeroImage.style.display = "none";
});

translatableNodes.forEach((el) => {
  if (!el.dataset.en) {
    el.dataset.en = el.innerHTML;
  }
});

function setLanguage(language) {
  const isGerman = language === "de";
  document.documentElement.lang = language;
  languageToggle.setAttribute("aria-pressed", String(isGerman));
  setAccessibleLabel(
    languageToggle,
    isGerman ? "Auf Englisch wechseln" : "Switch to German",
  );
  languageToggle
    .querySelector(".lang-opt.en")
    .classList.toggle("active", !isGerman);
  languageToggle
    .querySelector(".lang-opt.de")
    .classList.toggle("active", isGerman);

  translatableNodes.forEach((el) => {
    el.innerHTML = isGerman ? el.dataset.de : el.dataset.en;
  });

  try {
    localStorage.setItem("site-language", language);
  } catch (error) {
    console.error("Could not save the selected language preference.", error);
  }
}

let savedLanguage = "en";
try {
  savedLanguage = localStorage.getItem("site-language") || "en";
} catch (error) {
  console.error("Could not read the saved language preference.", error);
}
setLanguage(savedLanguage === "de" ? "de" : "en");
languageToggle.addEventListener("click", () => {
  setLanguage(document.documentElement.lang === "de" ? "en" : "de");
});

const communityTabs = [...document.querySelectorAll(".community-tab")];

function selectCommunityTab(tab, moveFocus = false) {
  communityTabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
  });

  if (moveFocus) tab.focus();
}

communityTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectCommunityTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % communityTabs.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + communityTabs.length) % communityTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = communityTabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectCommunityTab(communityTabs[nextIndex], true);
  });
});

function updateNav() {
  const heroBottom = heroSection.getBoundingClientRect().bottom;
  const pastHero = heroBottom <= 80;
  const inFooter = document.getElementById("contact").getBoundingClientRect().top < window.innerHeight;
  const showNav = pastHero && !inFooter;
  navbar.classList.toggle("hidden", !showNav);
  navbar.classList.toggle("scrolled", showNav);
  backToTop.classList.toggle("visible", window.scrollY > 400);
}
window.addEventListener("scroll", updateNav);
updateNav();

function toggleMenu() {
  const isOpen = mobileMenu.classList.toggle("active");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  setAccessibleLabel(menuToggle, isOpen ? "Close menu" : "Open menu");
}
function closeMenu() {
  mobileMenu.classList.remove("active");
  menuToggle.setAttribute("aria-expanded", "false");
  setAccessibleLabel(menuToggle, "Open menu");
}
menuToggle.addEventListener("click", toggleMenu);
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});
document.querySelector(".scroll-btn").addEventListener("click", () => {
  document.getElementById("about").scrollIntoView({ behavior: "smooth" });
});
backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add("visible"), i * 80);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

let currentSlide = 0;
const track = document.getElementById("momentsTrack");
const totalSlides = track.children.length;
const dotsContainer = document.getElementById("carouselDots");

for (let i = 0; i < totalSlides; i++) {
  const dot = document.createElement("button");
  dot.className = "carousel-dot" + (i === 0 ? " active" : "");
  dot.type = "button";
  setAccessibleLabel(dot, `Go to moment ${i + 1}`);
  if (i === 0) dot.setAttribute("aria-current", "true");
  dot.addEventListener("click", () => goToSlide(i));
  dotsContainer.appendChild(dot);
}

function goToSlide(n) {
  currentSlide = n;
  track.style.transform = `translateX(-${n * 100}%)`;
  document.querySelectorAll(".carousel-dot").forEach((d, i) => {
    d.classList.toggle("active", i === n);
    if (i === n) d.setAttribute("aria-current", "true");
    else d.removeAttribute("aria-current");
  });
}
function nextSlide() {
  goToSlide((currentSlide + 1) % totalSlides);
}
function prevSlide() {
  goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
}
document
  .querySelector(".carousel-btn[aria-label='Previous moment']")
  .addEventListener("click", prevSlide);
document
  .querySelector(".carousel-btn[aria-label='Next moment']")
  .addEventListener("click", nextSlide);

const momentsCarousel = document.querySelector(".moments-carousel");
const autoplayToggle = document.querySelector(".carousel-autoplay-toggle");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let slideshowEnabled = !reducedMotion.matches;
let slideshowTimer = null;

function stopSlideshow() {
  if (slideshowTimer) clearInterval(slideshowTimer);
  slideshowTimer = null;
}

function startSlideshow() {
  if (
    !slideshowEnabled ||
    slideshowTimer ||
    document.hidden ||
    momentsCarousel.matches(":hover") ||
    momentsCarousel.matches(":focus-within")
  ) return;
  slideshowTimer = setInterval(nextSlide, 5000);
}

function updateAutoplayToggle() {
  autoplayToggle.setAttribute("aria-pressed", String(!slideshowEnabled));
  setAccessibleLabel(
    autoplayToggle,
    slideshowEnabled ? "Pause slideshow" : "Play slideshow",
  );
  autoplayToggle.innerHTML = slideshowEnabled
    ? '<i class="fas fa-pause" aria-hidden="true"></i>'
    : '<i class="fas fa-play" aria-hidden="true"></i>';
}

autoplayToggle.addEventListener("click", () => {
  slideshowEnabled = !slideshowEnabled;
  updateAutoplayToggle();
  if (slideshowEnabled) startSlideshow();
  else stopSlideshow();
});
momentsCarousel.addEventListener("mouseenter", stopSlideshow);
momentsCarousel.addEventListener("mouseleave", startSlideshow);
momentsCarousel.addEventListener("focusin", stopSlideshow);
momentsCarousel.addEventListener("focusout", (event) => {
  if (!momentsCarousel.contains(event.relatedTarget)) startSlideshow();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopSlideshow();
  else startSlideshow();
});
updateAutoplayToggle();
startSlideshow();

const galleryImages = document.querySelectorAll(".trek-gallery-item img");
const galleryItems = document.querySelectorAll(".trek-gallery-item");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCloseButton = document.querySelector(".lightbox-close");
let lightboxIndex = 0;
let lightboxTrigger = null;

galleryItems.forEach((item, index) => {
  const image = item.querySelector("img");
  setAccessibleLabel(item, `Open image: ${image.alt}`);
  item.addEventListener("click", () => openLightbox(index));
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(index);
    }
  });
});

function openLightbox(i) {
  lightboxTrigger = document.activeElement;
  lightboxIndex = i;
  lightboxImg.src = galleryImages[i].src;
  lightboxImg.alt = galleryImages[i].alt;
  lightboxCaption.textContent = `${i + 1} / ${galleryImages.length}`;
  lightbox.classList.add("active");
  document.body.style.overflow = "hidden";
  lightboxCloseButton.focus();
}
function closeLightbox() {
  lightbox.classList.remove("active");
  document.body.style.overflow = "";
  if (lightboxTrigger instanceof HTMLElement) lightboxTrigger.focus();
}
function lightboxNav(dir) {
  lightboxIndex =
    (lightboxIndex + dir + galleryImages.length) % galleryImages.length;
  lightboxImg.src = galleryImages[lightboxIndex].src;
  lightboxImg.alt = galleryImages[lightboxIndex].alt;
  lightboxCaption.textContent = `${lightboxIndex + 1} / ${galleryImages.length}`;
}
document
  .querySelector(".lightbox-close")
  .addEventListener("click", closeLightbox);
document
  .querySelector(".lightbox-prev")
  .addEventListener("click", () => lightboxNav(-1));
document
  .querySelector(".lightbox-next")
  .addEventListener("click", () => lightboxNav(1));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("active")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") lightboxNav(1);
  if (e.key === "ArrowLeft") lightboxNav(-1);
  if (e.key === "Tab") {
    const controls = [...lightbox.querySelectorAll("button")];
    const firstControl = controls[0];
    const lastControl = controls[controls.length - 1];
    if (e.shiftKey && document.activeElement === firstControl) {
      e.preventDefault();
      lastControl.focus();
    } else if (!e.shiftKey && document.activeElement === lastControl) {
      e.preventDefault();
      firstControl.focus();
    }
  }
});

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-target"));
        const duration = 1500;
        const start = performance.now();
        const animate = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent =
            Math.floor(eased * target) + (target >= 100 ? "+" : "");
          if (progress < 1) requestAnimationFrame(animate);
          else el.textContent = target + (target >= 100 ? "+" : "");
        };
        requestAnimationFrame(animate);
        counterObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.5 },
);

document
  .querySelectorAll(".stat-number[data-target]")
  .forEach((el) => counterObserver.observe(el));

let currentPoem = 0;
const poemTrack = document.getElementById("poemTrack");
const totalPoems = poemTrack.children.length;
const poemCounter = document.getElementById("poemCounter");

function goToPoem(n) {
  currentPoem = n;
  poemTrack.style.transform = `translateX(-${n * 100}%)`;
  poemCounter.textContent = `${n + 1} / ${totalPoems}`;
}
function nextPoem() {
  goToPoem((currentPoem + 1) % totalPoems);
}
function prevPoem() {
  goToPoem((currentPoem - 1 + totalPoems) % totalPoems);
}
document
  .querySelector(".poem-nav-btn[aria-label='Previous poem']")
  .addEventListener("click", prevPoem);
document
  .querySelector(".poem-nav-btn[aria-label='Next poem']")
  .addEventListener("click", nextPoem);

let currentTrek = 0;
const trekTrack = document.getElementById("trekTrack");
const totalTreks = trekTrack ? trekTrack.children.length : 0;
const trekCounter = document.getElementById("trekCounter");

function goToTrek(n) {
  if (!trekTrack || totalTreks === 0) return;
  currentTrek = (n + totalTreks) % totalTreks;
  trekTrack.style.transform = `translateX(-${currentTrek * 100}%)`;
  if (trekCounter) trekCounter.textContent = `${currentTrek + 1} / ${totalTreks}`;
}
function nextTrek() {
  goToTrek(currentTrek + 1);
}
function prevTrek() {
  goToTrek(currentTrek - 1);
}

document
  .querySelector(".trek-carousel-btn[aria-label='Previous travel story']")
  .addEventListener("click", prevTrek);
document
  .querySelector(".trek-carousel-btn[aria-label='Next travel story']")
  .addEventListener("click", nextTrek);
