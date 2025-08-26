(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  function money(cents){
    return (cents/100).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
  }

  function renderProducts(){
    const grid = document.querySelector('[data-products]');
    if(!grid) return;
    grid.innerHTML = TinyTalesProducts.slice(0, 8).map(p => `
      <article class="product-card">
        <div class="product-art" style="background:${p.color}">${p.emoji}</div>
        <header class="product-head">
          <h3>${p.name}</h3>
        </header>
        <div class="product-meta">
          <span class="price">${money(p.priceCents)}</span>
          <button class="btn btn-accent add-to-cart" data-id="${p.id}">Add</button>
        </div>
      </article>
    `).join('');

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-to-cart');
      if(!btn) return;
      const id = btn.getAttribute('data-id');
      window.TinyTalesCart.add(id, 1);
      openCart();
    });
  }

  function renderCart(){
    const container = document.querySelector('[data-cart-items]');
    if(!container) return;
    const lines = TinyTalesCart.items();
    container.innerHTML = lines.length ? lines.map(l => `
      <div class="cart-line">
        <div class="cart-line-art" style="background:${l.product.color}">${l.product.emoji}</div>
        <div class="cart-line-info">
          <div class="name">${l.product.name}</div>
          <div class="price">${money(l.product.priceCents)}</div>
        </div>
        <div class="cart-line-qty">
          <button class="qty-btn" data-action="dec" data-id="${l.product.id}">−</button>
          <input class="qty-input" type="number" min="1" value="${l.qty}" data-id="${l.product.id}" />
          <button class="qty-btn" data-action="inc" data-id="${l.product.id}">+</button>
        </div>
        <button class="icon-button remove-line" aria-label="Remove" data-id="${l.product.id}">✕</button>
      </div>
    `).join('') : '<p class="cart-empty">Your cart is empty. Add something cute! ✨</p>';

    $('[data-cart-subtotal]').textContent = money(TinyTalesCart.subtotalCents());
    updateCartCount();
  }

  function updateCartCount(){
    const count = TinyTalesCart.count();
    $$('[data-cart-count]').forEach(el => el.textContent = count);
  }

  function openCart(){
    const drawer = $('#cart-drawer');
    const overlay = $('#cart-overlay');
    if(!drawer || !overlay) return;
    renderCart();
    drawer.setAttribute('aria-hidden', 'false');
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCart(){
    const drawer = $('#cart-drawer');
    const overlay = $('#cart-overlay');
    if(!drawer || !overlay) return;
    drawer.setAttribute('aria-hidden', 'true');
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  function attachCartEvents(){
    const openBtn = $('#cart-button');
    const closeBtn = $('#cart-close');
    const overlay = $('#cart-overlay');
    openBtn && openBtn.addEventListener('click', openCart);
    closeBtn && closeBtn.addEventListener('click', closeCart);
    overlay && overlay.addEventListener('click', closeCart);

    const itemsEl = document.querySelector('[data-cart-items]');
    itemsEl && itemsEl.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('.remove-line');
      if(removeBtn){ TinyTalesCart.remove(removeBtn.getAttribute('data-id')); renderCart(); return; }

      const qtyBtn = e.target.closest('.qty-btn');
      if(qtyBtn){
        const id = qtyBtn.getAttribute('data-id');
        const line = TinyTalesCart.items().find(l => l.product.id === id);
        if(!line) return;
        const next = qtyBtn.getAttribute('data-action') === 'inc' ? line.qty + 1 : Math.max(1, line.qty - 1);
        TinyTalesCart.setQty(id, next);
        renderCart();
      }
    });

    itemsEl && itemsEl.addEventListener('change', (e) => {
      const input = e.target.closest('.qty-input');
      if(!input) return;
      const id = input.getAttribute('data-id');
      const qty = Math.max(1, parseInt(input.value || '1', 10));
      TinyTalesCart.setQty(id, qty);
      renderCart();
    });

    document.addEventListener('cart:changed', renderCart);
  }

  function footerYear(){
    const el = document.getElementById('year');
    if(el) el.textContent = new Date().getFullYear();
  }

  // Checkout page rendering
  function maybeRenderCheckout(){
    const summary = document.querySelector('[data-checkout-summary]');
    if(!summary) return;
    const lines = TinyTalesCart.items();
    summary.innerHTML = lines.length ? lines.map(l => `
      <div class="co-line">
        <div class="co-art" style="background:${l.product.color}">${l.product.emoji}</div>
        <div class="co-info">
          <div class="name">${l.product.name}</div>
          <div class="meta">Qty ${l.qty} · ${money(l.product.priceCents)}</div>
        </div>
        <div class="co-line-total">${money(l.product.priceCents * l.qty)}</div>
      </div>
    `).join('') : '<p>Your cart is empty.</p>';

    const subtotal = TinyTalesCart.subtotalCents();
    const shipping = subtotal > 3000 ? 0 : (lines.length ? 499 : 0);
    const total = subtotal + shipping;
    $('[data-co-subtotal]').textContent = money(subtotal);
    $('[data-co-shipping]').textContent = shipping ? money(shipping) + ' (standard)' : 'Free';
    $('[data-co-total]').textContent = money(total);

    const form = document.getElementById('checkout-form');
    if(form){
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        if(!data.name || !data.email || !data.address){
          alert('Please fill your name, email, and address.');
          return;
        }
        TinyTalesCart.clear();
        form.reset();
        summary.innerHTML = '<p>Thank you! Your order has been placed. ✨</p>';
        $('[data-co-subtotal]').textContent = money(0);
        $('[data-co-shipping]').textContent = money(0);
        $('[data-co-total]').textContent = money(0);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    attachCartEvents();
    renderCart();
    updateCartCount();
    footerYear();
    maybeRenderCheckout();
  });
})();