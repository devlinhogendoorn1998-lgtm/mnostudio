// Knoppen bij de 4 figuren koppelen aan het formulier
const reserveButtons = document.querySelectorAll('.reserve-btn');
const keuzeSelect = document.getElementById('keuze');
const dropSection = document.getElementById('drop');

reserveButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const selectedItem = btn.getAttribute('data-item');
    keuzeSelect.value = selectedItem;
    dropSection.scrollIntoView({ behavior: 'smooth' });
  });
});

// Aanvragen gaan via WhatsApp naar dit nummer (landcode 31, zonder de eerste 0)
const WHATSAPP_NUMMER = '31614717444';

const reserveForm = document.getElementById('reserveForm');
const formMessage = document.getElementById('formMessage');

reserveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const naam = document.getElementById('naam').value.trim();
  const contact = document.getElementById('contact').value.trim();
  const keuze = keuzeSelect.value;

  const bericht = `Nieuwe MNØ aanvraag\nNaam: ${naam}\nContact: ${contact}\nKeuze: ${keuze}`;
  const url = `https://wa.me/${WHATSAPP_NUMMER}?text=${encodeURIComponent(bericht)}`;
  window.open(url, '_blank', 'noopener');

  // Reservelink voor browsers die het nieuwe venster blokkeren
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Opent WhatsApp niet? Klik hier.';

  formMessage.textContent = `Bijna klaar ${naam}! Druk in WhatsApp op verzenden om je aanvraag voor ${keuze} te versturen. `;
  formMessage.append(link);
  reserveForm.reset();
});

// Mobiel menu: de knop klapt de navigatie open en dicht (alleen zichtbaar op kleine schermen)
const navbar = document.querySelector('.navbar');
const navToggle = document.querySelector('.nav-toggle');

if (navbar && navToggle) {
  const setMenu = (open) => {
    navbar.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
  };

  navToggle.addEventListener('click', () => {
    setMenu(!navbar.classList.contains('is-open'));
  });

  // Sluiten na een klik op een link, met Escape, of door ernaast te tikken
  navbar.querySelectorAll('.nav-links a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navbar.classList.contains('is-open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (navbar.classList.contains('is-open') && !navbar.contains(e.target)) {
      setMenu(false);
    }
  });

  // Naar een breed scherm (bijv. tablet draaien): menu weer netjes sluiten
  window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });
}

// Scroll-reveal: elementen met .reveal faden zacht in zodra ze in beeld komen.
// Zonder IntersectionObserver blijft alles gewoon direct zichtbaar.
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealItems.length) {
  document.documentElement.classList.add('js-reveal');

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}