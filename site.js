const html = document.documentElement;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motionButton = document.querySelector(".motion-toggle");
let motionPaused = false;
try {
  motionPaused = sessionStorage.getItem("frg-pause-motion") === "true";
} catch {
  // The control still works for the current page if storage is disabled.
}
function applyMotionPreference() {
  const paused = motionPaused || reducedMotion.matches;
  html.classList.toggle("motion-paused", paused);
  motionButton.setAttribute("aria-pressed", String(paused));
  motionButton.textContent = paused ? "Reanudar animaciones" : "Pausar animaciones";
  motionButton.hidden = reducedMotion.matches;
}
applyMotionPreference();
reducedMotion.addEventListener("change", applyMotionPreference);
motionButton.addEventListener("click", () => {
  motionPaused = !motionPaused;
  applyMotionPreference();
  try {
    sessionStorage.setItem("frg-pause-motion", String(motionPaused));
  } catch {
    // Storage is optional.
  }
});

const immersion = document.querySelector(".immersion");
if (immersion) {
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const stage = immersion.querySelector(".immersion-stage");
  let frame = 0;

  function renderImmersion() {
    frame = 0;
    if (!immersion.classList.contains("motion-ready")) return;
    const bounds = immersion.getBoundingClientRect();
    const travel = bounds.height - stage.offsetHeight;
    const progress = clamp(-bounds.top / Math.max(travel, 1));
    const opening = clamp(progress / .68);
    const expansion = opening * opening * (3 - 2 * opening);
    const copyTravel = clamp((progress - .12) / .73);
    const horizontalInset = innerWidth <= 590 ? 4 : 9;

    stage.style.setProperty("--inset-x", `${horizontalInset * (1 - expansion)}%`);
    stage.style.setProperty("--inset-y", `${11 * (1 - expansion)}%`);
    stage.style.setProperty("--frame-radius", `${36 * (1 - expansion)}px`);
    stage.style.setProperty("--image-scale", String(1 + .13 * progress));
    stage.style.setProperty("--copy-x", `${(innerWidth <= 590 ? 22 : 56) * (1 - copyTravel)}px`);
    stage.style.setProperty("--copy-opacity", String(.75 + .25 * copyTravel));
  }

  function scheduleImmersion() {
    if (!frame && immersion.classList.contains("motion-ready")) frame = requestAnimationFrame(renderImmersion);
  }

  function configureImmersion() {
    immersion.classList.toggle("motion-ready", !html.classList.contains("motion-paused"));
    scheduleImmersion();
  }

  configureImmersion();
  addEventListener("scroll", scheduleImmersion, { passive: true });
  addEventListener("resize", scheduleImmersion);
  motionButton.addEventListener("click", configureImmersion);
  reducedMotion.addEventListener("change", configureImmersion);
}

const journey = document.querySelector("[data-journey]");
if (journey) {
  let frame = 0;
  function updateJourney() {
    frame = 0;
    if (html.classList.contains("motion-paused")) {
      journey.style.removeProperty("--journey-scale");
      return;
    }
    const bounds = journey.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * .85 - bounds.top) /
      (bounds.height + innerHeight * .21)));
    journey.style.setProperty("--journey-scale", String(1 + progress * .10));
  }
  function scheduleJourney() {
    if (!frame) frame = requestAnimationFrame(updateJourney);
  }
  scheduleJourney();
  addEventListener("scroll", scheduleJourney, { passive: true });
  addEventListener("resize", scheduleJourney);
  motionButton.addEventListener("click", scheduleJourney);
  reducedMotion.addEventListener("change", scheduleJourney);
}

const dock = document.querySelector(".site-dock");
const dockLogo = dock.querySelector(".dock-logo");
const dockMenuLabel = dock.querySelector(".dock-menu-label");
const dockMenuText = dockMenuLabel.querySelector(".dock-menu-text");
const dockShortcuts = dock.querySelector(".dock-shortcuts");
const dockNav = dock.querySelector(".dock-nav");
const compactDock = matchMedia("(max-width: 870px)");
let dockDetached = scrollY > 92;
let dockExpanded = !dockDetached && !compactDock.matches;
let dockFrame = 0;

function setDockMenu(open) {
  if (!open && dockNav.contains(document.activeElement)) dockLogo.focus({ preventScroll: true });
  dockExpanded = open;
  dock.dataset.expanded = String(open);
  dockLogo.setAttribute("aria-expanded", String(open));
  dockLogo.setAttribute("aria-label", open ? "Cerrar menú de Flying Rabbit Grill" : "Abrir menú de Flying Rabbit Grill");
  dockMenuLabel.setAttribute("aria-expanded", String(open));
  dockMenuText.textContent = open ? "Cerrar" : "Menú";
  dockNav.setAttribute("aria-hidden", String(!open));
  dockNav.inert = !open;
}

function updateDockState() {
  const hideShortcuts = dockDetached || !compactDock.matches;
  if (hideShortcuts && dockShortcuts.contains(document.activeElement)) dockLogo.focus({ preventScroll: true });
  dock.dataset.detached = String(dockDetached);
  dockShortcuts.setAttribute("aria-hidden", String(hideShortcuts));
  dockShortcuts.inert = hideShortcuts;
  setDockMenu(!dockDetached && !compactDock.matches);
}

function syncDockWithScroll() {
  dockFrame = 0;
  const nextDetached = dockDetached ? scrollY > 24 : scrollY > 92;
  if (nextDetached === dockDetached) return;
  dockDetached = nextDetached;
  updateDockState();
}

updateDockState();
dock.dataset.ready = "";
compactDock.addEventListener("change", updateDockState);
addEventListener("scroll", () => {
  if (!dockFrame) dockFrame = requestAnimationFrame(syncDockWithScroll);
}, { passive: true });
addEventListener("pageshow", syncDockWithScroll);

for (const trigger of [dockLogo, dockMenuLabel]) {
  trigger.addEventListener("click", () => setDockMenu(!dockExpanded));
}
document.addEventListener("pointerdown", (event) => {
  if (dockExpanded && (dockDetached || compactDock.matches) && !dock.contains(event.target)) setDockMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !dockExpanded || document.querySelector("dialog[open]")) return;
  setDockMenu(false);
  dockLogo.focus({ preventScroll: true });
});

const embers = document.querySelector(".embers");
if (embers) {
  const particles = document.createDocumentFragment();
  for (let i = 0; i < 29; i += 1) {
    const spark = document.createElement("span");
    spark.className = "ember";
    spark.style.setProperty("--left", `${35 + (i * 37 % 61)}%`);
    spark.style.setProperty("--bottom", `${2 + (i * 17 % 37)}%`);
    spark.style.setProperty("--size", `${2 + (i % 4) * 0.7}px`);
    spark.style.setProperty("--duration", `${3.7 + (i % 7) * 0.55}s`);
    spark.style.setProperty("--delay", `-${(i * 11 % 69) / 10}s`);
    spark.style.setProperty("--drift", `${(i * 41 % 150) - 93}px`);
    particles.append(spark);
  }
  embers.append(particles);
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("await-reveal");
        revealObserver.unobserve(entry.target);
      }
    }
  }, { rootMargin: "0px 0px -5% 0px" });

  html.classList.add("has-scroll-motion");
  for (const element of document.querySelectorAll(".reveal")) {
    if (element.getBoundingClientRect().top < innerHeight - 24) continue;
    element.classList.add("await-reveal");
    revealObserver.observe(element);
    element.addEventListener("focusin", () => element.classList.remove("await-reveal"), { once: true });
  }
}

// Spotlight by Kevin Girelli, published on 21st.dev, adapted to native DOM and CSS.
// https://21st.dev/@kevingirelli/components/spotlight
// https://github.com/KevinGirelli/corsair-ui/blob/main/registry/default/ui/spotlight.tsx
// MIT license in assets/spotlight-LICENSE.txt.
for (const surface of document.querySelectorAll("[data-spotlight]")) {
  for (const className of ["spotlight-light", "spotlight-ring"]) {
    const layer = document.createElement("span");
    layer.className = className;
    layer.setAttribute("aria-hidden", "true");
    surface.prepend(layer);
  }
  let frame = 0;
  surface.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || html.classList.contains("motion-paused")) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty("--spotlight-x", `${clientX - bounds.left}px`);
      surface.style.setProperty("--spotlight-y", `${clientY - bounds.top}px`);
    });
  });
}

const dialog = document.querySelector(".lightbox");
if (dialog && dialog.showModal) {
  const photos = [...document.querySelectorAll("[data-photo]")];
  const display = dialog.querySelector("img");
  let trigger;
  function displayPhoto(photo) {
    display.src = photo.href;
    display.alt = photo.querySelector("img").alt;
    dialog.querySelector("p").textContent = photo.dataset.caption;
  }
  for (const photo of photos) {
    photo.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = photo;
      displayPhoto(photo);
      dialog.showModal();
    });
  }
  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => trigger?.focus());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });
}
