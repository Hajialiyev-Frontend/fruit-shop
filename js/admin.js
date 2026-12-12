"use strict";
(() => {
    const SESSION_KEY = "sm_admin_ok";
    function $(selector) {
        const el = document.querySelector(selector);
        if (!el)
            throw new Error(`Element tapılmadı: ${selector}`);
        return el;
    }
    const loginView = $("#login-view");
    const panelView = $("#panel-view");
    const loginForm = $("#login-form");
    const loginError = $("#login-error");
    const list = $("#price-list");
    const toastEl = $("#toast");
    const exportBox = $("#export-box");
    const exportWrap = $("#export-wrap");
    const pwForm = $("#pw-form");
    const pwWrap = $("#pw-wrap");
    const pwMsg = $("#pw-msg");
    let toastTimer = 0;
    function toast(message) {
        toastEl.textContent = message;
        toastEl.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 2200);
    }
    /* ---------- Giriş ---------- */
    let fails = 0;
    let lockedUntil = 0;
    function isLoggedIn() {
        try {
            return sessionStorage.getItem(SESSION_KEY) === "1";
        }
        catch {
            return false;
        }
    }
    function setLoggedIn(on) {
        try {
            if (on)
                sessionStorage.setItem(SESSION_KEY, "1");
            else
                sessionStorage.removeItem(SESSION_KEY);
        }
        catch {
            /* sessionStorage yoxdursa panel yalnız bu səhifədə açıq qalır */
        }
    }
    function showLogin() {
        panelView.hidden = true;
        loginView.hidden = false;
        loginForm.querySelector("input")?.focus();
    }
    function showPanel() {
        pruneDraft();
        loginView.hidden = true;
        panelView.hidden = false;
        renderList();
    }
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        loginError.textContent = "";
        if (Date.now() < lockedUntil) {
            loginError.textContent = `Çox cəhd edildi. ${Math.ceil((lockedUntil - Date.now()) / 1000)} saniyə gözləyin.`;
            return;
        }
        const password = String(new FormData(loginForm).get("password") ?? "");
        if (sha256Hex(password) === currentAdminHash()) {
            fails = 0;
            setLoggedIn(true);
            loginForm.reset();
            showPanel();
            return;
        }
        fails += 1;
        if (fails >= 5) {
            lockedUntil = Date.now() + 30000;
            fails = 0;
        }
        loginError.textContent = "Parol yanlışdır.";
    });
    $("#logout-btn").addEventListener("click", () => {
        setLoggedIn(false);
        showLogin();
    });
    /* ---------- Qiymətlər ---------- */
    /** Dərc olunmuş qiymətlə eyni olan qaralamaları təmizləyir. */
    function pruneDraft() {
        const draft = loadDraft();
        let changed = false;
        for (const key of Object.keys(draft)) {
            if (Math.abs(draft[key] - publishedPrice(Number(key))) < 0.0001) {
                delete draft[key];
                changed = true;
            }
        }
        if (changed)
            writeJson(DRAFT_KEY, draft);
    }
    function renderList() {
        let lastGroup = "";
        list.innerHTML = PRODUCTS.map((p) => {
            const heading = p.group !== lastGroup
                ? `<h2 class="group-title">${(lastGroup = p.group) === "Meyvələr" ? "🍎" : "🥕"} ${escapeHtml(p.group)}</h2>`
                : "";
            const price = priceOf(p.id);
            const changed = Math.abs(price - publishedPrice(p.id)) > 0.0001;
            return `${heading}
      <div class="price-row" data-id="${p.id}">
        <div class="price-emoji ph" style="background:${escapeHtml(p.color)}"><span class="emoji">${p.emoji}</span>${photoHtml(p)}</div>
        <div class="price-info"><b>${escapeHtml(p.name)}</b><small>${changed ? `Dərc olunmuş: ${money(publishedPrice(p.id))}` : escapeHtml(p.category)}</small></div>
        <div class="price-edit">
          <input type="number" inputmode="decimal" min="0.01" max="9999" step="0.01" value="${price.toFixed(2)}" data-original="${price.toFixed(2)}" aria-label="${escapeHtml(p.name)} qiyməti" />
          <span class="unit">${SHOP.currency} / ${escapeHtml(p.unit)}</span>
          <button class="save-btn" disabled>Saxla</button>
        </div>
      </div>`;
        }).join("");
    }
    list.addEventListener("input", (e) => {
        const input = e.target;
        const btn = input.closest(".price-row")?.querySelector(".save-btn");
        if (!btn)
            return;
        btn.disabled = input.value === input.dataset.original || input.value.trim() === "";
        btn.classList.remove("saved");
        btn.textContent = "Saxla";
    });
    function savePrice(row) {
        const input = row.querySelector("input");
        const btn = row.querySelector(".save-btn");
        if (!input || !btn)
            return;
        const price = Math.round(Number(input.value) * 100) / 100;
        if (!Number.isFinite(price) || price < 0.01 || price > 9999) {
            toast("Qiymət 0.01 ilə 9999 arasında olmalıdır.");
            return;
        }
        const id = Number(row.dataset.id);
        const draft = loadDraft();
        if (Math.abs(price - publishedPrice(id)) < 0.0001)
            delete draft[String(id)];
        else
            draft[String(id)] = price;
        writeJson(DRAFT_KEY, draft);
        input.value = price.toFixed(2);
        input.dataset.original = price.toFixed(2);
        btn.disabled = true;
        btn.textContent = "Saxlandı ✓";
        btn.classList.add("saved");
        toast("Qiymət saxlanıldı");
    }
    list.addEventListener("click", (e) => {
        const btn = e.target.closest(".save-btn");
        const row = btn?.closest(".price-row");
        if (btn && row && !btn.disabled)
            savePrice(row);
    });
    list.addEventListener("keydown", (e) => {
        if (e.key !== "Enter")
            return;
        const row = e.target.closest(".price-row");
        const btn = row?.querySelector(".save-btn");
        if (row && btn && !btn.disabled)
            savePrice(row);
    });
    /* ---------- Dərc üçün qiymət faylı ---------- */
    function buildPricesFile() {
        const rows = PRODUCTS.map((p) => `  ${p.id}: ${Number(priceOf(p.id).toFixed(2))}, // ${p.name}`);
        return `// Qiymətlər (${SHOP.currency}). Admin panelindən yaradılıb.\nconst PRICES = {\n${rows.join("\n")}\n};\n`;
    }
    $("#export-btn").addEventListener("click", async () => {
        const text = buildPricesFile();
        exportBox.value = text;
        exportWrap.hidden = false;
        try {
            await navigator.clipboard.writeText(text);
            toast("Kopyalandı. İndi prices faylına yapışdırın.");
        }
        catch {
            exportBox.focus();
            exportBox.select();
            toast("Mətni seçib əl ilə kopyalayın (Ctrl+C).");
        }
    });
    $("#reset-btn").addEventListener("click", () => {
        if (!window.confirm("Saxlanmış dəyişikliklər silinsin və dərc olunmuş qiymətlərə qayıdılsın?"))
            return;
        writeJson(DRAFT_KEY, {});
        exportWrap.hidden = true;
        renderList();
        toast("Dərc olunmuş qiymətlərə qayıdıldı");
    });
    /* ---------- Parolu dəyiş ---------- */
    $("#pw-btn").addEventListener("click", () => {
        pwWrap.hidden = !pwWrap.hidden;
        pwMsg.textContent = "";
        if (!pwWrap.hidden)
            pwForm.querySelector("input")?.focus();
    });
    pwForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = new FormData(pwForm);
        const oldPw = String(data.get("old") ?? "");
        const newPw = String(data.get("new") ?? "");
        if (sha256Hex(oldPw) !== currentAdminHash()) {
            pwMsg.textContent = "Köhnə parol yanlışdır.";
            return;
        }
        if (newPw.length < 8) {
            pwMsg.textContent = "Yeni parol ən azı 8 simvol olmalıdır.";
            return;
        }
        try {
            localStorage.setItem(ADMIN_HASH_KEY, sha256Hex(newPw));
        }
        catch {
            pwMsg.textContent = "Brauzer parolu saxlamağa icazə vermir.";
            return;
        }
        pwForm.reset();
        pwWrap.hidden = true;
        toast("Parol dəyişdirildi (bu brauzerdə)");
    });
    /* ---------- Başlanğıc ---------- */
    readPhotoCache();
    if (isLoggedIn())
        showPanel();
    else
        showLogin();
    void refreshPhotos().then((changed) => {
        if (changed && !panelView.hidden)
            renderList();
    });
})();
