const experienceLead = document.querySelector("[data-experience-transition]");
const experienceJourney = document.querySelector("#del-fuego");
const experienceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let experienceFrame = 0;

function updateExperienceTransition() {
  experienceFrame = 0;
  if (document.documentElement.classList.contains("motion-paused")) {
    experienceLead.style.removeProperty("--experience-photo-y");
    experienceLead.style.removeProperty("--experience-warmth");
    experienceJourney.style.removeProperty("--experience-rise");
    return;
  }

  const bounds = experienceLead.getBoundingClientRect();
  const photoProgress = Math.max(0, Math.min(1, -bounds.top / Math.max(1, bounds.height)));
  const entry = Math.max(0, Math.min(1, (innerHeight - bounds.bottom) / Math.max(1, innerHeight * .52)));
  const easedEntry = entry * entry * (3 - 2 * entry);
  const rest = innerWidth <= 650 ? 14 : 24;

  experienceLead.style.setProperty("--experience-photo-y", `${48 + 9 * photoProgress}%`);
  experienceLead.style.setProperty("--experience-warmth", String(easedEntry));
  experienceJourney.style.setProperty("--experience-rise", `0 ${rest * (1 - easedEntry)}px`);
}

function scheduleExperienceTransition() {
  if (!experienceFrame) experienceFrame = requestAnimationFrame(updateExperienceTransition);
}

updateExperienceTransition();
addEventListener("scroll", scheduleExperienceTransition, { passive: true });
addEventListener("resize", scheduleExperienceTransition);
experienceMotion.addEventListener("change", scheduleExperienceTransition);
document.querySelector(".motion-toggle").addEventListener("click", scheduleExperienceTransition);

