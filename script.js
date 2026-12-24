const wishes = [
  "Ca luminile Crăciunului să îți aducă liniște în suflet și căldură în casă.",
  "Să ai putere să uiți grijile vechi și să te bucuri de lucrurile care contează.",
  "Fie ca fiecare dimineață din anul nou să înceapă cu speranță și un zâmbet.",
  "Să găsești lângă tine oameni buni, momente calde și motive de mulțumire.",
  "Poate că cel mai frumos cadou este să îți iei timp să te bucuri de tine.",
  "Să ai suficiente zile senine pentru toate visele pe care le porți în suflet.",
  "Fie ca sănătatea, iubirea și pacea să fie bazele acestui an.",
  "Să prindă rădăcini orice speranță bună pe care o ai acum.",
  "Crăciunul să-ți aducă momente simple, dar pe care să le povestești cu drag.",
  "Să ai noroc în toate cele mici și curaj pentru toate salturile mari.",
  "Fie ca vacanța asta să fie o pauză frumoasă și să te readucă la tine.",
  "Să îți răsară un drum nou acolo unde credeai că nu mai există o cale.",
  "Să trăiești un an în care să spui mai des: acesta era exact ce aveam nevoie.",
  "Să ai sufletul cald, casa luminoasă și zile în care să te simți cu adevărat bine.",
  "Fie ca fiecare cadou ascuns în surpriza zilelor să fie un gând bun.",
  "Să îți aducă Crăciunul liniște, iar anul nou, inspirație și reușite frumoase.",
  "Să fie mai multe râsete decât griji și mai multe îmbrățișări decât cuvinte.",
  "Să găsești în suflet energia pentru visele care te fac să ai o flacără.",
  "Fie ca toată bunătatea pe care o daruiești să se întoarcă la tine înzecită.",
  "Să ai un an în care visele să nu mai aștepte, ci să pornească.",
  "Ca această seară să-ți lase un zâmbet pe care să-l porți toată iarna.",
  "Să se alinieze lucrurile bune exact când ai nevoie de ele.",
  "Fie ca necazurile zilelor să fie mereu urmate de vindecare și pace.",
  "Să ai în jurul tău oameni care te văd, te ascultă și te sprijină.",
  "Să descoperi o mulțime de motive mici pentru care anul viitor să fie cu adevărat special.",
];

const snowContainer = document.getElementById("snow");
const openButton = document.getElementById("openGift");
const buttonText = document.getElementById("buttonText");
const message = document.getElementById("message");
const messageBox = document.getElementById("messageBox");
const giftIcon = document.getElementById("giftIcon");
const giftCounter = document.getElementById("giftCounter");
const clickCountNumber = document.getElementById("clickCountNumber");
const clickCountImage = document.getElementById("clickCountImage");
const kindReminder = document.getElementById("kindReminder");
const closeReminder = document.getElementById("closeReminder");
let clicksInMemory = 0;
let reminderShownInMemory = false;
let pendingCounterRequests = 0;
let counterRequestInFlight = false;
let counterRequestSequence = 0;

function recordOpenClick() {
  try {
    const storedCount = Number(sessionStorage.getItem("christmas-open-click-count") || 0);
    clicksInMemory = (Number.isFinite(storedCount) ? storedCount : 0) + 1;
    sessionStorage.setItem("christmas-open-click-count", String(clicksInMemory));
  } catch (error) {
    console.error("Could not save the gift click count.", error);
    clicksInMemory += 1;
  }
  return clicksInMemory;
}

function countGlobalOpenClick() {
  giftCounter.hidden = false;
  clickCountNumber.hidden = false;
  pendingCounterRequests += 1;
  loadNextCounterRequest();
}

function loadNextCounterRequest() {
  if (counterRequestInFlight || pendingCounterRequests === 0) return;

  counterRequestInFlight = true;
  pendingCounterRequests -= 1;
  counterRequestSequence += 1;
  clickCountImage.onload = () => {
    counterRequestInFlight = false;
    loadNextCounterRequest();
  };
  clickCountImage.onerror = () => {
    counterRequestInFlight = false;
    loadNextCounterRequest();
  };
  clickCountImage.src =
    `https://hits.sh/danieln91.github.io/cadou-craciun-gift-opens.svg?click=${Date.now()}-${counterRequestSequence}`;
}

function shouldShowReminder(clickCount) {
  if (clickCount <= 5 || reminderShownInMemory) return false;

  try {
    if (sessionStorage.getItem("christmas-click-reminder-shown")) return false;
    sessionStorage.setItem("christmas-click-reminder-shown", "true");
  } catch (error) {
    console.error("Could not save the gift reminder state.", error);
    reminderShownInMemory = true;
  }
  reminderShownInMemory = true;
  return true;
}

function createSnow() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  const flakeCount = window.innerWidth < 600 ? 28 : 52;
  for (let i = 0; i < flakeCount; i += 1) {
    const flake = document.createElement("span");
    const size = 2 + Math.random() * 5;
    flake.className = "flake";
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = String(0.35 + Math.random() * 0.65);
    flake.style.animationDuration = `${7 + Math.random() * 10}s`;
    flake.style.animationDelay = `${-Math.random() * 12}s`;
    flake.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
    snowContainer.appendChild(flake);
  }
}

function getNextWish() {
  let shown = [];
  try {
    shown = JSON.parse(localStorage.getItem("christmas-wishes-shown") || "[]");
  } catch {
    shown = [];
  }

  let remaining = wishes.filter((wish) => !shown.includes(wish));
  if (remaining.length === 0) {
    shown = [];
    remaining = wishes;
  }

  const wish = remaining[Math.floor(Math.random() * remaining.length)];
  shown.push(wish);
  localStorage.setItem("christmas-wishes-shown", JSON.stringify(shown));
  return wish;
}

openButton.addEventListener("click", () => {
  const clickCount = recordOpenClick();
  countGlobalOpenClick();
  message.textContent = getNextWish();
  buttonText.textContent = "Open another gift";
  giftIcon.classList.remove("open");
  messageBox.classList.remove("revealing");

  requestAnimationFrame(() => {
    giftIcon.classList.add("open");
    messageBox.classList.add("revealing");
  });

  if (shouldShowReminder(clickCount)) {
    kindReminder.showModal();
  }
});

closeReminder.addEventListener("click", () => kindReminder.close());

createSnow();
