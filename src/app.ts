(() => {
  interface CartLine {
    id: number;
    qty: number;
  }

  const CART_KEY = "sirin-meyve-cart";
  const CATEGORIES = ["Hamısı", "Meyvələr", "Tərəvəzlər"];

  const state = {
    category: "Hamısı",
    query: "",
    sort: "default",
    cart: loadCart(),
  };

  function $<T extends HTMLElement>(selector: string): T {
    const el = document.querySelector<T>(selector);
    if (!el) throw new Error(`Element tapılmadı: ${selector}`);
    return el;
  }

  const els = {
    grid: $<HTMLDivElement>("#grid"),
    chips: $<HTMLDivElement>("#chips"),
    search: $<HTMLInputElement>("#search"),
    sort: $<HTMLSelectElement>("#sort"),
    cartBtn: $<HTMLButtonElement>("#open-cart"),
    cartCount: $<HTMLSpanElement>("#cart-count"),
    cartItems: $<HTMLDivElement>("#cart-items"),
    cartTotal: $<HTMLElement>("#cart-total"),
    drawer: $<HTMLElement>("#drawer"),
    overlay: $<HTMLDivElement>("#overlay"),
    closeCart: $<HTMLButtonElement>("#close-cart"),
    checkoutBtn: $<HTMLButtonElement>("#checkout-btn"),
    modal: $<HTMLDivElement>("#modal"),
    closeModal: $<HTMLButtonElement>("#close-modal"),
    form: $<HTMLFormElement>("#order-form"),
    formError: $<HTMLParagraphElement>("#form-error"),
    formWrap: $<HTMLDivElement>("#order-form-wrap"),
    success: $<HTMLDivElement>("#order-success"),
    waLink: $<HTMLAnchorElement>("#wa-link"),
    orderTotal: $<HTMLElement>("#order-total"),
    successClose: $<HTMLButtonElement>("#success-close"),
    toast: $<HTMLDivElement>("#toast"),
  };

  /* ---------- Köməkçi ---------- */

  function loadCart(): CartLine[] {
    const parsed = readJson<unknown>(CART_KEY, []);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((l): l is CartLine => typeof l?.id === "number" && Number.isInteger(l?.qty) && l.qty > 0)
      .filter((l) => PRODUCTS.some((p) => p.id === l.id))
      .slice(0, 50);
  }

  function saveCart(): void {
    writeJson(CART_KEY, state.cart);
  }

  let toastTimer = 0;
  function toast(message: string): void {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 2200);
  }

  function productById(id: number): Product | undefined {
    return PRODUCTS.find((p) => p.id === id);
  }

  /* ---------- Məhsullar ---------- */

  function visibleProducts(): Product[] {
    const q = state.query.trim().toLowerCase();
    let list = PRODUCTS.filter(
      (p) =>
        (state.category === "Hamısı" || p.group === state.category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
    if (state.sort === "price-asc") list = [...list].sort((a, b) => priceOf(a.id) - priceOf(b.id));
    else if (state.sort === "price-desc") list = [...list].sort((a, b) => priceOf(b.id) - priceOf(a.id));
    else if (state.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "az"));
    return list;
  }

  function renderChips(): void {
    els.chips.innerHTML = CATEGORIES.map(
      (c) =>
        `<button class="chip${c === state.category ? " active" : ""}" role="tab" aria-selected="${c === state.category}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`,
    ).join("");
  }

  function renderProducts(animate = true): void {
    const list = visibleProducts();
    if (list.length === 0) {
      els.grid.innerHTML = '<p class="empty">Heç nə tapılmadı 🍃 Başqa söz yoxlayın.</p>';
      return;
    }
    els.grid.innerHTML = list
      .map(
        (p, i) => `
      <article class="card"${animate ? ` style="animation-delay:${Math.min(i, 12) * 40}ms"` : ' style="animation:none"'}>
        <div class="card-img ph" style="background:${escapeHtml(p.color)}">
          <span class="emoji" aria-hidden="true">${p.emoji}</span>
          ${photoHtml(p)}
          ${p.badge ? `<span class="badge">${escapeHtml(p.badge)}</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-meta">${escapeHtml(p.category)} · ${escapeHtml(p.origin)}</div>
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.description)}</p>
        </div>
        <div class="card-foot">
          <div class="price">${money(priceOf(p.id))} <small>/ ${escapeHtml(p.unit)}</small></div>
          <button class="add-btn" data-add="${p.id}" aria-label="${escapeHtml(p.name)} səbətə at">+ Səbət</button>
        </div>
      </article>`,
      )
      .join("");
  }

  /* ---------- Səbət ---------- */

  function cartTotal(): number {
    return state.cart.reduce((sum, line) => sum + priceOf(line.id) * line.qty, 0);
  }

  function addToCart(id: number): void {
    const line = state.cart.find((l) => l.id === id);
    if (line) line.qty = Math.min(50, line.qty + 1);
    else state.cart.push({ id, qty: 1 });
    saveCart();
    renderCart();
    els.cartBtn.classList.remove("bump");
    void els.cartBtn.offsetWidth;
    els.cartBtn.classList.add("bump");
    const p = productById(id);
    if (p) toast(`${p.emoji} ${p.name} səbətə əlavə olundu`);
  }

  function changeQty(id: number, delta: number): void {
    const line = state.cart.find((l) => l.id === id);
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) state.cart = state.cart.filter((l) => l.id !== id);
    else line.qty = Math.min(50, line.qty);
    saveCart();
    renderCart();
  }

  function removeFromCart(id: number): void {
    state.cart = state.cart.filter((l) => l.id !== id);
    saveCart();
    renderCart();
  }

  function renderCart(): void {
    const count = state.cart.reduce((n, l) => n + l.qty, 0);
    els.cartCount.textContent = String(count);
    els.cartTotal.textContent = money(cartTotal());
    els.checkoutBtn.disabled = state.cart.length === 0;

    if (state.cart.length === 0) {
      els.cartItems.innerHTML = '<div class="cart-empty"><span>🧺</span>Səbətiniz boşdur.<br />Şirin bir şey seçin!</div>';
      return;
    }
    els.cartItems.innerHTML = state.cart
      .map((line) => {
        const p = productById(line.id);
        if (!p) return "";
        const price = priceOf(p.id);
        return `
      <div class="line">
        <div class="line-emoji ph" style="background:${escapeHtml(p.color)}"><span class="emoji">${p.emoji}</span>${photoHtml(p)}</div>
        <div class="line-info">
          <b>${escapeHtml(p.name)}</b>
          <small>${money(price)} / ${escapeHtml(p.unit)} · ${money(price * line.qty)}</small>
        </div>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="Azalt">−</button>
          <span>${line.qty}</span>
          <button data-inc="${p.id}" aria-label="Artır">+</button>
        </div>
        <button class="remove" data-remove="${p.id}" aria-label="Sil">✕</button>
      </div>`;
      })
      .join("");
  }

  function openCart(): void {
    els.overlay.hidden = false;
    els.drawer.classList.add("open");
    els.drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart(): void {
    els.overlay.hidden = true;
    els.drawer.classList.remove("open");
    els.drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ---------- Sifariş (WhatsApp ilə) ---------- */

  function openModal(): void {
    if (state.cart.length === 0) return;
    closeCart();
    els.formWrap.hidden = false;
    els.success.hidden = true;
    els.formError.textContent = "";
    els.modal.hidden = false;
    document.body.style.overflow = "hidden";
    els.form.querySelector<HTMLInputElement>("input[name=name]")?.focus();
  }

  function closeModal(): void {
    els.modal.hidden = true;
    document.body.style.overflow = "";
  }

  function fail(message: string, field: string): void {
    els.formError.textContent = message;
    const input = els.form.querySelector<HTMLInputElement>(`[name=${field}]`);
    input?.classList.add("invalid");
    input?.focus();
  }

  function buildOrderText(name: string, phone: string, address: string, note: string): string {
    const lines = state.cart.map((line) => {
      const p = productById(line.id);
      if (!p) return "";
      const price = priceOf(p.id);
      return `• ${p.name} — ${line.qty} × ${price.toFixed(2)} = ${money(price * line.qty)}`;
    });
    return [
      `🍓 Yeni sifariş — ${SHOP.name}`,
      "",
      `Ad: ${name}`,
      `Telefon: ${phone}`,
      `Ünvan: ${address}`,
      note ? `Qeyd: ${note}` : "",
      "",
      "Məhsullar:",
      ...lines,
      "",
      `Ümumi: ${money(cartTotal())}`,
    ]
      .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
      .join("\n");
  }

  function submitOrder(event: SubmitEvent): void {
    event.preventDefault();
    const form = new FormData(els.form);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const address = String(form.get("address") ?? "").trim();
    const note = String(form.get("note") ?? "").trim();

    els.form.querySelectorAll("input").forEach((i) => i.classList.remove("invalid"));
    if (name.length < 2) return fail("Adınızı yazın.", "name");
    if (!/^[+\d][\d\s()-]{6,18}$/.test(phone)) return fail("Telefon nömrəsi düzgün deyil.", "phone");
    if (address.length < 5) return fail("Ünvanı yazın.", "address");

    const text = buildOrderText(name, phone, address, note);
    const url = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
    const total = cartTotal();
    window.open(url, "_blank", "noopener");

    els.waLink.href = url;
    els.orderTotal.textContent = money(total);
    els.formWrap.hidden = true;
    els.success.hidden = false;
    state.cart = [];
    saveCart();
    renderCart();
    els.form.reset();
  }

  /* ---------- Hadisələr ---------- */

  els.chips.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category ?? "Hamısı";
    renderChips();
    renderProducts();
  });

  let searchTimer = 0;
  els.search.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      state.query = els.search.value;
      renderProducts();
    }, 150);
  });

  els.sort.addEventListener("change", () => {
    state.sort = els.sort.value;
    renderProducts();
  });

  els.grid.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-add]");
    if (btn) addToCart(Number(btn.dataset.add));
  });

  els.cartItems.addEventListener("click", (e) => {
    const target = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!target) return;
    if (target.dataset.inc) changeQty(Number(target.dataset.inc), 1);
    else if (target.dataset.dec) changeQty(Number(target.dataset.dec), -1);
    else if (target.dataset.remove) removeFromCart(Number(target.dataset.remove));
  });

  els.cartBtn.addEventListener("click", openCart);
  els.closeCart.addEventListener("click", closeCart);
  els.overlay.addEventListener("click", closeCart);
  els.checkoutBtn.addEventListener("click", openModal);
  els.closeModal.addEventListener("click", closeModal);
  els.successClose.addEventListener("click", closeModal);
  els.modal.addEventListener("click", (e) => {
    if (e.target === els.modal) closeModal();
  });
  els.form.addEventListener("submit", submitOrder);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!els.modal.hidden) closeModal();
    else closeCart();
  });

  /* ---------- Başlanğıc ---------- */

  const cacheFresh = readPhotoCache();
  renderChips();
  renderProducts();
  renderCart();
  if (!cacheFresh) {
    void refreshPhotos().then((changed) => {
      if (!changed) return;
      renderProducts(false);
      renderCart();
    });
  }
})();
