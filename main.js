let indicateurPret = false;

function positionnerIndicateur(animer) {
  const nav = document.getElementById('menu-principal');
  const liste = nav && nav.querySelector('ul');
  const actif = liste && liste.querySelector('a.active-link');
  if (!liste) return;
  if (!actif) {
    liste.style.setProperty('--ind-o', '0');
    return;
  }

  if (!animer) liste.classList.add('sans-transition');

  liste.style.setProperty('--ind-o', '1');
  liste.style.setProperty('--ind-x', actif.offsetLeft + 'px');
  liste.style.setProperty('--ind-y', actif.offsetTop + 'px');
  liste.style.setProperty('--ind-w', actif.offsetWidth + 'px');
  liste.style.setProperty('--ind-h', actif.offsetHeight + 'px');
  nav.classList.add('has-indicator');

  if (!animer) {
    void liste.offsetWidth;
    liste.classList.remove('sans-transition');
  }
  indicateurPret = true;
}

function navigate(pageId) {
  const target = document.getElementById('page-' + pageId);
  if (!target) return;

  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  target.classList.add('active');

  document.querySelectorAll('.main-nav a').forEach((lien) => lien.classList.remove('active-link'));
  const lienActif = document.getElementById('nav-' + (target.dataset.parent || pageId));
  if (lienActif) lienActif.classList.add('active-link');
  positionnerIndicateur(indicateurPret);

  if (history.pushState) {
    history.pushState(null, '', '#' + pageId);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });

  const titre = target.querySelector('h1, h2');
  if (titre) {
    titre.setAttribute('tabindex', '-1');
    titre.focus({ preventScroll: true });
  }
}

function gererChangementHash() {
  const page = window.location.hash.substring(1) || 'accueil';
  if (document.getElementById('page-' + page)) {
    navigate(page);
  } else {
    navigate('accueil');
  }
}

function envoyerFormulaireContact(evenement) {
  evenement.preventDefault();
  const statut = document.getElementById('form-statut');
  const bouton = evenement.target.querySelector('button[type="submit"]');
  if (bouton) {
    bouton.disabled = true;
    bouton.textContent = 'Envoi en cours…';
  }
  setTimeout(() => {
    if (statut) statut.textContent = '✓ Message transmis au secrétariat. Une réponse vous sera apportée sous 48h.';
    if (bouton) {
      bouton.disabled = false;
      bouton.textContent = 'Envoyer le message';
    }
    evenement.target.reset();
  }, 700);
}

function initialiserMenuMobile() {
  const bouton = document.getElementById('nav-toggle');
  const nav = document.getElementById('menu-principal');
  if (!bouton || !nav) return;

  const fermerMenu = () => {
    nav.classList.remove('is-open');
    bouton.setAttribute('aria-expanded', 'false');
  };

  bouton.addEventListener('click', () => {
    const estOuvert = nav.classList.toggle('is-open');
    bouton.setAttribute('aria-expanded', estOuvert ? 'true' : 'false');
  });

  nav.querySelectorAll('a').forEach((lien) => {
    lien.addEventListener('click', fermerMenu);
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && e.target !== bouton && !bouton.contains(e.target)) {
      fermerMenu();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermerMenu();
  });
}

/* ---------- Petits détails ---------- */

function initialiserEffetsScroll() {
  const entete = document.querySelector('.site-header');
  const barre = document.createElement('div');
  barre.className = 'progression-lecture';
  barre.setAttribute('aria-hidden', 'true');

  let enAttente = false;
  const majScroll = () => {
    enAttente = false;
    const haut = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    barre.style.transform = 'scaleX(' + (max > 0 ? Math.min(haut / max, 1) : 0) + ')';
    if (entete) entete.classList.toggle('is-scrolled', haut > 8);
  };
}

function initialiserLueurCurseur() {
  const souris = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!souris || calme) return;

  const lueur = document.createElement('div');
  lueur.className = 'curseur-lueur';
  lueur.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lueur);

  let cibleX = 0, cibleY = 0, x = 0, y = 0;
  let visible = false, anim = null;

  const dessiner = () => {
    x += (cibleX - x) * 0.16;
    y += (cibleY - y) * 0.16;
    lueur.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (Math.abs(cibleX - x) > 0.3 || Math.abs(cibleY - y) > 0.3) {
      anim = requestAnimationFrame(dessiner);
    } else {
      anim = null;
    }
  };

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    cibleX = e.clientX;
    cibleY = e.clientY;
    if (!visible) {
      visible = true;
      x = cibleX;
      y = cibleY;
      lueur.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      lueur.classList.add('is-active');
    }
    if (!anim) anim = requestAnimationFrame(dessiner);
    const surLien = e.target instanceof Element && !!e.target.closest('a, button, [data-nav], input, textarea');
    lueur.classList.toggle('is-lien', surLien);
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => {
    visible = false;
    lueur.classList.remove('is-active');
  });
}

function initialiserApparitions() {
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calme || !('IntersectionObserver' in window)) return;

  const cibles = document.querySelectorAll(
    '.actu-carte, .chiffre, .pilier, .pratique-carte, .contact-carte, .contact-formulaire, .ent-carte, .ent-aide, .encadre, .cta'
  );

  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      const el = entree.target;
      observateur.unobserve(el);
      el.classList.add('is-visible');
      // une fois l'animation finie, on retire les classes pour rendre la main aux effets de survol
      setTimeout(() => {
        el.classList.remove('reveal', 'is-visible');
        el.style.removeProperty('--delai');
      }, 1100);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  cibles.forEach((el) => {
    const rang = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.setProperty('--delai', Math.min(rang, 4) * 70 + 'ms');
    el.classList.add('reveal');
    observateur.observe(el);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.getAttribute('data-nav'));
    });
  });

  const formulaireContact = document.getElementById('formulaire-contact');
  if (formulaireContact) {
    formulaireContact.addEventListener('submit', envoyerFormulaireContact);
  }

  window.addEventListener('hashchange', gererChangementHash);

  initialiserMenuMobile();

  window.addEventListener('resize', () => positionnerIndicateur(false));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => positionnerIndicateur(false));
  }

  const pageInitiale = window.location.hash.substring(1) || 'accueil';
  navigate(document.getElementById('page-' + pageInitiale) ? pageInitiale : 'accueil');

  initialiserEffetsScroll();
  initialiserLueurCurseur();
  initialiserApparitions();
});