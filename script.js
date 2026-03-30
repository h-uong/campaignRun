// Elements
const horizontal = document.querySelector(".horizontal");
const runner = document.querySelector(".runner");
const track = document.querySelector(".track");
const runnerImg = document.getElementById("runnerImg");
const wrapper = document.querySelector(".scroll-wrapper");
const milestones = document.querySelectorAll(".milestone");
const sections = document.querySelectorAll(".panel");

// Runner frames
const frames = ["runner01.svg", "runner02.svg", "runner03.svg"];

let frame = 0;
let lastFrameTime = 0;

let scrollVelocity = 0;
let lastScrollY = window.scrollY;

// POSITION MILESTONES
milestones.forEach((dot, index) => {
  const percent = index / (milestones.length - 1);
  dot.style.left = `${percent * 100}%`;
});

// CLICK → SCROLL TO SECTION
milestones.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    const maxScroll = wrapper.offsetHeight - window.innerHeight;
    const targetProgress = index / (sections.length - 1);
    const targetScroll = targetProgress * maxScroll;

    window.scrollTo({
      top: targetScroll,
      behavior: "smooth"
    });
  });
});

// SCROLL HANDLER
window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const maxScroll = wrapper.offsetHeight - window.innerHeight;

  const scrollProgress = scrollTop / maxScroll;

  // Fade-in sections based on scroll progress
  sections.forEach((section, index) => {
    // skip first and last panels
    if (index === 0 || index === sections.length - 1) return;

    const sectionStart = index / (sections.length - 1);
    const offset = 0.08; // controls when animation starts

    if (scrollProgress >= sectionStart - offset) {
      section.classList.add("in-view");
    }
  });

  // Horizontal movement
  const maxTranslate = horizontal.scrollWidth - window.innerWidth;
  horizontal.style.transform = `translateX(-${scrollProgress * maxTranslate}px)`;

  // Runner movement (WITH EXIT)
  const trackWidth = track.offsetWidth;
  const runnerWidth = runner.offsetWidth;

  const exitDistance = 100; // 👈 adjust how far it runs past finish
  const maxRunnerMove = trackWidth - runnerWidth + exitDistance;

  const yOffset = -18;

  runner.style.transform = `
    translateX(${scrollProgress * maxRunnerMove}px)
    translateY(${yOffset}px)
  `;

  // Fade out near end (optional but nice)
  let opacity = 1;
  if (scrollProgress > 0.9) {
    opacity = 1 - (scrollProgress - 0.9) * 10;
    opacity = Math.max(opacity, 0);
  }
  runner.style.opacity = opacity;

  // Scroll velocity (for animation speed)
  const currentScrollY = scrollTop;
  scrollVelocity = Math.abs(currentScrollY - lastScrollY);
  lastScrollY = currentScrollY;

  // Active milestone
  let currentIndex = Math.round(scrollProgress * (milestones.length - 1));

  milestones.forEach((dot, i) => {
    dot.classList.toggle("active", i === currentIndex);
  });
});

// RUNNER ANIMATION LOOP (always running)
function animate(time) {
  let baseSpeed = 180; // idle speed
  let speedBoost = Math.min(scrollVelocity * 8, 120);
  let frameDuration = baseSpeed - speedBoost;

  frameDuration = Math.max(60, frameDuration);

  if (time - lastFrameTime > frameDuration) {
    frame = (frame + 1) % frames.length;
    runnerImg.src = frames[frame];
    lastFrameTime = time;
  }

  // slow down gradually after scroll
  scrollVelocity *= 0.9;

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);


//Accessible keyboard scroll
window.addEventListener("keydown", (e) => {
  const scrollAmount = window.innerHeight * 0.6;

  if (e.key === "ArrowDown" || e.key === "ArrowRight") {
    window.scrollBy({ top: scrollAmount, behavior: "smooth" });
  }

  if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
    window.scrollBy({ top: -scrollAmount, behavior: "smooth" });
  }
});

//Milestones keyboard clickable
milestones.forEach((dot, index) => {
  dot.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      dot.click();
    }
  });
});

//Mouse roller smooth scrolling
window.addEventListener("wheel", (e) => {
  e.preventDefault();

  window.scrollBy({
    top: e.deltaY * 1.2,
    behavior: "smooth"
  });
}, { passive: false });
