const API = "https://economia.awesomeapi.com.br/last/";
const currencies = { USD: "Dólar", BRL: "Real", EUR: "Euro" };
const elementIds = ["amount", "from", "to", "result", "theme-btn"];
const [amount, from, to, result, themeBtn] = elementIds.map((id) =>
  document.getElementById(id)
);

function money(value, currency, digits = 2) {
  return value.toLocaleString("pt-BR", {
    style: "currency", currency, maximumFractionDigits: digits,
  });
}

async function convert(value, from, to) {
  const response = await fetch(`${API}${from}-${to}`);

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  const rate = Number(data[from + to]?.bid);

  if (!Number.isFinite(rate)) throw new Error("Câmbio inválido");

  return `
    <p><span>Câmbio</span><strong>1 ${from} = ${money(rate, to, 4)}</strong></p>
    <p><span>Total</span><strong>${money(value * rate, to)}</strong></p>
  `;
}

function syncSelects() {
  [...to.options].forEach((o) => (o.disabled = o.value === from.value));

  if (to.selectedOptions[0].disabled)
    to.value = [...to.options].find((o) => !o.disabled).value;
}

async function handleConvert() {
  if (!+amount.value) return (result.textContent = "Digite um valor");

  try {
    result.innerHTML = await convert(amount.value, from.value, to.value);
  } catch (error) {
    console.error(error.message);
    result.textContent = "Não foi possível obter a cotação.";
  }
}

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeBtn.textContent = dark ? "🌙" : "☀️";
}

function toggleTheme() {
  const dark = !document.body.classList.contains("dark");
  setTheme(dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
}

from.innerHTML = to.innerHTML = Object.entries(currencies)
  .map(([code, name]) => `<option value="${code}">${name}</option>`)
  .join("");

from.addEventListener("change", syncSelects);
document.getElementById("convert-btn").addEventListener("click", handleConvert);
themeBtn.addEventListener("click", toggleTheme);

syncSelects();
const theme = localStorage.getItem("theme") ??
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

setTheme(theme === "dark");
