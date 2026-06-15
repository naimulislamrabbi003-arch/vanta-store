/* ============================================================
   VANTA — front-end logic
   - product rendering + filtering
   - cart drawer (add / remove / qty / subtotal)
   - GSAP intro + scroll reveals + parallax + magnetic buttons
   ============================================================ */

/* ---------------- Data ---------------- */
const PRODUCTS = [
  { id: 1, name: "Aero 01",      cat: "running",   price: 189, tag: "new",  seed: "aero01",  colors: ["#14130F", "#2F44FF", "#F0EEE7"] },
  { id: 2, name: "Drift Low",    cat: "lifestyle", price: 145, tag: null,   seed: "drift",   colors: ["#FF5A2C", "#14130F"] },
  { id: 3, name: "Ridge GTX",    cat: "trail",     price: 210, tag: null,   seed: "ridge",   colors: ["#3B5A40", "#14130F", "#C2B280"] },
  { id: 4, name: "Pace Knit",    cat: "running",   price: 165, tag: "sale", price_was: 195, seed: "pace", colors: ["#2F44FF", "#F0EEE7"] },
  { id: 5, name: "Court 80",     cat: "lifestyle", price: 130, tag: null,   seed: "court",   colors: ["#F0EEE7", "#14130F"] },
  { id: 6, name: "Scout Trail",  cat: "trail",     price: 178, tag: "new",  seed: "scout",   colors: ["#7B3F00", "#14130F"] },
  { id: 7, name: "Glide Pro",    cat: "running",   price: 199, tag: null,   seed: "glide",   colors: ["#14130F", "#FF5A2C"] },
  { id: 8, name: "Mono Slip",    cat: "lifestyle", price: 119, tag: "sale", price_was: 149, seed: "mono", colors: ["#14130F"] },
];

const NEW_ARRIVALS = [
  { id: 9,  name: "Vanta Flux",   cat: "lifestyle", price: 175, tag: "new", seed: "flux",   colors: ["#2F44FF", "#14130F"] },
  { id: 10, name: "Storm Trail",  cat: "trail",     price: 220, tag: "new", seed: "storm",  colors: ["#14130F", "#C2B280"] },
  { id: 11, name: "Echo Runner",  cat: "running",   price: 185, tag: "new", seed: "echo",   colors: ["#FF5A2C", "#F0EEE7"] },
];

/* ---------------- Helpers ---------------- */
const $  = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const money = (n) => "$" + n.toLocaleString();

function imgFor(seed) {
  return `https://picsum.photos/seed/vanta-${seed}/700/700`;
}

function cardHTML(p) {
  const tag = p.tag === "new"  ? `<span class="tag tag-new">New</span>`
            : p.tag === "sale" ? `<span class="tag tag-sale">Sale</span>` : "";
  const swatches = p.colors.map(c => `<span class="swatch" style="background:${c}"></span>`).join("");
  const price = p.price_was
    ? `<span class="font-semibold">${money(p.price)}</span> <span class="text-ink/40 line-through text-sm ml-1">${money(p.price_was)}</span>`
    : `<span class="font-semibold">${money(p.price)}</span>`;

  return `
  <article class="product-card" data-cat="${p.cat}">
    <div class="product-media">
      ${tag}
      <img src="${imgFor(p.seed)}" alt="${p.name} sneaker" loading="lazy" />
      <button class="add-btn" data-add="${p.id}">
        Add to bag
        <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>
    <div class="p-4">
      <div class="flex items-start justify-between gap-2">
        <div>
          <h3 class="font-display font-bold text-lg leading-tight">${p.name}</h3>
          <p class="text-ink/50 text-xs capitalize mt-0.5">${p.cat}</p>
        </div>
        <div class="flex gap-1 pt-1">${swatches}</div>
      </div>
      <div class="mt-3">${price}</div>
    </div>
  </article>`;
}

/* ---------------- Render ---------------- */
function render(listEl, items) {
  listEl.innerHTML = items.map(cardHTML).join("");
}
render($("#product-grid"), PRODUCTS);
render($("#new-grid"), NEW_ARRIVALS);

/* lookup table for cart */
const ALL = [...PRODUCTS, ...NEW_ARRIVALS];
const findProduct = (id) => ALL.find(p => p.id === Number(id));

/* ---------------- Filtering ---------------- */
$("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  $$(".filter-btn").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  const f = btn.dataset.filter;
  $$("#product-grid .product-card").forEach(card => {
    const show = f === "all" || card.dataset.cat === f;
    card.style.display = show ? "" : "none";
  });
});

/* ---------------- Cart ---------------- */
const cart = new Map(); // id -> { product, qty }

const cartEl       = $("#cart");
const backdrop     = $("#cart-backdrop");
const countEl      = $("#cart-count");
const itemsEl      = $("#cart-items");
const subtotalEl   = $("#cart-subtotal");

function openCart() {
  cartEl.classList.remove("translate-x-full");
  backdrop.classList.remove("opacity-0", "pointer-events-none");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartEl.classList.add("translate-x-full");
  backdrop.classList.add("opacity-0", "pointer-events-none");
  document.body.style.overflow = "";
}

function addToCart(id) {
  const product = findProduct(id);
  if (!product) return;
  if (cart.has(id)) cart.get(id).qty++;
  else cart.set(id, { product, qty: 1 });
  renderCart();
  openCart();
}

function changeQty(id, delta) {
  const line = cart.get(id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart.delete(id);
  renderCart();
}

function renderCart() {
  const lines = [...cart.values()];
  const totalQty = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.product.price, 0);

  // count badge
  countEl.textContent = totalQty;
  countEl.style.transform = totalQty > 0 ? "scale(1)" : "scale(0)";
  subtotalEl.textContent = money(subtotal);

  if (lines.length === 0) {
    itemsEl.innerHTML = `<div class="h-full grid place-items-center text-center text-ink/50 py-20">
      <div>
        <p class="font-display font-bold text-xl text-ink mb-1">Your bag is empty</p>
        <p class="text-sm">Add something you'll actually wear.</p>
      </div>
    </div>`;
    return;
  }

  itemsEl.innerHTML = lines.map(({ product: p, qty }) => `
    <div class="flex gap-4">
      <div class="w-20 h-20 rounded-xl overflow-hidden bg-night shrink-0">
        <img src="${imgFor(p.seed)}" alt="${p.name}" class="w-full h-full object-cover" />
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex justify-between gap-2">
          <h4 class="font-semibold truncate">${p.name}</h4>
          <button data-remove="${p.id}" class="text-ink/40 hover:text-coral text-sm">Remove</button>
        </div>
        <p class="text-ink/50 text-xs capitalize">${p.cat}</p>
        <div class="flex items-center justify-between mt-2">
          <div class="inline-flex items-center border border-ink/15 rounded-full">
            <button data-dec="${p.id}" class="w-8 h-8 grid place-items-center hover:text-accent">−</button>
            <span class="w-6 text-center text-sm">${qty}</span>
            <button data-inc="${p.id}" class="w-8 h-8 grid place-items-center hover:text-accent">+</button>
          </div>
          <span class="font-semibold text-sm">${money(p.price * qty)}</span>
        </div>
      </div>
    </div>`).join("");
}

// event delegation: add buttons live in product grids
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) { addToCart(add.dataset.add); return; }

  const inc = e.target.closest("[data-inc]");
  if (inc) { changeQty(Number(inc.dataset.inc), +1); return; }

  const dec = e.target.closest("[data-dec]");
  if (dec) { changeQty(Number(dec.dataset.dec), -1); return; }

  const rem = e.target.closest("[data-remove]");
  if (rem) { cart.delete(Number(rem.dataset.remove)); renderCart(); return; }
});

$("#cart-open").addEventListener("click", openCart);
$("#cart-close").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });
renderCart();

/* ---------------- Mobile menu ---------------- */
const menu = $("#menu");
$("#menu-open").addEventListener("click", () => { menu.classList.remove("translate-y-full"); document.body.style.overflow = "hidden"; });
function closeMenu() { menu.classList.add("translate-y-full"); document.body.style.overflow = ""; }
$("#menu-close").addEventListener("click", closeMenu);
$$(".menu-link").forEach(l => l.addEventListener("click", closeMenu));

/* ---------------- Newsletter ---------------- */
$("#subscribe").addEventListener("click", () => {
  const email = $("#email").value.trim();
  const msg = $("#sub-msg");
  const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  if (ok) { msg.textContent = "You're on the list. Watch your inbox."; $("#email").value = ""; }
  else { msg.style.color = "#FF5A2C"; msg.textContent = "Enter a valid email to continue."; }
});

/* ============================================================
   GSAP ANIMATIONS
   ============================================================ */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion && window.gsap) {
  gsap.registerPlugin(ScrollTrigger);

  // Hero intro timeline
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.from(".hero-line span", { yPercent: 110, duration: 1, stagger: 0.12 })
    .from("[data-hero]", { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, "-=0.6");

  // Section reveals
  $$("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 40, opacity: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  // Product cards stagger in
  ["#product-grid", "#new-grid"].forEach((sel) => {
    gsap.from(`${sel} .product-card`, {
      y: 50, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out",
      scrollTrigger: { trigger: sel, start: "top 80%" },
    });
  });

  // Parallax on promo image
  $$("[data-parallax]").forEach((img) => {
    gsap.to(img, {
      yPercent: -15, ease: "none",
      scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // Magnetic buttons
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(btn, { x: x * 0.35, y: y * 0.35, duration: 0.4, ease: "power3.out" });
    });
    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    });
  });
}
