const STORAGE_KEY = "shopping-list-items";
const THEME_KEY = "shopping-list-theme";

const categoryLabels = {
  hortifruti: "Hortifruti",
  padaria: "Padaria",
  laticinios: "Laticínios",
  carnes: "Carnes",
  bebidas: "Bebidas",
  limpeza: "Limpeza",
  outros: "Outros"
};

const form = document.querySelector("#itemForm");
const nameInput = document.querySelector("#itemName");
const quantityInput = document.querySelector("#itemQuantity");
const categoryInput = document.querySelector("#itemCategory");
const itemsList = document.querySelector("#itemsList");
const itemTemplate = document.querySelector("#itemTemplate");
const emptyState = document.querySelector("#emptyState");
const boughtCount = document.querySelector("#boughtCount");
const totalCount = document.querySelector("#totalCount");
const progressPercent = document.querySelector("#progressPercent");
const progressRing = document.querySelector("#progressRing");
const clearBoughtButton = document.querySelector("#clearBought");
const themeButton = document.querySelector("#themeButton");
const filterButtons = document.querySelectorAll(".filter-button");

let items = loadItems();
let activeFilter = "all";

function loadItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
}

function render() {
  itemsList.replaceChildren();

  const visibleItems = items.filter((item) => {
    if (activeFilter === "bought") return item.bought;
    if (activeFilter === "pending") return !item.bought;
    return true;
  });

  visibleItems.forEach((item) => {
    const card = itemTemplate.content.firstElementChild.cloneNode(true);
    card.dataset.id = item.id;
    card.classList.toggle("bought", item.bought);

    card.querySelector(".item-name").textContent = item.name;
    card.querySelector(".category-badge").textContent = categoryLabels[item.category] || "Outros";
    card.querySelector(".quantity").textContent = `${item.quantity} ${item.quantity === 1 ? "unidade" : "unidades"}`;

    const checkButton = card.querySelector(".check-button");
    checkButton.setAttribute("aria-label", item.bought ? "Marcar como pendente" : "Marcar como comprado");

    itemsList.appendChild(card);
  });

  const total = items.length;
  const bought = items.filter((item) => item.bought).length;
  const percent = total ? Math.round((bought / total) * 100) : 0;

  totalCount.textContent = total;
  boughtCount.textContent = bought;
  progressPercent.textContent = `${percent}%`;
  progressRing.style.setProperty("--progress", `${percent * 3.6}deg`);
  clearBoughtButton.disabled = bought === 0;
  emptyState.classList.toggle("visible", visibleItems.length === 0);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const quantity = Number.parseInt(quantityInput.value, 10);

  if (!name || !Number.isInteger(quantity) || quantity < 1) return;

  items.unshift({
    id: createId(),
    name,
    quantity,
    category: categoryInput.value,
    bought: false
  });

  saveItems();
  form.reset();
  quantityInput.value = "1";
  categoryInput.value = "outros";
  nameInput.focus();
  render();
});

itemsList.addEventListener("click", (event) => {
  const card = event.target.closest(".item-card");
  if (!card) return;

  const id = card.dataset.id;

  if (event.target.closest(".check-button")) {
    items = items.map((item) => item.id === id ? { ...item, bought: !item.bought } : item);
  }

  if (event.target.closest(".delete-button")) {
    items = items.filter((item) => item.id !== id);
  }

  saveItems();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

clearBoughtButton.addEventListener("click", () => {
  items = items.filter((item) => !item.bought);
  saveItems();
  render();
});

themeButton.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
});

if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
}

render();
