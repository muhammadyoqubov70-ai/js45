let cart = [];
let wishlist = [];
let currentModal = null;
let currentPage = 1;
const perPage = 8;
let filteredProducts = [...products];
let couponDiscount = 0;

/* ============ RENDER PRODUCTS ============ */
function renderProducts(list) {
  const start = (currentPage - 1) * perPage;
  const paged = list.slice(start, start + perPage);
  const grid = document.getElementById("productsGrid");
  grid.innerHTML = paged
    .map(
      (p) => `
    <div class="product-card" onclick="openModal(${p.id})">
      ${p.badge ? `<div class="pc-badge ${p.badge.includes("Sale") ? "orange" : "green"}">${p.badge}</div>` : ""}
      <button class="pc-wish ${wishlist.includes(p.id) ? "liked" : ""}" onclick="event.stopPropagation();toggleWishItem(${p.id},this)" title="Wishlist">
        <i class="ti ti-heart"></i>
      </button>
      <div class="pc-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <button class="pc-quickview" onclick="event.stopPropagation();openModal(${p.id})">
          <i class="ti ti-eye" style="font-size:14px;"></i> Quick View
        </button>
      </div>
      <div class="pc-info">
        <div class="pc-name">${p.name}</div>
        <div class="pc-stars">${"★".repeat(p.stars)}${"☆".repeat(5 - p.stars)} <span style="color:#bbb;font-size:11px;">(${p.reviews})</span></div>
        <div class="pc-price-row">
          <div>
            <span class="pc-price">$${p.price.toFixed(2)}</span>
            ${p.oldPrice ? `<span class="pc-old">$${p.oldPrice.toFixed(2)}</span>` : ""}
          </div>
          <button class="pc-add" onclick="event.stopPropagation();addToCart(${p.id})" title="Add to Cart">
            <i class="ti ti-shopping-cart" style="font-size:15px;"></i>
          </button>
        </div>
      </div>
    </div>
  `,
    )
    .join("");
  renderPagination(list.length);
}

function renderPagination(total) {
  const pages = Math.ceil(total / perPage);
  const pg = document.getElementById("pagination");
  if (pages <= 1) {
    pg.innerHTML = "";
    return;
  }
  let html = "";
  for (let i = 1; i <= pages; i++) {
    html += `<button class="${i === currentPage ? "active" : ""}" onclick="goPage(${i})">${i}</button>`;
  }
  html += `<button onclick="goPage(${Math.min(currentPage + 1, pages)})"><i class="ti ti-arrow-right" style="font-size:13px;"></i></button>`;
  pg.innerHTML = html;
}

function goPage(n) {
  currentPage = n;
  renderProducts(filteredProducts);
  window.scrollTo({ top: 300, behavior: "smooth" });
}

function filterCat(cat, el) {
  document
    .querySelectorAll(".cat-pill")
    .forEach((x) => x.classList.remove("active"));
  el.classList.add("active");
  currentPage = 1;
  filteredProducts =
    cat === "All" ? [...products] : products.filter((p) => p.category === cat);
  renderProducts(filteredProducts);
}

/* ============ MODAL ============ */
function openModal(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  currentModal = p;
  document.getElementById("modalMainImg").src = p.img;
  document.getElementById("modalName").innerHTML =
    `${p.name}<span class="m-badge">In Stock</span>`;
  document.getElementById("modalStars").textContent =
    "★".repeat(p.stars) + "☆".repeat(5 - p.stars);
  document.getElementById("modalReviews").textContent =
    `${p.reviews} Reviews | SKU: EC-${100 + p.id}`;
  document.getElementById("modalPrice").textContent = `$${p.price.toFixed(2)}`;
  document.getElementById("modalOldPrice").textContent = p.oldPrice
    ? `$${p.oldPrice.toFixed(2)}`
    : "";
  const sb = document.getElementById("modalSaleBadge");
  if (p.oldPrice) {
    sb.textContent = `${Math.round((1 - p.price / p.oldPrice) * 100)}% OFF`;
    sb.style.display = "inline-block";
  } else sb.style.display = "none";
  document.getElementById("modalDesc").textContent = p.desc;
  document.getElementById("modalCat").textContent = p.category;
  document.getElementById("modalTagsInline").textContent = p.tags.join(", ");
  document.getElementById("modalQty").value = 1;
  document.getElementById("modalTags").innerHTML = p.tags
    .map((t) => `<span>${t}</span>`)
    .join("");
  document.getElementById("modalThumbs").innerHTML = [p.img, p.img]
    .map(
      (im, i) =>
        `<img src="${im}" class="${i === 0 ? "active" : ""}" onclick="this.parentNode.querySelectorAll('img').forEach(x=>x.classList.remove('active'));this.classList.add('active');document.getElementById('modalMainImg').src=this.src" alt="">`,
    )
    .join("");
  const wb = document.getElementById("modalWishBtn");
  wb.style.color = wishlist.includes(p.id) ? "#e53e3e" : "";
  wb.style.borderColor = wishlist.includes(p.id) ? "#e53e3e" : "";
  document.getElementById("modal").classList.add("show");
  document.getElementById("overlay").classList.add("show");
}

function closeModal() {
  document.getElementById("modal").classList.remove("show");
  document.getElementById("overlay").classList.remove("show");
}

function changeQty(d) {
  const inp = document.getElementById("modalQty");
  inp.value = Math.max(1, parseInt(inp.value || 1) + d);
}

function addFromModal() {
  if (!currentModal) return;
  const qty = parseInt(document.getElementById("modalQty").value) || 1;
  for (let i = 0; i < qty; i++) addToCartById(currentModal.id);
  closeModal();
  showToast(`${currentModal.name} added to cart!`);
}

function wishFromModal() {
  if (!currentModal) return;
  toggleWishItem(currentModal.id, null);
  const wb = document.getElementById("modalWishBtn");
  const liked = wishlist.includes(currentModal.id);
  wb.style.color = liked ? "#e53e3e" : "";
  wb.style.borderColor = liked ? "#e53e3e" : "";
}

/* ============ WISHLIST ============ */
function toggleWishItem(id, btn) {
  const p = products.find((x) => x.id === id);
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((x) => x !== id);
    if (btn) btn.classList.remove("liked");
    showToast(`${p.name} removed from wishlist`);
  } else {
    wishlist.push(id);
    if (btn) btn.classList.add("liked");
    showToast(`${p.name} added to wishlist!`);
  }
  document.getElementById("wishBadge").textContent = wishlist.length;
}

function toggleWishlist() {
  showToast(
    wishlist.length
      ? `Wishlist: ${wishlist.length} items`
      : "Wishlist is empty",
  );
}

/* ============ CART ============ */
function addToCart(id) {
  addToCartById(id);
  const p = products.find((x) => x.id === id);
  showToast(`${p.name} added to cart!`);
}

function addToCartById(id) {
  const p = products.find((x) => x.id === id);
  const ex = cart.find((c) => c.id === id);
  if (ex) ex.qty++;
  else cart.push({ ...p, qty: 1 });
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  updateCartUI();
  renderCartItems();
  renderCartTable();
}

function changeCartQty(id, d) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + d);
  updateCartUI();
  renderCartItems();
  renderCartTable();
}

function updateCartUI() {
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const count = cart.reduce((s, c) => s + c.qty, 0);
  document.getElementById("cartBadge").textContent = count;
  document.getElementById("cartTotalHeader").textContent = total.toFixed(2);
  if (document.getElementById("cartTotalSidebar"))
    document.getElementById("cartTotalSidebar").textContent = total.toFixed(2);
  if (document.getElementById("cartSubSidebar"))
    document.getElementById("cartSubSidebar").textContent = total.toFixed(2);
  if (document.getElementById("cartCount2"))
    document.getElementById("cartCount2").textContent = count;
  document.getElementById("cartFooter").style.display = cart.length
    ? "block"
    : "none";
}

function renderCartItems() {
  const el = document.getElementById("cartItems");
  if (!cart.length) {
    el.innerHTML = `<div class="cart-empty"><i class="ti ti-shopping-cart"></i><p style="font-size:14px;margin-top:8px;">Your cart is empty</p></div>`;
    return;
  }
  el.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">$${(item.price * item.qty).toFixed(2)}</div>
        <div class="ci-qty">
          <button onclick="changeCartQty(${item.id},-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeCartQty(${item.id},1)">+</button>
        </div>
      </div>
      <button class="ci-del" onclick="removeFromCart(${item.id})"><i class="ti ti-trash"></i></button>
    </div>
  `,
    )
    .join("");
}

function renderCartTable() {
  const tbody = document.getElementById("cartTableBody");
  if (!tbody) return;
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discounted = subtotal - couponDiscount;
  if (!cart.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:#aaa;">Your cart is empty. <a href="#" onclick="showPage('home')" style="color:#20b526;">Shop now</a></td></tr>`;
  } else {
    tbody.innerHTML = cart
      .map(
        (item) => `
      <tr>
        <td><img class="t-img" src="${item.img}" alt="${item.name}"></td>
        <td><div class="t-name">${item.name}</div><div class="t-cat">${item.category}</div></td>
        <td class="t-price">$${item.price.toFixed(2)}</td>
        <td>
          <div class="t-qty-ctrl">
            <button onclick="changeCartQty(${item.id},-1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeCartQty(${item.id},1)">+</button>
          </div>
        </td>
        <td class="t-price">$${(item.price * item.qty).toFixed(2)}</td>
        <td><button class="t-del" onclick="removeFromCart(${item.id})"><i class="ti ti-x"></i></button></td>
      </tr>
    `,
      )
      .join("");
  }
  if (document.getElementById("csSubtotal"))
    document.getElementById("csSubtotal").textContent =
      `$${subtotal.toFixed(2)}`;
  if (document.getElementById("csDiscount"))
    document.getElementById("csDiscount").textContent =
      `-$${couponDiscount.toFixed(2)}`;
  if (document.getElementById("csTotal"))
    document.getElementById("csTotal").textContent =
      `$${Math.max(0, discounted).toFixed(2)}`;
}

function applyCoupon() {
  const code = document
    .getElementById("couponInput")
    .value.trim()
    .toUpperCase();
  if (code === "FRESH10") {
    couponDiscount = cart.reduce((s, c) => s + c.price * c.qty, 0) * 0.1;
    showToast("Coupon applied! 10% discount");
  } else if (code === "SAVE5") {
    couponDiscount = 5;
    showToast("Coupon applied! $5 off");
  } else {
    couponDiscount = 0;
    showToast("Invalid coupon code");
  }
  renderCartTable();
}

function toggleCart() {
  const sb = document.getElementById("cartSidebar");
  const ov = document.getElementById("overlay");
  if (sb.classList.contains("open")) {
    sb.classList.remove("open");
    ov.classList.remove("show");
  } else {
    renderCartItems();
    sb.classList.add("open");
    ov.classList.add("show");
  }
}

function closeAll() {
  document.getElementById("cartSidebar").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
  closeModal();
}

/* ============ PAGES ============ */
function showPage(page, navEl) {
  document.getElementById("page-home").style.display = "none";
  document.getElementById("page-cart-table").style.display = "none";
  if (page === "home") {
    document.getElementById("page-home").style.display = "block";
  } else if (page === "cart-table") {
    document.getElementById("page-cart-table").style.display = "block";
    renderCartTable();
  }
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.remove("active"));
  if (navEl) navEl.classList.add("active");
}

/* ============ MISC ============ */
function doSearch() {
  const q = document.getElementById("searchInput").value.toLowerCase().trim();
  if (!q) {
    filteredProducts = [...products];
  } else {
    filteredProducts = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }
  currentPage = 1;
  renderProducts(filteredProducts);
  showPage("home");
  showToast(`Found ${filteredProducts.length} results`);
  document
    .getElementById("productsSection")
    .scrollIntoView({ behavior: "smooth" });
}

document.getElementById("searchInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") doSearch();
});

function showToast(msg) {
  const t = document.getElementById("toast");
  document.getElementById("toastMsg").textContent = msg;
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 2800);
}

function checkout() {
  if (!cart.length) {
    showToast("Cart is empty!");
    return;
  }
  showToast("Redirecting to checkout...");
  setTimeout(closeAll, 800);
}

function subNews(e) {
  e.preventDefault();
  showToast("Successfully subscribed!");
  e.target.reset();
}

function startCountdown() {
  const end = new Date();
  end.setDate(end.getDate() + 2);
  end.setHours(end.getHours() + 18);
  function upd() {
    const diff = end - new Date();
    if (diff <= 0) return;
    const d = Math.floor(diff / 86400000),
      h = Math.floor((diff % 86400000) / 3600000),
      m = Math.floor((diff % 3600000) / 60000),
      s = Math.floor((diff % 60000) / 1000);
    document.getElementById("cdH").textContent = String(h).padStart(2, "0");
    document.getElementById("cdM").textContent = String(m).padStart(2, "0");
    document.getElementById("cdS").textContent = String(s).padStart(2, "0");
    document.getElementById("cdD").textContent = String(d).padStart(2, "0");
  }
  upd();
  setInterval(upd, 1000);
}

renderProducts(filteredProducts);
startCountdown();
