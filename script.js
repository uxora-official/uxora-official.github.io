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

/* ===== CLEAN URLS: scroll to section without leaving #hash in the address bar ===== */
const cleanPath = p => p.replace(/index\.html$/, '');

document.querySelectorAll('#navbar a').forEach(link => {
  link.addEventListener('click', e => {
    const url = new URL(link.href, window.location.href);

    // Only handle links that point to a section on THIS page
    const samePage = url.origin === window.location.origin &&
                     cleanPath(url.pathname) === cleanPath(window.location.pathname);
    if (!samePage || !url.hash) return;

    e.preventDefault();

    if (url.hash === '#home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const target = document.querySelector(url.hash);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth' });
    }

    // Remove the #hash and "index.html" from the address bar
    history.replaceState(null, '', cleanPath(window.location.pathname));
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

/* ===== PROJECT CARDS + POPUP (home works and gallery) ===== */
const projectItems = Array.from(document.querySelectorAll('.js-project'));
const modal = document.getElementById('projectModal');

if (projectItems.length && modal) {
  // Names shown in the popup for each category
  const CATEGORY_LABELS = {
    graphic: 'Graphic Design',
    ui: 'UI Design',
    web: 'Website (Frontend)'
  };

  const modalBox = modal.querySelector('.modal-box');
  const modalImg = document.getElementById('modalImg');
  const modalCat = document.getElementById('modalCat');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const imgPrev = document.getElementById('imgPrev');
  const imgNext = document.getElementById('imgNext');
  const imgCount = document.getElementById('imgCount');

  let currentIndex = 0;   // which project is open
  let currentImage = 0;   // which image of that project is shown
  let lastFocused = null;

  // Title comes from the <strong> text inside each card
  const getTitle = item => item.querySelector('strong').textContent.trim();
  // ALL the <img> tags of a card = all the images of that project
  const getImgs = item => Array.from(item.querySelectorAll('.p-thumb img'));

  /* --- Card setup: keyboard access, "2 images" tag, hide broken images --- */
  projectItems.forEach(item => {
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `View details: ${getTitle(item)}`);

    const imgs = getImgs(item);

    // Show a small tag on cards with more than one image
    if (imgs.length > 1) {
      const tag = document.createElement('span');
      tag.className = 'p-count';
      tag.textContent = `${imgs.length} images`;
      item.appendChild(tag);
    }

    // If an image file is missing, hide the broken icon (the neon gradient shows instead)
    imgs.forEach(img => {
      img.addEventListener('error', () => { img.style.display = 'none'; });
      if (img.complete && img.naturalWidth === 0) img.style.display = 'none';
    });
  });

  // Only the cards currently visible (the gallery filters hide some)
  const visibleItems = () => projectItems.filter(i => !i.classList.contains('hide'));

  /* --- Popup size: choose the layout that fits the image shape ---
     Wide image  -> stacked (image on top, details below)
     Tall/square -> side by side (image left, details right)       */
  function applyImageLayout() {
    const ratio = modalImg.naturalWidth / modalImg.naturalHeight;
    modalBox.classList.remove('img-missing');
    // ALWAYS side by side (image left, details right) on every page.
    modalBox.classList.remove('is-stacked');
  }

  /* --- Show one image of the open project (and resize the popup to it) --- */
  function showImage(index) {
    const item = visibleItems()[currentIndex];
    if (!item) return;
    const imgs = getImgs(item);
    if (!imgs.length) return;

    currentImage = (index + imgs.length) % imgs.length; // loop around
    const img = imgs[currentImage];

    modalImg.alt = img.alt || getTitle(item);

    // Resize the popup as soon as the image has loaded
    modalImg.onload = applyImageLayout;
    // If the file is missing, show the neon gradient panel instead
    modalImg.onerror = () => { modalBox.classList.add('img-missing', 'is-stacked'); };

    modalBox.classList.remove('img-missing');
    modalImg.src = img.src;

    // Image already cached by the browser: size the popup right away
    if (modalImg.complete && modalImg.naturalWidth) applyImageLayout();

    // Arrows + counter only when the project has 2+ images
    const multiple = imgs.length > 1;
    imgPrev.hidden = !multiple;
    imgNext.hidden = !multiple;
    imgCount.hidden = !multiple;
    imgCount.textContent = `${currentImage + 1} / ${imgs.length}`;
  }

  /* --- Fill the popup with a project's data (starts at its first image) --- */
  function showProject(index) {
    const list = visibleItems();
    if (!list.length) return;
    currentIndex = (index + list.length) % list.length; // loop around
    const item = list[currentIndex];

    modalCat.textContent = CATEGORY_LABELS[item.dataset.category] || item.dataset.category;
    modalTitle.textContent = getTitle(item);
    modalDesc.textContent = item.dataset.desc || '';

    showImage(0);
  }

  function openModal(item) {
    lastFocused = document.activeElement;
    showProject(visibleItems().indexOf(item));
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalClose').focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  /* --- Open on click / Enter / Space --- */
  projectItems.forEach(item => {
    item.addEventListener('click', () => openModal(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(item); }
    });
  });

  /* --- Popup controls --- */
  document.getElementById('modalClose').addEventListener('click', closeModal);
  // Previous / next PROJECT
  document.getElementById('modalPrev').addEventListener('click', () => showProject(currentIndex - 1));
  document.getElementById('modalNext').addEventListener('click', () => showProject(currentIndex + 1));
  // Previous / next IMAGE of the same project
  imgPrev.addEventListener('click', () => showImage(currentImage - 1));
  imgNext.addEventListener('click', () => showImage(currentImage + 1));
  // Click on the dark background closes the popup
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  // Keyboard: Esc closes. Left/Right switch images when the project has 2+,
  // otherwise they switch projects.
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    const item = visibleItems()[currentIndex];
    const hasMultiple = item && getImgs(item).length > 1;
    if (hasMultiple) showImage(currentImage + dir);
    else showProject(currentIndex + dir);
  });
}

/* ===== GALLERY PAGE: filters + videos ===== */
if (isGalleryPage) {
  const items = Array.from(document.querySelectorAll('.p-item'));
  const catButtons = document.querySelectorAll('#galleryFilters .filter-btn');
  const typeButtons = document.querySelectorAll('#typeFilters .filter-btn');
  const emptyMsg = document.getElementById('emptyMsg');

  let activeCategory = 'all';
  let activeType = 'all';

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

  /* --- Videos: only one plays at a time --- */
  const videos = document.querySelectorAll('.video-card video');

  /* --- Video box: wraps each video, matches its real shape (vertical or
         wide), and shows the thumbnail (poster image) over the whole box.
         Click the thumbnail to start the video. If the image file is
         missing, the video shows its own first frame instead. --- */
  videos.forEach(video => {
    const wrap = document.createElement('div');
    wrap.className = 'video-wrap';
    video.parentNode.insertBefore(wrap, video);
    wrap.appendChild(video);

    // Make the box the same shape as the video (width / height)
    const fitBox = () => {
      if (video.videoWidth && video.videoHeight) {
        wrap.style.setProperty('--vr', (video.videoWidth / video.videoHeight).toFixed(4));
      }
    };
    if (video.readyState >= 1) fitBox();
    else video.addEventListener('loadedmetadata', fitBox);

    const poster = video.getAttribute('poster');
    if (!poster) return;

    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'video-thumb';
    thumb.setAttribute('aria-label', 'Play video');
    thumb.innerHTML = '<img alt=""><span class="video-play"></span>';
    const thumbImg = thumb.querySelector('img');
    wrap.appendChild(thumb);

    const hideThumb = () => { thumb.hidden = true; };
    thumb.addEventListener('click', () => { hideThumb(); video.play(); });
    video.addEventListener('play', hideThumb);

    // Missing thumbnail file -> remove the overlay and show a frame of the video
    thumbImg.addEventListener('error', () => {
      thumb.remove();
      video.removeAttribute('poster');
      const seek = () => { video.currentTime = 0.5; };
      if (video.readyState >= 1) seek();
      else video.addEventListener('loadedmetadata', seek, { once: true });
    });
    thumbImg.src = poster;
  });

  videos.forEach(video => {
    video.addEventListener('play', () => {
      videos.forEach(other => { if (other !== video) other.pause(); });
    });
  });
}

/* ===== CONTACT FORM: validation + send to Google Sheets & email (home page only) ===== */
const form = document.getElementById('contactForm');
if (form) {
  const statusEl = document.getElementById('formStatus');
  const submitBtn = form.querySelector('button[type="submit"]');

  // <-- Paste your Google Apps Script Web App URL here (ends with /exec)
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzcaNOCVK2mUd1TVSjC2gi9eAbL9lK8d21mhKFKkjqx802r82EoAK7lT_B7u9cKiDv2/exec';

  form.addEventListener('submit', async (e) => {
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

    // Disable the button while sending
    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    statusEl.textContent = 'Sending your message...';

    try {
      // "text/plain" avoids a CORS preflight request, which Apps Script doesn't support
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          name: name.value.trim(),
          email: email.value.trim(),
          service: service,
          message: message.value.trim()
        })
      });

      const result = await response.json();
      if (!result.success) throw new Error(result.error || 'Submission failed.');

      statusEl.className = 'form-status ok';
      statusEl.textContent = 'Thank you! Your message has been sent. We will get back to you soon.';
      form.reset();
    } catch (err) {
      statusEl.className = 'form-status fail';
      statusEl.textContent = 'Sorry, something went wrong. Please try again or email us at inquiries.uxora@gmail.com.';
      console.error('Contact form error:', err);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

/* ===== CLEAN URL ON PAGE LOAD (e.g. arriving from gallery via index.html#contact) ===== */
window.addEventListener('load', () => {
  if (window.location.hash) {
    setTimeout(() => history.replaceState(null, '', cleanPath(window.location.pathname)), 100);
  }
});