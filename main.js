if (history.scrollRestoration) {
  history.scrollRestoration = 'manual';
}

const html = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('portfolio-theme', theme);
  if (window.threeBgInstance) {
    window.threeBgInstance.updateTheme(theme);
  }
}

const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
setTheme(savedTheme);

function runFallbackInkSpread(x, y, endRadius, nextTheme) {
  const ripple = document.createElement('div');
  ripple.className = 'theme-ink-ripple';
  ripple.style.background = nextTheme === 'dark' ? '#1C1613' : '#FAF6F0';
  document.body.appendChild(ripple);

  const anim = ripple.animate(
    {
      clipPath: [
        `circle(12px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ]
    },
    {
      duration: 620,
      easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      fill: 'forwards'
    }
  );

  anim.onfinish = () => {
    setTheme(nextTheme);
    ripple.animate({ opacity: [1, 0] }, { duration: 180, fill: 'forwards' }).onfinish = () => {
      ripple.remove();
    };
  };
}

if (themeToggle) {
  themeToggle.addEventListener('click', (e) => {
    const current = html.getAttribute('data-theme');
    const nextTheme = current === 'dark' ? 'light' : 'dark';
    const isMobile = window.innerWidth <= 768;
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isMobile && (!document.startViewTransition || prefersReducedMotion)) {
      setTheme(nextTheme);
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = e.clientX > 0 ? e.clientX : (rect.left + rect.width / 2);
    const y = e.clientY > 0 ? e.clientY : (rect.top + rect.height / 2);
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    if (!document.startViewTransition) {
      runFallbackInkSpread(x, y, endRadius, nextTheme);
      return;
    }

    html.classList.add('theme-transitioning');
    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
    });

    transition.ready
      .then(() => {
        html.animate(
          {
            clipPath: [
              `circle(12px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ],
            opacity: [0.88, 1]
          },
          {
            duration: isMobile ? 750 : 950,
            easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
            pseudoElement: '::view-transition-new(root)',
            fill: 'both'
          }
        );
      })
      .catch(() => {
        if (isMobile) {
          runFallbackInkSpread(x, y, endRadius, nextTheme);
        }
      });

    transition.finished.finally(() => {
      html.classList.remove('theme-transitioning');
    });
  });

  themeToggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      themeToggle.click();
    }
  });
}

const footerYear = document.getElementById('footer-year');
if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}

const navItems = document.querySelectorAll('.ul-list li');
const sections = document.querySelectorAll('section');
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const ulList = document.querySelector('.ul-list');

function removeActive() {
  navItems.forEach(li => li.classList.remove('active'));
}

function setMobileMenuOpen(open) {
  if (!mobileMenuToggle || !ulList) return;
  mobileMenuToggle.classList.toggle('active', open);
  ulList.classList.toggle('active', open);
  mobileMenuToggle.setAttribute('aria-expanded', String(open));
}

navItems.forEach(li => {
  li.addEventListener('click', e => {
    const link = li.querySelector('a');
    if (!link) return;

    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);

    if (targetId === 'home' || targetId === '') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    removeActive();
    li.classList.add('active');

    if (window.innerWidth <= 768) {
      setMobileMenuOpen(false);
    }
  });
});

if (mobileMenuToggle && ulList) {
  mobileMenuToggle.addEventListener('click', () => {
    const isOpen = !ulList.classList.contains('active');
    setMobileMenuOpen(isOpen);
  });
}

document.addEventListener('click', (e) => {
  if (window.innerWidth <= 768 && ulList && mobileMenuToggle) {
    if (!ulList.contains(e.target) && !mobileMenuToggle.contains(e.target) && ulList.classList.contains('active')) {
      setMobileMenuOpen(false);
    }
  }
});

const backToTop = document.createElement('button');
backToTop.innerHTML = '<i class="fa-solid fa-chevron-up" aria-hidden="true"></i>';
backToTop.className = 'back-to-top';
backToTop.type = 'button';
backToTop.setAttribute('aria-label', 'Back to top');
document.body.appendChild(backToTop);

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

window.addEventListener('scroll', () => {
  const scrollPos = window.scrollY + window.innerHeight * 0.35;
  const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

  if (window.scrollY < 100) {
    removeActive();
    const homeLink = document.querySelector('.ul-list li a[href="#home"]');
    if (homeLink) homeLink.parentElement.classList.add('active');
  } else if (nearBottom) {
    removeActive();
    const contactLink = document.querySelector('.ul-list li a[href="#contact"]');
    if (contactLink) contactLink.parentElement.classList.add('active');
  } else {
    sections.forEach(section => {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        removeActive();
        const activeLink = document.querySelector(`.ul-list li a[href="#${section.id}"]`);
        if (activeLink) activeLink.parentElement.classList.add('active');
      }
    });
  }

  backToTop.style.display = window.scrollY > 500 ? 'flex' : 'none';
}, { passive: true });

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      if (window.innerWidth <= 768 && entry.target.classList.contains('skill-group-card')) {
        document.querySelectorAll('#skills-track .skill-group-card').forEach(card => {
          card.classList.add('revealed');
        });
      }
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('.reveal-el').forEach(el => {
  revealObserver.observe(el);
});

(function initTypingText() {
  const targetText = 'Software Developer';
  const typingText = document.querySelector('.typing-text');
  const cursor = document.querySelector('.cursor');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!typingText) return;

  if (prefersReducedMotion && window.innerWidth > 768) {
    typingText.textContent = targetText;
    if (cursor) cursor.classList.add('cursor-done');
    return;
  }

  typingText.textContent = '';
  let charIndex = 0;

  function typeOnce() {
    if (charIndex < targetText.length) {
      charIndex++;
      typingText.textContent = targetText.substring(0, charIndex);
      setTimeout(typeOnce, 55);
    } else if (cursor) {
      setTimeout(() => cursor.classList.add('cursor-done'), 1200);
    }
  }

  setTimeout(typeOnce, 250);
})();

(function initThreeBackground() {
  const container = document.getElementById('three-bg');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!container || typeof THREE === 'undefined' || (prefersReducedMotion && window.innerWidth > 768)) return;

  const SEPARATION = 120;
  const AMOUNTX = 50;
  const AMOUNTY = 50;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 10000);
  if (window.innerWidth <= 768) {
    camera.position.set(0, 310, 1020);
  } else {
    camera.position.set(0, 400, 1400);
  }

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const positions = [];
  const colors = [];

  function getParticleColorForTheme(theme) {
    return theme === 'dark' ? [0.97, 0.93, 0.88] : [0.18, 0.13, 0.10];
  }

  function getParticleColor() {
    return getParticleColorForTheme(html.getAttribute('data-theme'));
  }

  const pColor = getParticleColor();
  for (let ix = 0; ix < AMOUNTX; ix++) {
    for (let iy = 0; iy < AMOUNTY; iy++) {
      const x = ix * SEPARATION - (AMOUNTX * SEPARATION) / 2;
      const z = iy * SEPARATION - (AMOUNTY * SEPARATION) / 2;
      positions.push(x, 0, z);
      colors.push(pColor[0], pColor[1], pColor[2]);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: window.innerWidth <= 768 ? 9 : 7.5,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let count = 0;
  let animationId = null;

  function animateThree() {
    animationId = requestAnimationFrame(animateThree);

    const positionAttribute = geometry.attributes.position;
    const pos = positionAttribute.array;

    let i = 0;
    for (let ix = 0; ix < AMOUNTX; ix++) {
      for (let iy = 0; iy < AMOUNTY; iy++) {
        const index = i * 3;
        pos[index + 1] =
          Math.sin((ix + count) * 0.3) * 50 +
          Math.sin((iy + count) * 0.5) * 50;
        i++;
      }
    }

    positionAttribute.needsUpdate = true;
    renderer.render(scene, camera);
    count += 0.06;
  }

  function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    if (window.innerWidth <= 768) {
      camera.position.set(0, 310, 1020);
      material.size = 9;
    } else {
      camera.position.set(0, 400, 1400);
      material.size = 7.5;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    } else if (!document.hidden && animationId === null) {
      animateThree();
    }
  });

  window.addEventListener('resize', handleResize);
  animateThree();

  window.threeBgInstance = {
    updateTheme: function (theme) {
      const colorAttr = geometry.attributes.color;
      const c = getParticleColorForTheme(theme);
      for (let i = 0; i < colorAttr.count; i++) {
        colorAttr.setXYZ(i, c[0], c[1], c[2]);
      }
      colorAttr.needsUpdate = true;
    }
  };
})();

function initHorizontalTrack(trackId, prevId, nextId) {
  const track = document.getElementById(trackId);
  const prevBtn = document.getElementById(prevId);
  const nextBtn = document.getElementById(nextId);
  if (!track) return;

  const updateButtons = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 2;
  };

  const scrollStep = () => {
    if (window.innerWidth <= 768) {
      const firstCard = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
      return firstCard ? firstCard.getBoundingClientRect().width + gap : track.clientWidth;
    }
    return Math.min(400, track.clientWidth * 0.85);
  };
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: scrollStep(), behavior: 'smooth' });
    });
  }

  track.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  requestAnimationFrame(updateButtons);
}

initHorizontalTrack('skills-track', 'skills-prev', 'skills-next');
initHorizontalTrack('projects-track', 'proj-prev', 'proj-next');

const _contactSalt = [0x3D, 0x73, 0xA9, 0x5E];
const _contactBytes = [80, 31, 209, 16, 3, 156, 223, 198, 244, 184, 98, 151, 166, 111, 34, 106, 129, 0, 12, 64, 116];

function resolveContactAddress() {
  return _contactBytes
    .map((val, idx) => String.fromCharCode(val ^ ((_contactSalt[idx & 3] + idx * 11) & 0xFF)))
    .join('');
}

async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(tempInput);
    return ok;
  }
}

let emailToastTimer = null;
function showEmailToast(message) {
  const toast = document.getElementById('email-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(emailToastTimer);
  emailToastTimer = setTimeout(() => {
    toast.classList.remove('visible');
  }, 2600);
}

const copyEmailBtn = document.getElementById('copy-email-btn');
if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async () => {
    const address = resolveContactAddress();
    const copied = await copyTextToClipboard(address);
    const label = copyEmailBtn.querySelector('span');

    if (copied) {
      if (label) {
        copyEmailBtn.classList.add('copied');
        label.textContent = 'Copied!';
        setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
          label.textContent = 'Copy Email';
        }, 2500);
      }
      showEmailToast('Email copied to clipboard');
    }
  });
}

document.querySelectorAll('.email-action').forEach(trigger => {
  trigger.addEventListener('click', async (e) => {
    e.preventDefault();
    const address = resolveContactAddress();
    const copied = await copyTextToClipboard(address);
    showEmailToast(copied ? 'Email copied! Opening mail app...' : 'Opening mail app...');
    window.location.href = `mailto:${address}`;
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && ulList && ulList.classList.contains('active')) {
    setMobileMenuOpen(false);
  }
});
