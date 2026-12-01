const btn1 = document.getElementById("d1");
const btn2 = document.getElementById("d2");

btn1.onclick = () => {
    window.location.href = "../boys/boys.html";
};

btn2.onclick = () => {
    window.location.href = "../girls/girls.html";
};

// Keyboard accessibility (Enter / Space)
[btn1, btn2].forEach((btn) => {
    btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            btn.click();
        }
    });
});

// Sync live Cart & Wishlist counters from localStorage
function syncHomeBadges() {
    const cart = JSON.parse(localStorage.getItem("neonStoreCart")) || [];
    const wishlist = JSON.parse(localStorage.getItem("neonStoreWishlist")) || [];

    const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const cartEl = document.getElementById("main-cart-count");
    const wishEl = document.getElementById("main-wish-count");

    if (cartEl) cartEl.textContent = totalCartQty;
    if (wishEl) wishEl.textContent = wishlist.length;
}

syncHomeBadges();
window.addEventListener("focus", syncHomeBadges);