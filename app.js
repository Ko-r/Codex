const PRICE_TABLE = {
  com: 9.77,
  net: 9.92,
  org: 9.93,
  io: 29.0,
  dev: 12.98,
  ai: 70.0,
  app: 13.18,
  co: 25.5,
  me: 10.49,
  xyz: 1.11,
};

const DEFAULT_TLDS = [
  "com",
  "net",
  "org",
  "io",
  "dev",
  "ai",
  "app",
  "co",
  "me",
  "xyz",
];

const tldGrid = document.getElementById("tld-grid");
const form = document.getElementById("checker-form");
const resultsList = document.getElementById("results-list");

const formatPrice = (price) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format(price);

const sanitizeUsername = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^-+|-+$/g, "");

const renderTlds = () => {
  tldGrid.innerHTML = "";
  DEFAULT_TLDS.forEach((tld) => {
    const pill = document.createElement("span");
    pill.className = "tld-pill";
    pill.textContent = `.${tld}`;
    tldGrid.appendChild(pill);
  });
};

const fetchAvailability = async (domain) => {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(domain)}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return { status: "unknown", message: "Lookup failed" };
    }
    const data = await response.json();
    if (data.Answer && data.Answer.length > 0) {
      return { status: "unavailable", message: "DNS records found" };
    }
    return { status: "available", message: "No DNS records" };
  } catch (error) {
    return { status: "unknown", message: "Network error" };
  }
};

const buildResultsCard = ({ domain, price, status, detail }) => {
  const card = document.createElement("div");
  card.className = "result-card";

  const title = document.createElement("div");
  title.className = "result-title";
  title.textContent = domain;

  const badge = document.createElement("span");
  badge.className = `badge ${status}`;
  badge.textContent =
    status === "available" ? "Available" : status === "unavailable" ? "Likely taken" : "Unknown";

  const meta = document.createElement("div");
  meta.className = "result-meta";

  const priceEl = document.createElement("span");
  priceEl.textContent = price ? `Est. price: ${formatPrice(price)}/yr` : "Price not listed";

  const detailEl = document.createElement("span");
  detailEl.textContent = detail;

  meta.append(priceEl, detailEl);
  card.append(title, badge, meta);
  return card;
};

const parseCustomTlds = (value) =>
  value
    .split(",")
    .map((entry) => entry.trim().replace(/^\./, ""))
    .filter(Boolean);

const handleSubmit = async (event) => {
  event.preventDefault();
  resultsList.innerHTML = "";

  const usernameInput = document.getElementById("username");
  const customTldsInput = document.getElementById("custom-tlds");

  const username = sanitizeUsername(usernameInput.value);
  if (!username) {
    resultsList.textContent = "Please enter a valid username.";
    return;
  }

  const customTlds = parseCustomTlds(customTldsInput.value);
  const tlds = Array.from(new Set([...DEFAULT_TLDS, ...customTlds]));

  resultsList.textContent = "Checking domains...";

  const results = [];
  for (const tld of tlds) {
    const domain = `${username}.${tld}`;
    const availability = await fetchAvailability(domain);
    results.push({
      domain,
      status: availability.status,
      detail: availability.message,
      price: PRICE_TABLE[tld] || null,
    });
  }

  resultsList.innerHTML = "";
  results.forEach((result) => {
    resultsList.appendChild(buildResultsCard(result));
  });
};

renderTlds();
form.addEventListener("submit", handleSubmit);
