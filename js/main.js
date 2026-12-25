(() => {
  const products = window.BEAN_PRODUCTS;
  const cart = new Map();
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const toast = $("#toast");

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function addToCart(id) {
    if (!products[id]) return;
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    notify("Mahsulot savatchaga qo‘shildi.");
  }

  function changeQuantity(id, delta) {
    const next = (cart.get(id) || 0) + delta;
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    renderCart();
  }

  function renderCart() {
    const totalCount = [...cart.values()].reduce((sum, value) => sum + value, 0);
    $(".cart-count").textContent = totalCount;
    const container = $("#cart-items");
    if (!cart.size) {
      container.innerHTML = '<p class="empty-cart">Hozircha savatchangiz bo‘sh.</p>';
    } else {
      container.innerHTML = [...cart.entries()].map(([id, qty]) => {
        const item = products[id];
        return `<div class="cart-item">
          <div><strong>${item.name}</strong><small>$${item.price.toFixed(2)} · ${qty} dona</small></div>
          <div class="quantity">
            <button type="button" data-qty="${id}" data-delta="-1" aria-label="Kamaytirish">−</button>
            <span>${qty}</span>
            <button type="button" data-qty="${id}" data-delta="1" aria-label="Ko‘paytirish">+</button>
          </div>
        </div>`;
      }).join("");
    }
    const total = [...cart.entries()].reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);
    $("#cart-total").textContent = `$${total.toFixed(2)}`;
  }

  function openCart() {
    $("#cart-drawer").classList.add("open");
    $("#cart-overlay").classList.add("open");
    $("#cart-drawer").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    $("#cart-drawer").classList.remove("open");
    $("#cart-overlay").classList.remove("open");
    $("#cart-drawer").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  $$(".add-button").forEach(button => button.addEventListener("click", () => addToCart(button.dataset.add)));
  $$(".quick-add").forEach(button => button.addEventListener("click", () => {
    const id = button.closest(".product-card").dataset.id;
    addToCart(id);
  }));
  $(".cart-open").addEventListener("click", openCart);
  $(".cart-close").addEventListener("click", closeCart);
  $("#cart-overlay").addEventListener("click", closeCart);
  $("#cart-items").addEventListener("click", event => {
    const button = event.target.closest("[data-qty]");
    if (button) changeQuantity(button.dataset.qty, Number(button.dataset.delta));
  });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });

  $$(".filter").forEach(button => button.addEventListener("click", () => {
    $$(".filter").forEach(tab => tab.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    $$(".product-card").forEach(card => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
    });
  }));

  const menuToggle = $(".menu-toggle");
  const mobileMenu = $(".mobile-menu");
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  });
  $$(".mobile-menu a").forEach(link => link.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  }));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(element => revealObserver.observe(element));

  $("#contact-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = $("#name").value.trim();
    const phone = $("#phone").value.trim();
    if (!name || !phone) return;
    $(".form-message").textContent = "Rahmat, " + name + "! Demo shakl muvaffaqiyatli tekshirildi.";
    form.reset();
  });

  $(".checkout-button").addEventListener("click", () => {
    if (!cart.size) return notify("Avval savatchaga mahsulot qo‘shing.");
    notify("Bu demo. To‘lov tizimi hali ulanmagan.");
  });

  renderCart();
})();
