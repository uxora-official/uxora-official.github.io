/* ===== NAVBAR: add background on scroll ===== */
const navbar = document.getElementById('navbar');
const isGalleryPage = document.getElementById('galleryGrid') !== null;
window.addEventListener('scroll', () => {
  // On the gallery page the navbar always keeps its background
  navbar.classList.toggle('scrolled', isGalleryPage || window.scrollY > 40);
});

/* ===== MOBILE MENU TOGGLE ===== */
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
  menuToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
});
// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menuToggle.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* ===== SCROLL REVEAL ANIMATION ===== */
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ===== HOME PAGE: WORKS FILTER ===== */
const filterButtons = document.querySelectorAll('#filters .filter-btn');
const workItems = document.querySelectorAll('.work');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    workItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('hide', !match);
    });
  });
});

/* ===== GALLERY PAGE ===== */
if (isGalleryPage) {
  const items = Array.from(document.querySelectorAll('.g-item'));
  const catButtons = document.querySelectorAll('#galleryFilters .filter-btn');
  const typeButtons = document.querySelectorAll('#typeFilters .filter-btn');
  const emptyMsg = document.getElementById('emptyMsg');

  let activeCategory = 'all';
  let activeType = 'all';

  /* --- Lazy-load gallery images (loads only when near the screen) --- */
  const imgObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const item = entry.target;
        item.querySelector('.g-thumb').style.backgroundImage = `url('${item.dataset.src}')`;
        observer.unobserve(item);
      }
    });
  }, { rootMargin: '250px' });
  items.forEach(item => imgObserver.observe(item));

  /* --- Apply both filters (category + type) --- */
  function applyFilters() {
    let visibleCount = 0;
    items.forEach(item => {
      const matchCat = activeCategory === 'all' || item.dataset.category === activeCategory;
      const matchType = activeType === 'all' || item.dataset.type === activeType;
      const show = matchCat && matchType;
      item.classList.toggle('hide', !show);
      if (show) visibleCount++;
    });
    emptyMsg.hidden = visibleCount !== 0;
  }

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      catButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.filter;
      applyFilters();
    });
  });

  typeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      typeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeType = btn.dataset.type;
      applyFilters();
    });
  });

  /* --- Lightbox (full-size image viewer) --- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  let currentIndex = 0;

  // Only the items currently visible after filtering
  const visibleItems = () => items.filter(i => !i.classList.contains('hide'));

  function showImage(index) {
    const list = visibleItems();
    if (!list.length) return;
    currentIndex = (index + list.length) % list.length; // loop around
    const item = list[currentIndex];
    const title = item.querySelector('strong').textContent;
    lbImg.src = item.dataset.src;
    lbImg.alt = title;
    lbCaption.textContent = title;
  }

  function openLightbox(item) {
    const list = visibleItems();
    showImage(list.indexOf(item));
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  items.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(item); }
    });
  });

  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbPrev').addEventListener('click', () => showImage(currentIndex - 1));
  document.getElementById('lbNext').addEventListener('click', () => showImage(currentIndex + 1));
  // Click on dark background closes the viewer
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  // Keyboard controls
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
    if (e.key === 'ArrowRight') showImage(currentIndex + 1);
  });

  /* --- Videos: only one plays at a time --- */
  const videos = document.querySelectorAll('.video-card video');
  videos.forEach(video => {
    video.addEventListener('play', () => {
      videos.forEach(other => { if (other !== video) other.pause(); });
    });
  });
}

/* ===== CONTACT FORM: validation + send via email app (home page only) ===== */
const form = document.getElementById('contactForm');
if (form) {
  const statusEl = document.getElementById('formStatus');
  const YOUR_EMAIL = 'hello@yourdomain.com'; // <-- Replace with your business email

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    const service = document.getElementById('service').value;

    // Reset previous errors
    [name, email, message].forEach(f => f.classList.remove('error'));
    statusEl.className = 'form-status';

    // Validation
    let valid = true;
    if (name.value.trim().length < 2) { name.classList.add('error'); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.classList.add('error'); valid = false; }
    if (message.value.trim().length < 10) { message.classList.add('error'); valid = false; }

    if (!valid) {
      statusEl.textContent = 'Please fill in all fields correctly.';
      statusEl.classList.add('fail');
      return;
    }

    // Opens the visitor's email app with the message prepared.
    // (For a real backend form, connect Formspree or EmailJS here.)
    const subject = encodeURIComponent(`New ${service} inquiry from ${name.value.trim()}`);
    const body = encodeURIComponent(`${message.value.trim()}\n\nFrom: ${name.value.trim()} (${email.value.trim()})`);
    window.location.href = `mailto:${YOUR_EMAIL}?subject=${subject}&body=${body}`;

    statusEl.textContent = 'Thank you! Your email app is opening to send your message.';
    statusEl.classList.add('ok');
    form.reset();
  });
}

/* ===== FOOTER YEAR ===== */
document.getElementById('year').textContent = new Date().getFullYear();