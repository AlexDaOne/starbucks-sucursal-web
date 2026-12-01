const MENU_ITEMS = [
  {
    id: 1,
    name: "Caramel Macchiato Caliente",
    category: "Bebidas Calientes",
    price: 85,
    description: "Espresso con leche vaporizada, vainilla y toque de caramelo."
  },
  {
    id: 2,
    name: "Caffè Americano",
    category: "Bebidas Calientes",
    price: 62,
    description: "Espresso de tueste intenso con agua caliente."
  },
  {
    id: 3,
    name: "Latte de Vainilla",
    category: "Bebidas Calientes",
    price: 78,
    description: "Bebida caliente con espresso, jarabe de vainilla y espuma suave."
  },
  {
    id: 4,
    name: "Frappuccino Mocha Blanco",
    category: "Bebidas Frías",
    price: 94,
    description: "Bebida helada batida con café, chocolate blanco y crema batida."
  },
  {
    id: 5,
    name: "Cold Brew con Vainilla",
    category: "Bebidas Frías",
    price: 79,
    description: "Café infusionado en frío con toque suave de vainilla."
  },
  {
    id: 6,
    name: "Refreshers de Fresa y Acai",
    category: "Bebidas Frías",
    price: 76,
    description: "Bebida fría y ligera con notas frutales y hielo."
  },
  {
    id: 7,
    name: "Panini Tres Quesos y Pavo",
    category: "Alimentos",
    price: 98,
    description: "Pan horneado relleno de pechuga de pavo y mezcla de quesos."
  },
  {
    id: 8,
    name: "Croissant de Mantequilla",
    category: "Alimentos",
    price: 58,
    description: "Pan hojaldrado horneado con textura suave y dorada."
  },
  {
    id: 9,
    name: "Pastel de Zanahoria",
    category: "Postres",
    price: 74,
    description: "Rebanada de pan de zanahoria con nuez y betún de queso crema."
  },
  {
    id: 10,
    name: "Muffin de Chocolate",
    category: "Postres",
    price: 64,
    description: "Pan suave con chispas de chocolate ideal para acompañar café."
  }
];

const PROMOTIONS = [
  {
    id: 101,
    title: "Combo Mañanero: Caffè Americano + Croissant",
    badge: "Desayuno · Hasta 11:30 hrs",
    description: "Llévate un Caffè Americano y un Croissant de Mantequilla por un precio especial.",
    price: 99,
    cartName: "Combo Mañanero (Americano + Croissant)"
  },
  {
    id: 102,
    title: "Tarde de Cold Brew con Vainilla",
    badge: "Promoción de tarde",
    description: "Cold Brew con Vainilla listo para agregar directo a tu pedido Pickup o a domicilio.",
    price: 79,
    cartName: "Cold Brew con Vainilla"
  },
  {
    id: 103,
    title: "Aniversario Dulce: Pastel de Zanahoria",
    badge: "Postre destacado",
    description: "Rebanada de Pastel de Zanahoria disponible en sucursal o para envío.",
    price: 74,
    cartName: "Pastel de Zanahoria"
  }
];

const STORAGE_KEY = "starbucks_sucursal_carrito_v1";

let cart = loadCart();
let activeCategory = "Todos";
let searchQuery = "";

const navButtons = document.querySelectorAll(".nav-btn");
const tabSections = document.querySelectorAll(".tab-section");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const productsGrid = document.getElementById("productsGrid");
const promoGrid = document.getElementById("promoGrid");
const menuSearch = document.getElementById("menuSearch");
const categoryButtons = document.querySelectorAll(".cat-btn");
const cartCountEl = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalEl = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCartBtn");
const deliveryTypeSelect = document.getElementById("deliveryType");
const addressGroup = document.getElementById("addressGroup");
const orderAddressInput = document.getElementById("orderAddress");
const orderForm = document.getElementById("orderForm");
const orderFeedback = document.getElementById("orderFeedback");
const resDateInput = document.getElementById("resDate");
const reservationForm = document.getElementById("reservationForm");
const reservationFeedback = document.getElementById("reservationFeedback");
const contactForm = document.getElementById("contactForm");
const contactFeedback = document.getElementById("contactFeedback");

function formatMoney(amount) {
  return `$${Number(amount).toFixed(2)} MXN`;
}

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
  }
}

function openTab(tabName) {
  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  tabSections.forEach((sec) => {
    sec.classList.toggle("active", sec.id === tabName);
  });

  if (navMenu.classList.contains("open")) {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
}

function addToCart(id, name, price) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function renderMenu() {
  const filtered = MENU_ITEMS.filter((item) => {
    const matchesCategory = activeCategory === "Todos" || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    productsGrid.innerHTML = '<p class="empty-msg">No se encontraron productos con ese filtro.</p>';
    return;
  }

  productsGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="card">
        <div>
          <span class="card-tag">${item.category}</span>
          <h3>${item.name}</h3>
          <p>${item.description}</p>
        </div>
        <div class="card-footer">
          <span class="price">${formatMoney(item.price)}</span>
          <button type="button" class="btn btn-primary btn-small add-menu-btn" data-id="${item.id}">
            Agregar
          </button>
        </div>
      </article>
    `
    )
    .join("");

  productsGrid.querySelectorAll(".add-menu-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const product = MENU_ITEMS.find((p) => p.id === id);
      if (product) {
        addToCart(product.id, product.name, product.price);
      }
    });
  });
}

function renderPromotions() {
  promoGrid.innerHTML = PROMOTIONS.map(
    (promo) => `
    <article class="card">
      <div>
        <span class="card-tag">${promo.badge}</span>
        <h3>${promo.title}</h3>
        <p>${promo.description}</p>
      </div>
      <div class="card-footer">
        <span class="price">${formatMoney(promo.price)}</span>
        <button type="button" class="btn btn-primary btn-small add-promo-btn" data-id="${promo.id}">
          Pedir promoción
        </button>
      </div>
    </article>
  `
  ).join("");

  promoGrid.querySelectorAll(".add-promo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const promo = PROMOTIONS.find((p) => p.id === id);
      if (promo) {
        addToCart(promo.id, promo.cartName, promo.price);
        openTab("pedidos");
      }
    });
  });
}

function renderCart() {
  const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  cartCountEl.textContent = String(totalQty);
  cartTotalEl.textContent = formatMoney(totalPrice);

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-msg">Tu carrito está vacío. Agrega productos desde el menú o promociones.</p>';
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>${formatMoney(item.price)} c/u · Subtotal: ${formatMoney(item.price * item.qty)}</span>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn dec-btn" data-id="${item.id}" aria-label="Restar cantidad">-</button>
          <span class="qty-value">${item.qty}</span>
          <button type="button" class="qty-btn inc-btn" data-id="${item.id}" aria-label="Sumar cantidad">+</button>
        </div>
      </div>
    `
    )
    .join("");

  cartItemsContainer.querySelectorAll(".dec-btn").forEach((btn) => {
    btn.addEventListener("click", () => changeQty(Number(btn.dataset.id), -1));
  });

  cartItemsContainer.querySelectorAll(".inc-btn").forEach((btn) => {
    btn.addEventListener("click", () => changeQty(Number(btn.dataset.id), 1));
  });
}

function showFeedback(el, type, message) {
  el.className = `feedback-box ${type}`;
  el.textContent = message;
}

async function postJson(url, payload) {
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || "No se pudo completar la solicitud");
  }
  return data;
}

function setMinReservationDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  resDateInput.min = `${yyyy}-${mm}-${dd}`;
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => openTab(btn.dataset.tab));
});

document.querySelectorAll("[data-go-tab]").forEach((btn) => {
  btn.addEventListener("click", () => openTab(btn.dataset.goTab));
});

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    categoryButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderMenu();
  });
});

menuSearch.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderMenu();
});

clearCartBtn.addEventListener("click", () => {
  clearCart();
  orderFeedback.className = "feedback-box hidden";
});

deliveryTypeSelect.addEventListener("change", () => {
  const isDelivery = deliveryTypeSelect.value === "Domicilio";
  addressGroup.classList.toggle("hidden", !isDelivery);
  orderAddressInput.required = isDelivery;
  if (!isDelivery) {
    orderAddressInput.value = "";
  }
});

orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    showFeedback(orderFeedback, "error", "Agrega al menos un producto antes de confirmar tu pedido.");
    return;
  }

  const name = document.getElementById("orderName").value.trim();
  const phoneEl = document.getElementById("orderPhone");
  const phone = phoneEl ? phoneEl.value.trim() : "";
  const modality = deliveryTypeSelect.value;
  const address = orderAddressInput.value.trim();

  if (modality === "Domicilio" && !address) {
    showFeedback(orderFeedback, "error", "Ingresa tu dirección de entrega para pedidos a domicilio.");
    return;
  }

  const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  try {
    const result = await postJson("/api/pedidos", {
      cliente_nombre: name,
      telefono: phone,
      modalidad: modality,
      direccion: address,
      items: cart,
      total
    });

    showFeedback(
      orderFeedback,
      "success",
      `Pedido ${result.folio} registrado para ${name} (${modality}). Total: ${formatMoney(total)}.`
    );

    clearCart();
    orderForm.reset();
    addressGroup.classList.add("hidden");
    orderAddressInput.required = false;
  } catch (err) {
    showFeedback(orderFeedback, "error", err.message || "Error al guardar el pedido.");
  }
});

reservationForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("resName").value.trim();
  const date = resDateInput.value;
  const time = document.getElementById("resTime").value;
  const guests = Number(document.getElementById("resGuests").value || 1);

  if (!date || date < resDateInput.min) {
    showFeedback(reservationFeedback, "error", "Selecciona una fecha igual o posterior a hoy.");
    return;
  }

  try {
    const result = await postJson("/api/reservaciones", {
      cliente_nombre: name,
      fecha: date,
      hora: time,
      personas: guests
    });

    showFeedback(
      reservationFeedback,
      "success",
      `Reservación ${result.folio} confirmada a nombre de ${name} para ${guests} persona(s) el ${date} a las ${time} hrs.`
    );

    reservationForm.reset();
    setMinReservationDate();
  } catch (err) {
    showFeedback(reservationFeedback, "error", err.message || "Error al guardar la reservación.");
  }
});

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const emailEl = document.getElementById("contactEmail") || document.getElementById("contactMail");
  const messageEl = document.getElementById("contactMessage") || document.getElementById("contactMsg");
  const email = emailEl ? emailEl.value.trim() : "sin-correo@ejemplo.com";
  const message = messageEl ? messageEl.value.trim() : name;

  try {
    await postJson("/api/contacto", {
      nombre: name,
      correo: email,
      mensaje: message
    });

    showFeedback(contactFeedback, "success", `Gracias, ${name}. Tu mensaje fue enviado a la sucursal.`);
    contactForm.reset();
  } catch (err) {
    showFeedback(contactFeedback, "error", err.message || "Error al enviar el mensaje.");
  }
});

setMinReservationDate();
renderMenu();
renderPromotions();
renderCart();
