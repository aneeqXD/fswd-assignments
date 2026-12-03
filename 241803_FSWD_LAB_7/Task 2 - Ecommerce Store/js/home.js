onReady(async () => {
  renderNavbar('home');
  renderFooter();
  let category = 'All';
  const featured = PRODUCTS.find((p) => p.icon === 'bi-headphones') || PRODUCTS[0];
  if (featured) {
    $('#heroArtwork').innerHTML = productArt(featured);
    $('#heroProduct').innerHTML = `<div><strong>${escapeHtml(featured.name)}</strong><small>${money(featured.price)} / Everyday essentials</small></div><a href="#products" aria-label="Explore featured product"><i class="bi bi-arrow-up-right"></i></a>`;
  }

  function renderProducts() {
    const search = $('#productSearch').value.trim().toLowerCase();
    const sort = $('#productSort').value;
    const list = PRODUCTS.filter((p) => (category === 'All' || p.category === category)
      && `${p.name} ${p.category}`.toLowerCase().includes(search));
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    $('#productGrid').innerHTML = list.map((p) => `
      <article class="product-card">
        <div class="product-image">
          <span class="product-index">GH / ${String(p.id).padStart(3, '0')}</span>
          <span class="product-rating" aria-label="Rated ${p.rating} out of 5"><i class="bi bi-star-fill"></i> ${p.rating.toFixed(1)}</span>
          ${productArt(p)}
          <button class="product-add" data-add="${p.id}" aria-label="Add ${escapeHtml(p.name)} to cart"><i class="bi bi-plus-lg"></i></button>
        </div>
        <div class="product-info"><span class="product-category">${escapeHtml(p.category)}</span>
          <h3 class="product-name">${escapeHtml(p.name)}</h3>
          <div class="product-bottom"><span class="product-price">${money(p.price)}</span><span class="product-color">Everyday essential</span></div>
        </div>
      </article>`).join('') || '<div class="catalog-empty">Nothing here just yet. Try another search or category.</div>';
    $('#productCount').textContent = `${String(list.length).padStart(2, '0')} objects. A world of possibility.`;
  }

  $('#filters').innerHTML = ['All', ...new Set(PRODUCTS.map((p) => p.category))]
    .map((name, i) => `<button class="filter-button ${i === 0 ? 'active' : ''}" data-cat="${escapeHtml(name)}" aria-pressed="${i === 0}">${escapeHtml(name === 'All' ? 'All objects' : name)}</button>`).join('');
  $('#filters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-cat]');
    if (!button) return;
    category = button.dataset.cat;
    document.querySelectorAll('#filters button').forEach((item) => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    renderProducts();
  });
  $('#productSearch').addEventListener('input', renderProducts);
  $('#productSort').addEventListener('change', renderProducts);
  $('#productGrid').addEventListener('click', async (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    button.disabled = true;
    await addToCart(Number(button.dataset.add));
    button.disabled = false;
  });
  renderProducts();

  async function renderReviews() {
    const reviews = await api('/reviews');
    $('#reviewList').innerHTML = reviews.map((review) => {
      const initials = review.name.split(/\s+/).slice(0, 2).map((word) => word[0] || '').join('').toUpperCase();
      return `<article class="review-card">
        <div class="review-top"><div class="review-person"><span class="review-avatar" aria-hidden="true">${escapeHtml(initials)}</span>${escapeHtml(review.name)}</div>${starsHtml(review.rating)}</div>
        <p>“${escapeHtml(review.text)}”</p><span class="review-product">${escapeHtml(review.product)}</span>
      </article>`;
    }).join('') || '<div class="catalog-empty">Be the first to share your experience.</div>';
  }
  $('#rvProduct').innerHTML = PRODUCTS.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
  if (currentUser()) $('#rvName').value = currentUser().name;
  $('#reviewForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      await api('/reviews', 'POST', { name: $('#rvName').value.trim(), productId: Number($('#rvProduct').value), rating: Number($('#rvRating').value), text: $('#rvText').value.trim() });
      form.reset();
      form.classList.remove('was-validated');
      if (currentUser()) $('#rvName').value = currentUser().name;
      await renderReviews();
      showToast('<i class="bi bi-check2 me-2"></i>Your perspective is part of the collection. Thank you.');
    } catch (error) { showToast(escapeHtml(error.message)); }
    finally { button.disabled = false; }
  });
  await renderReviews();
});
