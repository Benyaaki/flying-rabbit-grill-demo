const quoteForm = document.querySelector(".request-form");
const quoteReady = document.querySelector(".quote-ready");
const quoteMessage = document.querySelector(".prepared-message");
const quoteStatus = document.querySelector(".copy-status");
const whatsappDestinations = [...quoteReady.querySelectorAll("[data-whatsapp]")];
const formHeading = document.querySelector("#request-title");
const readyHeading = document.querySelector("#ready-title");
const quoteTypes = [...quoteForm.querySelectorAll('[name="tipo"]')];

const quoteParams = new URLSearchParams(location.search);
const requestedType = quoteParams.get("tipo");
const linkedChoice = quoteTypes.find(choice => choice.value === requestedType);
if (linkedChoice) linkedChoice.checked = true;
const catalog = JSON.parse(quoteForm.dataset.cutCatalog);
const requestedCut = quoteParams.get("corte");
if (Object.hasOwn(catalog, requestedCut) && !quoteForm.elements.detalles.value) {
  quoteForm.elements.detalles.value = `Corte de interés: ${catalog[requestedCut]}.`;
}


function goToQuoteSection(heading, section) {
  heading.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start" });
}

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(quoteForm);
  const name = fields.get("nombre").trim();
  const area = fields.get("comuna").trim();
  const details = fields.get("detalles").trim();
  const date = fields.get("fecha");

  if (!name || !area) {
    const missing = quoteForm.elements[name ? "comuna" : "nombre"];
    missing.value = "";
    missing.reportValidity();
    return;
  }

  const eventName = quoteTypes.find(choice => choice.checked)
    .closest("label").querySelector(".choice-label").textContent;
  quoteMessage.value = [
    `Hola, Flying Rabbit Grill. Soy ${name} y me gustaría cotizar un asado.`,
    "",
    `Tipo de evento: ${eventName}`,
    `Fecha estimada: ${date ? date.split("-").reverse().join("/") : "Por definir"}`,
    `Invitados: ${fields.get("personas")}`,
    `Comuna o ciudad: ${area}`,
    ...(details ? [`Detalles: ${details}`] : []),
    "",
    "¿Podemos conversar sobre disponibilidad y opciones? Gracias."
  ].join("\n");

  for (const destination of whatsappDestinations) {
    const url = new URL(destination.href);
    url.searchParams.set("text", quoteMessage.value);
    destination.href = url.href;
  }
  quoteStatus.textContent = "";
  quoteReady.hidden = false;
  goToQuoteSection(readyHeading, quoteReady);
});

quoteForm.addEventListener("input", () => {
  quoteReady.hidden = true;
  quoteMessage.value = "";
  quoteStatus.textContent = "";
});

document.querySelector(".edit-request").addEventListener("click", () => {
  goToQuoteSection(formHeading, document.querySelector("#solicitud"));
});

document.querySelector(".copy-request").addEventListener("click", async () => {
  const message = quoteMessage.value;
  try {
    await navigator.clipboard.writeText(message);
    if (quoteMessage.value === message) quoteStatus.textContent = "Mensaje copiado. Pégalo en el chat que prefieras.";
  } catch {
    if (quoteReady.hidden || quoteMessage.value !== message) return;
    quoteMessage.focus({ preventScroll: true });
    quoteMessage.select();
    quoteStatus.textContent = "Mensaje seleccionado. Cópialo con Ctrl+C o con el menú del dispositivo.";
  }
});

const quotePhoto = document.querySelector(".quote-hero-photo");
let quoteScrollFrame = 0;
addEventListener("scroll", () => {
  if (quoteScrollFrame || scrollY > quotePhoto.offsetHeight + 180) return;
  quoteScrollFrame = requestAnimationFrame(() => {
    quoteScrollFrame = 0;
    quotePhoto.style.setProperty("--quote-photo-lift", `${Math.max(-32, -scrollY * .1)}px`);
  });
}, { passive: true });
