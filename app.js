(() => {
  const WHATSAPP_NUMBER = '17873682541';
  const STORAGE_KEY = 'jellycious_dessert_cart_v1';
  const WA_SVG = `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.91-9.89 2.65 0 5.13 1.03 7 2.9a9.82 9.82 0 0 1 2.9 7c0 5.46-4.44 9.89-9.9 9.89zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/></svg>`;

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

        const metaHtml =
          !flavorsHtml && !optionsHtml
            ? `
              <div class="pt-1 flex flex-wrap gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blush/80 border border-pink-100 text-xs font-semibold text-brand-berry">
                  ✓ ${product.subtitulo}
                </span>
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/70 text-xs font-semibold text-amber-900">
                  ★ Artesanal
                </span>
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
                ${metaHtml}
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
                  aria-label="Pedir ${product.nombre} por WhatsApp"
                  class="inline-flex items-center justify-center py-2.5 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-sm transition"
                >
                  ${WA_SVG}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('') +
      (activeCategory === 'todos'
        ? `
          <article class="card-hover rounded-3xl border border-pink-200/80 bg-gradient-to-br from-brand-cocoa via-brand-berry to-brand-pink text-white overflow-hidden shadow-sm flex flex-col justify-between p-6">
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-amber-200 text-xs font-bold">
                  ✨ Pedidos Especiales
                </span>
                <img src="assets/logo.jpg" alt="Jellycious Dessert" class="w-11 h-11 rounded-full object-cover ring-2 ring-white/80 shadow" />
              </div>
              <div class="space-y-2 pt-2">
                <h3 class="font-display text-2xl font-extrabold leading-tight">¿Buscas algo personalizado?</h3>
                <p class="text-sm text-pink-100/90 leading-relaxed">
                  También preparamos <strong>Bizcochos, Cupcakes y Detalles especiales</strong> para tus celebraciones y regalos navideños.
                </p>
              </div>
              <div class="flex flex-wrap gap-1.5 pt-1">
                <span class="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">Bizcochos</span>
                <span class="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">Cupcakes</span>
                <span class="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">Detalles especiales</span>
              </div>
            </div>

            <div class="pt-5 mt-5 border-t border-white/15">
              <a
                href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola Jellycious Dessert 🎄🍰 Quisiera cotizar un pedido personalizado (bizcocho, cupcakes o detalle especial).')}"
                target="_blank"
                rel="noopener"
                class="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white text-brand-berry hover:bg-pink-50 font-extrabold text-sm shadow-md transition"
              >
                ${WA_SVG}
                Cotizar por WhatsApp
              </a>
            </div>
          </article>
        `
        : '');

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

  // Init
  fetch('productos.json?v=2')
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
