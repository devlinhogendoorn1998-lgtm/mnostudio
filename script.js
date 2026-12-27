// ==========================================================================
// SECTION: Configuratie
// Aanvragen gaan via WhatsApp naar dit nummer (landcode 31, zonder de eerste 0)
// ==========================================================================
const WHATSAPP_NUMMER = '31614717444';

// ==========================================================================
// SECTION: Aanvraagformulier (custom aanvraag → WhatsApp)
// Het formulier bestaat alleen op de homepage; op privacy- en voorwaardenpagina's slaan we dit over.
// Veld toevoegen? Voeg het toe in index.html en neem het hieronder op in `bericht`.
// ==========================================================================
const requestForm = document.getElementById('requestForm');
const formMessage = document.getElementById('formMessage');

const akkoord = document.getElementById('akkoord');
const AKKOORD_MELDING = 'Vink dit aan om je aanvraag te kunnen versturen.';

// Verplicht vinkje (vooruitbetaling + geen retour bij maatwerk): eigen Nederlandse melding bij ontbrekend vinkje
if (akkoord) {
  akkoord.addEventListener('invalid', () => akkoord.setCustomValidity(AKKOORD_MELDING));
  akkoord.addEventListener('change', () => akkoord.setCustomValidity(''));
}

if (requestForm) requestForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // Vangnet naast het HTML-attribuut `required`: zonder vinkje wordt er nooit iets verstuurd
  if (akkoord && !akkoord.checked) {
    akkoord.setCustomValidity(AKKOORD_MELDING);
    akkoord.reportValidity();
    return;
  }

  const naam = document.getElementById('naam').value.trim();
  const contact = document.getElementById('contact').value.trim();
  const soort = document.getElementById('soort').value;
  const formaat = document.getElementById('formaat').value;
  const aantal = document.getElementById('aantal').value;
  const idee = document.getElementById('idee').value.trim();

  const bericht =
    `Nieuwe MNØ custom aanvraag\n` +
    `Naam: ${naam}\n` +
    `Contact: ${contact}\n` +
    `Soort stuk: ${soort}\n` +
    `Gewenst formaat: ${formaat}\n` +
    `Gewenst aantal: ${aantal}\n` +
    `Idee: ${idee}\n` +
    `Akkoord: vooruitbetaling, geen retour bij maatwerk ✓\n\n` +
    `Foto's of referenties stuur ik hieronder mee.`;
  const url = `https://wa.me/${WHATSAPP_NUMMER}?text=${encodeURIComponent(bericht)}`;
  window.open(url, '_blank', 'noopener');

  // Reservelink voor browsers die het nieuwe venster blokkeren
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Opent WhatsApp niet? Klik hier.';

  formMessage.textContent = `Bijna klaar ${naam}! Druk in WhatsApp op verzenden om je aanvraag te versturen en stuur gerust je foto's of schetsen mee. `;
  formMessage.append(link);
  requestForm.reset();
});

// ==========================================================================
// SECTION: Galerij-lightbox
// Alleen items in .gallery-item met een echte <img class="media-img"> worden klikbaar.
// Placeholders (zonder foto) blijven gewoon statisch.
// ==========================================================================
const lightbox = document.getElementById('lightbox');

if (lightbox && typeof lightbox.showModal === 'function') {
  const lightboxImg = lightbox.querySelector('.lightbox-img');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');
  const lightboxClose = lightbox.querySelector('.lightbox-close');

  // Foto + bijschrift in de lightbox zetten en tonen
  const openLightbox = (item) => {
    const img = item.querySelector('img.media-img');
    if (!img) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    const caption = item.querySelector('figcaption');
    lightboxCaption.textContent = caption
      ? Array.from(caption.children).map((part) => part.textContent.trim()).join(' · ')
      : '';
    lightbox.showModal();
  };

  document.querySelectorAll('.gallery-item').forEach((item) => {
    if (!item.querySelector('img.media-img')) return;

    item.classList.add('is-zoomable');
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', 'Vergroot foto');

    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  // Sluiten: kruisje, klik naast de foto (op de achtergrond van het dialoogvenster); Escape werkt standaard
  lightboxClose.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });
}

// ==========================================================================
// SECTION: Mobiel menu
// De knop klapt de navigatie open en dicht (alleen zichtbaar op kleine schermen)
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

// ==========================================================================
// SECTION: Scroll-reveal
// Elementen met .reveal faden zacht in zodra ze in beeld komen.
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

// ==========================================================================
// SECTION: Cookiebanner (AVG/GDPR)
// Keuze staat in localStorage onder 'mno_cookie_consent': 'accepted' of 'denied'.
// Zonder keuze (of na 'Cookie-instellingen') tonen we de banner; tracking laadt alleen na 'accepted'.
// ==========================================================================
(() => {
  const CONSENT_KEY = 'mno_cookie_consent';
  const banner = document.getElementById('cookieBanner');
  const settingsBtn = document.getElementById('cookieSettings');

  // Opslag lezen/schrijven: in privémodus of bij geblokkeerde opslag kan localStorage een fout geven
  const getConsent = () => {
    try {
      const value = localStorage.getItem(CONSENT_KEY);
      return value === 'accepted' || value === 'denied' ? value : null;
    } catch (err) {
      return null;
    }
  };

  const setConsent = (value) => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (err) {
      // Opslaan mislukt: de keuze geldt dan alleen voor dit bezoek
    }
  };

  // Tracking: scripts met type="text/plain" data-consent="accepted" worden pas geladen na toestemming
  const loadTracking = () => {
    document
      .querySelectorAll('script[type="text/plain"][data-consent="accepted"]')
      .forEach((placeholder) => {
        const script = document.createElement('script');
        // Alle attributen overnemen (src, async, defer, id, ...), behalve de blokkerende type en data-consent
        Array.from(placeholder.attributes).forEach((attr) => {
          if (attr.name !== 'type' && attr.name !== 'data-consent') {
            script.setAttribute(attr.name, attr.value);
          }
        });
        script.text = placeholder.text;
        placeholder.replaceWith(script);
      });
  };

  // Banner tonen en verbergen
  const showBanner = () => {
    if (!banner) return;
    banner.hidden = false;
  };

  const hideBanner = () => {
    if (banner) banner.hidden = true;
  };

  // Keuze verwerken: opslaan, banner sluiten, bij 'accepted' direct tracking laden
  const handleChoice = (value) => {
    const previous = getConsent();
    setConsent(value);
    hideBanner();

    if (value === 'accepted') {
      loadTracking();
    } else if (previous === 'accepted') {
      // Al geladen scripts kunnen niet worden teruggedraaid: pagina herladen zodat er niets meer actief is
      window.location.reload();
    }
  };

  // Knoppen Accepteren / Weigeren
  if (banner) {
    banner.querySelectorAll('[data-cookie-choice]').forEach((btn) => {
      btn.addEventListener('click', () => handleChoice(btn.getAttribute('data-cookie-choice')));
    });
  }

  // Footerlink 'Cookie-instellingen': banner opnieuw openen en focus erheen brengen
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      showBanner();
      if (banner) banner.focus();
    });
  }

  // Bij het laden: bestaande keuze toepassen of banner tonen
  const consent = getConsent();
  if (consent === 'accepted') {
    loadTracking();
  } else if (consent === null) {
    showBanner();
  }
})();
