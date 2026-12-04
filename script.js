const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const JEANS_SIZES    = ['26', '28', '30', '32', '34'];

const PRODUCTS = [
  { name: 'Chore Jacket', cat: 'jackets', price: '₱3,790', sizes: CLOTHING_SIZES, colors: [
      ['Dark Indigo', '#1F2A44', 'images/chore-jacket-dark-indigo.jpg'],
      ['Army Green',  '#454B35', 'images/chore-jacket-army-green.jpg'],
      ['Jet Black',   '#1A1A1A', 'images/chore-jacket-jet-black.jpg'] ] },
  { name: 'Boot Cut',          cat: 'jeans', price: '₱3,190', sizes: JEANS_SIZES, colors: [['Black', '#1A1A1A', 'images/jeans-boot-cut.jpg']] },
  { name: 'Straight Wide Leg', cat: 'jeans', price: '₱3,190', sizes: JEANS_SIZES, colors: [['Black', '#1A1A1A', 'images/jeans-straight-wide-leg.jpg']] },
  { name: 'Baggy',             cat: 'jeans', price: '₱3,190', sizes: JEANS_SIZES, colors: [['Black', '#1A1A1A', 'images/jeans-baggy.jpg']] },
  { name: 'Straight Cut',      cat: 'jeans', price: '₱3,190', sizes: JEANS_SIZES, colors: [['Black', '#1A1A1A', 'images/jeans-straight-cut.jpg']] }
];

let bagCount = 0;
let activeFilter = 'all';

const grid      = document.getElementById('product-grid');
const bagLabel  = document.getElementById('bag-count');
const bagButton = document.querySelector('.bag-btn');
const toast     = document.getElementById('toast');
let toastTimer;

function renderProducts() {
  const visible = PRODUCTS.filter(p => activeFilter === 'all' || p.cat === activeFilter);

  grid.innerHTML = visible.map(p => {
    const dots =
      `<div class="color-row"><div class="swatches" role="group" aria-label="Color">` +
      p.colors.map((c, i) =>
        `<button class="swatch" type="button"
                 aria-label="${c[0]}" aria-pressed="${i === 0}"
                 data-hex="${c[1]}" data-name="${c[0]}" data-img="${c[2]}"></button>`
      ).join('') + `</div><span class="color-name">${p.colors[0][0]}</span></div>`;

    const sizeButtons = p.sizes.map(s =>
      `<button class="size" type="button" aria-pressed="false" data-size="${s}">${s}</button>`
    ).join('');

    return `
      <li class="product" data-name="${p.name}" data-color="${p.colors[0][0]}" data-size="">
        <div class="panel photo"><img src="${p.colors[0][2]}" alt="${p.colors[0][0]} ${p.name}" loading="lazy"></div>
        <div class="product-top"><h3>${p.name}</h3><p class="price">${p.price}</p></div>
        ${dots}
        <div class="sizes" role="group" aria-label="Size">${sizeButtons}</div>
        <button class="btn add-btn" type="button">Add to bag</button>
      </li>`;
  }).join('');

  grid.querySelectorAll('.swatch').forEach(d => { d.style.background = d.dataset.hex; });
}

grid.addEventListener('click', event => {
  const card = event.target.closest('.product');
  if (!card) return;

  const dot = event.target.closest('.swatch');
  if (dot) {
    const photo = card.querySelector('.panel img');
    photo.src = dot.dataset.img;
    photo.alt = `${dot.dataset.name} ${card.dataset.name}`;
    card.querySelectorAll('.swatch').forEach(s => s.setAttribute('aria-pressed', s === dot));
    card.dataset.color = dot.dataset.name;
    card.querySelector('.color-name').textContent = dot.dataset.name;
    return;
  }

  const sizeBtn = event.target.closest('.size');
  if (sizeBtn) {
    card.querySelectorAll('.size').forEach(s => s.setAttribute('aria-pressed', s === sizeBtn));
    card.dataset.size = sizeBtn.dataset.size;
    return;
  }

  if (event.target.closest('.add-btn')) {
    if (!card.dataset.size) { showToast('Pick a size first'); return; }
    bagCount++;
    bagLabel.textContent = bagCount;
    bagButton.setAttribute('aria-label', `Bag, ${bagCount} items`);
    showToast(`${card.dataset.name}, ${card.dataset.color}, ${card.dataset.size} added to bag`);
  }
});

function setFilter(name) {
  activeFilter = name;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', t.dataset.filter === name));
  renderProducts();
}
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setFilter(t.dataset.filter)));
document.querySelectorAll('.cat').forEach(c => c.addEventListener('click', () => setFilter(c.dataset.go)));

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2400);
}

document.getElementById('signup-form').addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('email');
  const note  = document.getElementById('form-note');
  const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());

  note.textContent = looksValid
    ? 'You are on the list. (Prototype: nothing was saved.)'
    : 'Enter a full email address, like you@example.com.';
  if (looksValid) email.value = '';
});

document.getElementById('year').textContent = new Date().getFullYear();
renderProducts();

const slides   = document.getElementById('hero-slides');
const prevBtn  = document.getElementById('hero-prev');
const nextBtn  = document.getElementById('hero-next');
const hint     = document.getElementById('swipe-hint');
const dots     = document.querySelectorAll('.dot');
const slideCount = dots.length;

function currentSlide() {
  return Math.round(slides.scrollLeft / slides.clientWidth);
}

function goTo(index) {
  const i = Math.max(0, Math.min(slideCount - 1, index));
  slides.scrollTo({ left: i * slides.clientWidth });
}

function updateSlider() {
  const i = currentSlide();
  dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
  prevBtn.disabled = i === 0;
  nextBtn.disabled = i === slideCount - 1;
  if (i > 0) hint.classList.add('hidden');
}

slides.addEventListener('scroll', updateSlider, { passive: true });
prevBtn.addEventListener('click', () => goTo(currentSlide() - 1));
nextBtn.addEventListener('click', () => goTo(currentSlide() + 1));
dots.forEach((d, k) => d.addEventListener('click', () => goTo(k)));

slides.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft')  { event.preventDefault(); goTo(currentSlide() - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); goTo(currentSlide() + 1); }
});

let dragStartX = 0;
let dragStartScroll = 0;
let dragging = false;

slides.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse') return;
  dragging = true;
  dragStartX = event.clientX;
  dragStartScroll = slides.scrollLeft;
  slides.classList.add('dragging');
  slides.setPointerCapture(event.pointerId);
});

slides.addEventListener('pointermove', event => {
  if (!dragging) return;
  slides.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
});

function endDrag(event) {
  if (!dragging) return;
  dragging = false;
  slides.classList.remove('dragging');
  const moved = event.clientX - dragStartX;
  const start = Math.round(dragStartScroll / slides.clientWidth);
  if (Math.abs(moved) > 50) goTo(start + (moved < 0 ? 1 : -1));
  else goTo(start);
}

slides.addEventListener('pointerup', endDrag);
slides.addEventListener('pointercancel', endDrag);
window.addEventListener('resize', () => goTo(currentSlide()));
updateSlider();
