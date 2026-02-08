gsap.registerPlugin(ScrollTrigger, Flip);

/* ================= LENIS SETUP ================= */

const lenis = new Lenis({
  duration: 0.8,      // Faster scroll (default is 1.2)
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),  // Snappy easing
  wheelMultiplier: 1.2,  // More responsive to scroll input
});

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ================= INIT FUNCTION ================= */

const initNavbarAnimations = () => {
  const navbarBg = document.querySelector(".navbar-background");
  const navbarItems = document.querySelector(".navbar-items");
  const navbarLinks = document.querySelectorAll(".navbar-links");
  const navbarLogo = document.querySelector(".navbar-logo");

  const isDesktop = window.innerWidth >= 720;

  if (!isDesktop) {
    navbarLogo.classList.add("navbar-logo-pinned");
    navbarLinks.forEach((link) => link.classList.add("navbar-links-pinned"));

    gsap.set(navbarLogo, { width: 250 });
    gsap.set([navbarBg, navbarItems], {
      width: "100%",
      height: "100svh",
    });

    return;
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const initialWidth = navbarBg.offsetWidth;
  const initialHeight = navbarBg.offsetHeight;

  const initialLinksWidths = Array.from(navbarLinks).map(
    (link) => link.offsetWidth
  );

  // Get initial state for logo
  const logoState = Flip.getState(navbarLogo);
  
  // Get initial state for links (combine both link containers)
  const linksState = Flip.getState(navbarLinks);

  // Apply pinned classes
  navbarLogo.classList.add("navbar-logo-pinned");
  navbarLinks.forEach((link) => link.classList.add("navbar-links-pinned"));

  gsap.set(navbarLogo, { width: 250 });

  // Create flip animation for logo (center to left)
  const logoFlip = Flip.from(logoState, {
    duration: 1,
    ease: "none",
    paused: true,
  });

  // Create flip animation for links (center to right)
  const linksFlip = Flip.from(linksState, {
    duration: 1,
    ease: "none",
    paused: true,
  });

  ScrollTrigger.create({
    trigger: ".navbar-backdrop",
    start: "top top",
    end: `+=${viewportHeight}px`,
    scrub: 1,

    onUpdate: (self) => {
      const progress = self.progress;

      gsap.set([navbarBg, navbarItems], {
        width: gsap.utils.interpolate(initialWidth, viewportWidth, progress),
        height: gsap.utils.interpolate(
          initialHeight,
          viewportHeight,
          progress
        ),
      });

      // Animate both logo and links
      logoFlip.progress(progress);
      linksFlip.progress(progress);
    },
  });
};

/* ================= EVENT LISTENERS ================= */

document.addEventListener("DOMContentLoaded", () => {
  initNavbarAnimations();
  initSVGStrokeAnimation();
});

/* ================= SVG STROKE ANIMATION ================= */

const initSVGStrokeAnimation = () => {
  const path = document.getElementById("stroke-path");
  
  if (!path) return;
  
  const pathLength = path.getTotalLength();

  // Set initial state - stroke is hidden
  path.style.strokeDasharray = pathLength;
  path.style.strokeDashoffset = pathLength;

  // Animate stroke on scroll
  gsap.to(path, {
    strokeDashoffset: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".spotlight",
      start: "top 80%",
      end: "bottom 20%",
      scrub: 1.5,
    },
  });
};

let timer;

window.addEventListener("resize", () => {
  clearTimeout(timer);

  timer = setTimeout(() => {
    ScrollTrigger.getAll().forEach((t) => t.kill());

    const navbarBg = document.querySelector(".navbar-background");
    const navbarItems = document.querySelector(".navbar-items");
    const navbarLinks = document.querySelectorAll(".navbar-links");
    const navbarLogo = document.querySelector(".navbar-logo");

    gsap.set([navbarBg, navbarItems, navbarLogo, ...navbarLinks], {
      clearProps: "all",
    });

    navbarLogo.classList.remove("navbar-logo-pinned");
    navbarLinks.forEach((link) => link.classList.remove("navbar-links-pinned"));

    initNavbarAnimations();
  }, 250);
});

