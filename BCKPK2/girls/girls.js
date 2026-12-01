// Navigation back to Main
document.getElementById("btn").onclick = () => {
    window.location.href = "../main/index.html";
};

// State Helpers
let discountApplied = false;
let activeProduct = null;
let selectedSize = "S";

const getCart = () => JSON.parse(localStorage.getItem("neonStoreCart")) || [];
const saveCart = (cart) => {
    localStorage.setItem("neonStoreCart", JSON.stringify(cart));
    updateBadges();
};

const getWishlist = () => JSON.parse(localStorage.getItem("neonStoreWishlist")) || [];
const saveWishlist = (list) => {
    localStorage.setItem("neonStoreWishlist", JSON.stringify(list));
    updateBadges();
};

function updateBadges() {
    const cartCount = getCart().reduce((sum, item) => sum + item.qty, 0);
    document.getElementById("cart-count").textContent = cartCount;
    document.getElementById("wish-count").textContent = getWishlist().length;
}

function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
}

// Product Card Setup
const cards = Array.from(document.querySelectorAll(".product-card"));
const rows = [
    document.getElementById("row1"),
    document.getElementById("row2"),
    document.getElementById("row3")
];

cards.forEach((card) => {
    const name = card.dataset.name;
    const price = parseFloat(card.dataset.price);
    const img = card.querySelector("img");
    const heartBtn = card.querySelector(".heart-btn");
    const quickAddBtn = card.querySelector(".quick-add");

    if (getWishlist().some((item) => item.name === name)) {
        heartBtn.classList.add("saved");
    }

    // Wishlist Toggle
    heartBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        let list = getWishlist();
        if (list.some((item) => item.name === name)) {
            list = list.filter((item) => item.name !== name);
            heartBtn.classList.remove("saved");
            showToast(`Removed "${name}" from Saved`);
        } else {
            list.push({ name, price, img: img.src });
            heartBtn.classList.add("saved");
            showToast(`♥ Saved "${name}" to Wishlist!`);
        }
        saveWishlist(list);
    });

    // Open Quick-View Modal
    img.addEventListener("click", () => {
        activeProduct = { name, price, img: img.src };
        document.getElementById("qv-img").src = img.src;
        document.getElementById("qv-title").textContent = name;
        document.getElementById("qv-price").textContent = `$${price.toFixed(2)}`;
        document.getElementById("qv-modal").classList.add("active");
    });

    // Quick Add (Default Size S)
    quickAddBtn.addEventListener("click", () => {
        addToBag(name, price, img.src, "S");
    });
});

function addToBag(name, price, img, size) {
    const cart = getCart();
    const existing = cart.find((item) => item.name === name && item.size === size);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, img, size, qty: 1 });
    }
    saveCart(cart);
    showToast(`Added "${name}" (${size}) to Bag!`);
}

// Modal Controls
document.querySelectorAll(".size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".size-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedSize = btn.dataset.size;
    });
});

document.getElementById("modal-add-btn").addEventListener("click", () => {
    if (!activeProduct) return;
    addToBag(activeProduct.name, activeProduct.price, activeProduct.img, selectedSize);
    document.getElementById("qv-modal").classList.remove("active");
});

document.getElementById("close-qv").onclick = () => {
    document.getElementById("qv-modal").classList.remove("active");
};

// Live Search, Category, Price Filter & Sort
const searchInput = document.getElementById("search-input");
const catFilter = document.getElementById("category-filter");
const priceFilter = document.getElementById("price-filter");
const sortFilter = document.getElementById("sort-filter");

function filterProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const cat = catFilter.value;
    const priceRange = priceFilter.value;
    const sortBy = sortFilter.value;

    const sorted = [...cards].sort((a, b) => {
        const pA = parseFloat(a.dataset.price);
        const pB = parseFloat(b.dataset.price);
        if (sortBy === "low-high") return pA - pB;
        if (sortBy === "high-low") return pB - pA;
        return cards.indexOf(a) - cards.indexOf(b);
    });

    const visibleCards = sorted.filter((card) => {
        const name = card.dataset.name.toLowerCase();
        const price = parseFloat(card.dataset.price);
        const cardCat = card.dataset.cat;

        const matchName = name.includes(query);
        const matchCat = cat === "all" || cardCat === cat;
        let matchPrice = true;
        if (priceRange === "under50") matchPrice = price < 50;
        else if (priceRange === "50to75") matchPrice = price >= 50 && price <= 75;
        else if (priceRange === "over75") matchPrice = price > 75;

        return matchName && matchCat && matchPrice;
    });

    cards.forEach((c) => (c.style.display = "none"));

    visibleCards.forEach((card, index) => {
        card.style.display = "flex";
        const targetRow = rows[Math.floor(index / 5)] || rows[2];
        targetRow.appendChild(card);
    });

    rows.forEach((row) => {
        const hasVisible = Array.from(row.children).some((c) => c.style.display !== "none");
        row.style.display = hasVisible ? "grid" : "none";
    });

    document.getElementById("empty-state").style.display = visibleCards.length === 0 ? "block" : "none";
}

[searchInput, catFilter, priceFilter, sortFilter].forEach((el) => {
    el.addEventListener("input", filterProducts);
    el.addEventListener("change", filterProducts);
});

// Slide-Out Drawer (Bag & Wishlist)
const drawerOverlay = document.getElementById("drawer-overlay");
const drawerBody = document.getElementById("drawer-body");
const drawerFooter = document.getElementById("drawer-footer");
const drawerTitle = document.getElementById("drawer-title");

function renderBagDrawer() {
    drawerTitle.textContent = "Your Shopping Bag";
    drawerFooter.style.display = "flex";
    const cart = getCart();
    drawerBody.innerHTML = "";

    if (cart.length === 0) {
        drawerBody.innerHTML = `<p style="color:#cbd5e1; text-align:center; margin-top:2rem;">Your bag is empty.</p>`;
        updateTotals(0);
        return;
    }

    let subtotal = 0;
    cart.forEach((item, idx) => {
        subtotal += item.price * item.qty;
        drawerBody.innerHTML += `
            <div class="drawer-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="drawer-item-info">
                    <h4>${item.name} (${item.size})</h4>
                    <small>$${(item.price * item.qty).toFixed(2)}</small>
                </div>
                <div class="qty-box">
                    <button onclick="updateQty(${idx}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="updateQty(${idx}, 1)">+</button>
                </div>
            </div>
        `;
    });

    updateTotals(subtotal);
}

function updateTotals(subtotal) {
    const discount = discountApplied ? subtotal * 0.2 : 0;
    const total = subtotal - discount;

    document.getElementById("bag-subtotal").textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById("discount-line").style.display = discountApplied && subtotal > 0 ? "flex" : "none";
    document.getElementById("bag-discount").textContent = `-$${discount.toFixed(2)}`;
    document.getElementById("bag-total").textContent = `$${total.toFixed(2)}`;
}

window.updateQty = (idx, delta) => {
    const cart = getCart();
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(cart);
    renderBagDrawer();
};

function renderWishDrawer() {
    drawerTitle.textContent = "Saved Wishlist";
    drawerFooter.style.display = "none";
    const list = getWishlist();
    drawerBody.innerHTML = "";

    if (list.length === 0) {
        drawerBody.innerHTML = `<p style="color:#cbd5e1; text-align:center; margin-top:2rem;">No saved items yet. Click ♥ on any look!</p>`;
        return;
    }

    list.forEach((item) => {
        drawerBody.innerHTML += `
            <div class="drawer-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="drawer-item-info">
                    <h4>${item.name}</h4>
                    <small>$${item.price.toFixed(2)}</small>
                </div>
                <button class="quick-add" onclick="moveWishToBag('${item.name}', ${item.price}, '${item.img}')">+ Bag</button>
            </div>
        `;
    });
}

window.moveWishToBag = (name, price, img) => {
    addToBag(name, price, img, "S");
    renderBagDrawer();
};

document.getElementById("open-cart-btn").onclick = () => {
    renderBagDrawer();
    drawerOverlay.classList.add("active");
};

document.getElementById("open-wish-btn").onclick = () => {
    renderWishDrawer();
    drawerOverlay.classList.add("active");
};

document.getElementById("close-drawer").onclick = () => drawerOverlay.classList.remove("active");
drawerOverlay.addEventListener("click", (e) => {
    if (e.target === drawerOverlay) drawerOverlay.classList.remove("active");
});

document.getElementById("apply-promo").onclick = () => {
    const code = document.getElementById("promo-input").value.trim().toUpperCase();
    if (code === "NEON20") {
        discountApplied = true;
        renderBagDrawer();
        showToast("⚡ Code NEON20 applied! 20% OFF");
    } else {
        showToast("Invalid code. Try NEON20!");
    }
};

document.getElementById("checkout-btn").onclick = () => {
    if (getCart().length === 0) return showToast("Your bag is empty!");
    saveCart([]);
    discountApplied = false;
    renderBagDrawer();
    drawerOverlay.classList.remove("active");
    showToast("🎉 Order Confirmed! Thanks for shopping NEON // STORE.");
};

updateBadges();