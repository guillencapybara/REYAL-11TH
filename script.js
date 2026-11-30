(() => {
  const intro = document.getElementById('introScreen');
  const openButton = document.getElementById('openSurprise');
  const audio = document.getElementById('ourSong');
  const musicDock = document.getElementById('musicDock');
  const musicToggle = document.getElementById('musicToggle');
  const toast = document.getElementById('toast');
  const video = document.getElementById('unoVideo');
  let toastTimer;
  let musicAvailable = true;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 4200);
  }

  // Floating petals are decorative and respect reduced-motion preferences.
  const petalField = document.getElementById('petalField');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 13; i++) {
      const petal = document.createElement('span');
      petal.className = 'floating-petal';
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${13 + Math.random() * 15}s`;
      petal.style.animationDelay = `${-Math.random() * 25}s`;
      petal.style.opacity = `${0.25 + Math.random() * 0.5}`;
      petal.style.transform = `scale(${0.55 + Math.random() * 0.8})`;
      petalField.appendChild(petal);
    }
  }

  async function startMusic() {
    if (!musicAvailable) {
      showToast('To add the background song, put a music file named libu-libong-buwan.mp3 inside the assets folder.');
      return false;
    }
    try {
      await audio.play();
      musicDock.classList.add('is-playing');
      musicToggle.setAttribute('aria-label', 'Pause background music');
      return true;
    } catch (error) {
      showToast('The song file is not in the website yet. See README.md for the quick setup.');
      return false;
    }
  }

  audio.addEventListener('error', () => { musicAvailable = false; });
  audio.addEventListener('ended', () => musicDock.classList.remove('is-playing'));
  audio.addEventListener('pause', () => musicDock.classList.remove('is-playing'));
  audio.addEventListener('play', () => musicDock.classList.add('is-playing'));

  openButton.addEventListener('click', async () => {
    intro.classList.add('is-open');
    document.body.classList.add('experience-open');
    await startMusic();
    window.setTimeout(() => document.getElementById('home').scrollIntoView({ behavior: 'smooth' }), 180);
  });

  musicToggle.addEventListener('click', async () => {
    if (audio.paused) await startMusic();
    else audio.pause();
  });

  // Reveal sections only as they enter the viewport.
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Uno's portrait video autoplays silently when it scrolls into view, then pauses off-screen.
  if (video && 'IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          video.play().catch(() => showToast('Your browser paused the video. Tap the video once to allow playback.'));
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.35 });
    videoObserver.observe(video);
  }

  // Tap-to-open memory photos.
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  document.querySelectorAll('.memory-card').forEach(card => {
    card.addEventListener('click', () => {
      lightboxImage.src = card.dataset.full;
      lightboxImage.alt = card.querySelector('img').alt;
      lightboxCaption.textContent = card.dataset.caption || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });

  // Reveal one of the eleven little notes at a time.
  const reasonButtons = [...document.querySelectorAll('.reason-chip')];
  const counter = document.getElementById('reasonCounter');
  const openedReasons = new Set();
  reasonButtons.forEach(button => {
    button.addEventListener('click', () => {
      const wasOpen = button.classList.contains('is-open');
      if (!wasOpen) {
        button.classList.add('is-open');
        button.innerHTML = `<span>${button.dataset.reason ? String(reasonButtons.indexOf(button) + 1).padStart(2, '0') : ''}</span>${button.dataset.reason}<b>♡</b>`;
        openedReasons.add(button);
      } else {
        button.classList.remove('is-open');
        const number = String(reasonButtons.indexOf(button) + 1).padStart(2, '0');
        button.innerHTML = `<span>${number}</span>tap for a reason<b>♡</b>`;
        openedReasons.delete(button);
      }
      counter.textContent = `${openedReasons.size} / 11 little reminders opened`;
    });
  });
})();
