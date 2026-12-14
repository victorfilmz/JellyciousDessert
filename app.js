(() => {
  const WHATSAPP_NUMBER = '17873682541';
  const STORAGE_KEY = 'jellycious_dessert_cart_v1';

  let catalogData = null;
  let activeCategory = 'todos';
  let cart = loadCart();
  const selectedState = {}; // { [productId]: { optionIndex, flavor } }

  // DOM Elements
  const filtersEl = document.getElementById('category-filters');
  const gridEl = document.getElementById('products-grid');
  const cartBadgeEl = document.getElementById('cart-badge');
  const floatingCartTextEl = document.getElementById('floating-cart-text');
  const cartModalEl = document.getElementById('cart-modal');
  const cartItemsEl = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const flyerModalEl = document.getElementById('flyer-modal');
  const toastEl = document.getElementById('toast');

  function loadCart() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('opacity-0');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.add('opacity-0'), 2200);
  }

  function formatPrice(amount) {
    return `$${Number(amount).toFixed(0)}`;
  }

  function getSelection(product) {
    if (!selectedState[product.id]) {
      selectedState[product.id] = {
        optionIndex: 0,
        flavor: product.sabores && product.sabores.length ? product.sabores[0] : null
      };
    }
    return selectedState[product.id];
  }

  function renderFilters() {
    filtersEl.innerHTML = catalogData.categorias
      .map((cat) => {
        const isActive = cat.id === activeCategory;
        return `
          <button
            type="button"
            data-category="${cat.id}"
            class="px-4 py-2 rounded-full text-sm font-bold border transition whitespace-nowrap ${
              isActive
                ? 'pill-active'
                : 'bg-white text-brand-cocoa border-pink-200 hover:bg-brand-blush'
            }"
          >
            ${cat.icono} ${cat.nombre}
          </button>
        `;
      })
      .join('');

    filtersEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category;
        renderFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const items =
      activeCategory === 'todos'
        ? catalogData.productos
        : catalogData.productos.filter((p) => p.categoria === activeCategory);

    gridEl.innerHTML = items
      .map((product) => {
        const sel = getSelection(product);
        const currentOption = product.opciones[sel.optionIndex];

        const flavorsHtml =
          product.sabores && product.sabores.length
            ? `
              <div class="space-y-1.5">
                <span class="text-[11px] font-extrabold uppercase tracking-wider text-brand-berry">Sabor:</span>
                <div class="flex flex-wrap gap-1.5">
                  ${product.sabores
                    .map(
                      (sabor) => `
                        <button
                          type="button"
                          data-action="flavor"
                          data-id="${product.id}"
                          data-flavor="${sabor}"
                          class="px-3 py-1 rounded-full text-xs font-bold border transition ${
                            sel.flavor === sabor
                              ? 'bg-brand-pink text-white border-brand-pink shadow-sm'
                              : 'bg-brand-blush/60 text-brand-cocoa border-pink-200 hover:bg-pink-100'
                          }"
                        >
                          ${sabor}
                        </button>
                      `
                    )
                    .join('')}
                </div>
              </div>
            `
            : '';

        const optionsHtml =
          product.opciones.length > 1
            ? `
              <div class="space-y-1.5">
                <span class="text-[11px] font-extrabold uppercase tracking-wider text-brand-berry">Opción:</span>
                <div class="flex flex-wrap gap-1.5">
                  ${product.opciones
                    .map(
                      (opt, idx) => `
                        <button
                          type="button"
                          data-action="option"
                          data-id="${product.id}"
                          data-index="${idx}"
                          class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                            sel.optionIndex === idx
                              ? 'bg-brand-cocoa text-white border-brand-cocoa shadow-sm'
                              : 'bg-white text-brand-cocoa border-pink-200 hover:bg-pink-50'
                          }"
                        >
                          ${opt.label} • ${formatPrice(opt.precio)}
                        </button>
                      `
                    )
                    .join('')}
                </div>
              </div>
            `
            : '';

        return `
          <article class="card-hover bg-white rounded-3xl border border-pink-100 overflow-hidden shadow-sm flex flex-col">
            <div class="relative aspect-[4/3] w-full overflow-hidden bg-brand-cocoa">
              <img
                src="${product.imagen}"
                alt="${product.nombre}"
                loading="lazy"
                class="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"></div>
              <span class="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full bg-brand-pink/90 backdrop-blur-sm text-white text-xs font-bold shadow">
                ✨ ${product.badge}
              </span>
              <div class="absolute top-3 right-3 inline-flex items-baseline gap-1 bg-white/95 text-brand-cocoa px-3.5 py-1 rounded-full shadow-lg">
                <span class="text-lg font-extrabold text-brand-pink">${formatPrice(currentOption.precio)}</span>
                <span class="text-[10px] font-bold text-brand-cocoa/70">USD</span>
              </div>
              <div class="absolute bottom-3 left-4 right-4 text-white">
                <h3 class="font-display text-2xl font-extrabold leading-tight drop-shadow">${product.nombre}</h3>
                <p class="text-xs text-pink-100 font-medium mt-0.5 drop-shadow">${product.subtitulo}</p>
              </div>
            </div>

            <div class="p-5 flex-1 flex flex-col justify-between gap-4">
              <div class="space-y-3.5">
                <p class="text-sm text-brand-cocoa/80 leading-relaxed">${product.descripcion}</p>
                ${flavorsHtml}
                ${optionsHtml}
              </div>

              <div class="pt-3 border-t border-pink-100 flex items-center gap-2">
                <button
                  type="button"
                  data-action="add"
                  data-id="${product.id}"
                  class="flex-1 py-2.5 px-4 rounded-xl bg-brand-pink hover:bg-brand-hot text-white font-extrabold text-sm shadow-md shadow-pink-500/20 transition"
                >
                  + Agregar al Carrito
                </button>
                <button
                  type="button"
                  data-action="direct-wa"
                  data-id="${product.id}"
                  title="Pedir directamente por WhatsApp"
                  class="py-2.5 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-sm transition"
                >
                  💬
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    gridEl.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const product = catalogData.productos.find((p) => p.id === btn.dataset.id);
        if (!product) return;
        const sel = getSelection(product);

        if (action === 'flavor') {
          sel.flavor = btn.dataset.flavor;
          renderProducts();
        } else if (action === 'option') {
          sel.optionIndex = Number(btn.dataset.index);
          renderProducts();
        } else if (action === 'add') {
          addToCart(product, sel);
        } else if (action === 'direct-wa') {
          sendSingleProductWhatsApp(product, sel);
        }
      });
    });
  }

  function buildItemDetail(product, sel) {
    const opt = product.opciones[sel.optionIndex];
    const parts = [];
    if (sel.flavor) parts.push(`Sabor: ${sel.flavor}`);
    if (product.opciones.length > 1) parts.push(opt.label);
    return {
      key: `${product.id}__${sel.flavor || 'none'}__${opt.id}`,
      id: product.id,
      nombre: product.nombre,
      detalle: parts.join(' • ') || product.subtitulo,
      precio: opt.precio,
      emoji: product.emoji,
      imagen: product.imagen
    };
  }

  function addToCart(product, sel) {
    const item = buildItemDetail(product, sel);
    const existing = cart.find((c) => c.key === item.key);
    if (existing) {
      existing.cantidad += 1;
    } else {
      cart.push({ ...item, cantidad: 1 });
    }
    saveCart();
    updateCartUI();
    showToast(`✅ ${product.nombre} agregado al pedido`);
  }

  function sendSingleProductWhatsApp(product, sel) {
    const item = buildItemDetail(product, sel);
    const msg =
      `Hola *Jellycious Dessert* 🎄🍰\n` +
      `Quisiera pedir:\n` +
      `• *${item.nombre}* (${item.detalle}) — *${formatPrice(item.precio)}*\n\n` +
      `¿Tienen disponibilidad para las entregas del 21 y 22 de diciembre?`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const totalAmount = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    cartBadgeEl.textContent = totalItems;
    floatingCartTextEl.textContent = `Ver Pedido (${totalItems})`;
    cartTotalEl.textContent = formatPrice(totalAmount);

    if (!cart.length) {
      cartItemsEl.innerHTML = `
        <div class="text-center py-12 space-y-2">
          <div class="text-5xl">🍰</div>
          <p class="font-bold text-brand-cocoa">Tu carrito está vacío</p>
          <p class="text-xs text-brand-cocoa/60">Agrega tus postres navideños favoritos del menú.</p>
        </div>
      `;
      return;
    }

    cartItemsEl.innerHTML = cart
      .map(
        (item, index) => `
          <div class="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-brand-cream border border-pink-100">
            <div class="flex items-center gap-3 min-w-0">
              ${item.imagen ? `<img src="${item.imagen}" alt="${item.nombre}" class="w-12 h-12 rounded-xl object-cover shrink-0 border border-pink-100" />` : ''}
              <div class="min-w-0">
                <p class="font-bold text-sm text-brand-cocoa truncate">${item.nombre}</p>
                <p class="text-xs text-brand-berry/80 truncate">${item.detalle}</p>
                <p class="text-xs font-extrabold text-brand-pink mt-1">${formatPrice(item.precio)} c/u</p>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-cart-op="dec" data-idx="${index}" class="w-7 h-7 rounded-full bg-white border border-pink-200 font-bold text-brand-cocoa hover:bg-pink-50">−</button>
              <span class="w-6 text-center text-sm font-extrabold">${item.cantidad}</span>
              <button type="button" data-cart-op="inc" data-idx="${index}" class="w-7 h-7 rounded-full bg-brand-pink text-white font-bold hover:bg-brand-hot">+</button>
            </div>
          </div>
        `
      )
      .join('');

    cartItemsEl.querySelectorAll('button[data-cart-op]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        if (btn.dataset.cartOp === 'inc') {
          cart[idx].cantidad += 1;
        } else {
          cart[idx].cantidad -= 1;
          if (cart[idx].cantidad <= 0) cart.splice(idx, 1);
        }
        saveCart();
        updateCartUI();
      });
    });
  }

  function openCart() {
    cartModalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartModalEl.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openFlyer() {
    flyerModalEl.classList.remove('hidden');
    flyerModalEl.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeFlyer() {
    flyerModalEl.classList.add('hidden');
    flyerModalEl.classList.remove('flex');
    document.body.style.overflow = '';
  }

  function sendCartWhatsApp() {
    if (!cart.length) {
      showToast('⚠️ Agrega al menos un postre al carrito');
      return;
    }

    const name = document.getElementById('customer-name').value.trim();
    const deliveryDate = document.getElementById('delivery-date').value;
    const notes = document.getElementById('customer-notes').value.trim();

    if (!name) {
      showToast('⚠️ Por favor escribe tu nombre');
      document.getElementById('customer-name').focus();
      return;
    }

    const total = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const lines = cart.map(
      (item) => `• ${item.cantidad}x *${item.nombre}* (${item.detalle}) — ${formatPrice(item.precio * item.cantidad)}`
    );

    let msg = `🎄 *NUEVO PEDIDO NAVIDEÑO — Jellycious Dessert* 🍰\n\n`;
    msg += `👤 *Cliente:* ${name}\n`;
    msg += `📅 *Entrega:* ${deliveryDate}\n`;
    if (notes) msg += `📝 *Notas:* ${notes}\n`;
    msg += `\n*Detalle del pedido:*\n${lines.join('\n')}\n\n`;
    msg += `💰 *Total estimado:* ${formatPrice(total)}\n\n`;
    msg += `¡Gracias! Espero confirmación 💖`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  // Event Listeners
  document.getElementById('btn-open-cart').addEventListener('click', openCart);
  document.getElementById('btn-floating-cart').addEventListener('click', openCart);
  document.getElementById('btn-close-cart').addEventListener('click', closeCart);
  document.getElementById('cart-backdrop').addEventListener('click', closeCart);
  document.getElementById('btn-clear-cart').addEventListener('click', () => {
    cart = [];
    saveCart();
    updateCartUI();
    showToast('🗑️ Carrito vaciado');
  });
  document.getElementById('btn-send-whatsapp').addEventListener('click', sendCartWhatsApp);

  document.getElementById('btn-open-flyer').addEventListener('click', openFlyer);
  document.getElementById('btn-open-flyer-hero').addEventListener('click', openFlyer);
  document.getElementById('btn-close-flyer').addEventListener('click', closeFlyer);
  document.getElementById('flyer-backdrop').addEventListener('click', closeFlyer);

  // Init
  fetch('productos.json')
    .then((res) => res.json())
    .then((data) => {
      catalogData = data;
      renderFilters();
      renderProducts();
      updateCartUI();
    })
    .catch((err) => {
      console.error('Error cargando productos:', err);
      gridEl.innerHTML = `<p class="text-center text-brand-berry font-bold col-span-full py-10">No se pudo cargar el catálogo. Intenta recargar la página.</p>`;
    });
})();
