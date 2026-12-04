(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Mobile & tablet navigation drawer
  const burger = $('.burger');
  const menu = $('#menu');
  const closeMenu = () => {
    if (!menu || !burger) return;
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  };

  if (burger && menu) {
    burger.onclick = (e) => {
      e.stopPropagation();
      const open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    };
    $$('#menu a').forEach((a) => {
      a.onclick = closeMenu;
    });
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        burger.focus();
      }
    });
  }

  // Sticky header shadow & back-to-top visibility
  const header = $('.top');
  const toTop = $('.totop');
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 16);
    if (toTop) toTop.classList.toggle('show', y > 360);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Subtle GPU-composited scroll reveals
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window && revealTargets.length) {
    document.documentElement.classList.add('anim-ready');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in'));
  }

  // Lightbox zoom for Food Profit 360 screenshots
  const triggers = $$('[data-lightbox]');
  if (triggers.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML =
      '<div class="lightbox-dialog">' +
      '<div class="lightbox-head"><span id="lb-title">Aperçu</span>' +
      '<button type="button" class="lightbox-close" aria-label="Fermer l\'aperçu">Fermer ✕</button></div>' +
      '<div class="lightbox-body"><img id="lb-img" alt=""></div>' +
      '</div>';
    document.body.appendChild(lb);

    const lbImg = $('#lb-img', lb);
    const lbTitle = $('#lb-title', lb);
    const lbClose = $('.lightbox-close', lb);
    let lastFocus = null;

    const closeLightbox = () => {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        lastFocus = document.activeElement;
        const src = btn.getAttribute('data-lightbox') || '';
        const title = btn.getAttribute('data-caption') || 'Food Profit 360';
        const img = $('img', btn);
        lbImg.src = src;
        lbImg.alt = img ? img.alt : title;
        lbTitle.textContent = title;
        lb.classList.add('open');
        lb.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLightbox();
    });
  }

  // Copy email button
  $$('[data-copy]').forEach((btn) => {
    btn.onclick = async () => {
      const status = $('#copied');
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (status) {
          status.className = 'status ok';
          status.textContent = 'Adresse copiée.';
        }
      } catch {
        if (status) {
          status.className = 'status err';
          status.textContent = 'Copie impossible : sélectionnez l\u2019adresse manuellement.';
        }
      }
    };
  });

  // Form validation, multi-step diagnostic stepper & submission
  const OK = 'Merci pour votre demande. Votre message a bien été transmis à MR TSIORY. Nous reviendrons vers vous par les coordonnées communiquées.';
  const KO = 'Votre message n\u2019a pas pu être transmis. Veuillez réessayer ou nous contacter directement par e-mail.';

  $$('.js-form').forEach((form) => {
    const status = $('.status', form);
    const steps = $$('.step', form);
    const pips = $$('.step-pip', form);
    let stepIndex = 0;

    const validateScope = (scope) => {
      let ok = true;
      $$('input,select,textarea', scope).forEach((el) => {
        if (el.name === 'bot-field') return;
        const invalid = !el.checkValidity();
        el.setAttribute('aria-invalid', String(invalid));
        if (invalid && ok) {
          ok = false;
          el.focus();
          if (status) {
            status.className = 'status err';
            const label = el.closest('label')?.firstChild?.textContent?.trim() || el.name;
            status.textContent = 'Veuillez corriger : ' + label + '.';
          }
        }
      });
      if (ok && status) status.textContent = '';
      return ok;
    };

    const showStep = () => {
      steps.forEach((s, idx) => s.classList.toggle('on', idx === stepIndex));
      pips.forEach((pip, idx) => {
        pip.classList.toggle('active', idx === stepIndex);
        pip.classList.toggle('done', idx < stepIndex);
      });
      const stepNo = $('.stepno', form);
      if (stepNo) stepNo.textContent = 'Étape ' + (stepIndex + 1) + ' sur ' + steps.length;
      const prevBtn = $('[data-prev]', form);
      const nextBtn = $('[data-next]', form);
      if (prevBtn) prevBtn.hidden = stepIndex === 0;
      if (nextBtn) nextBtn.hidden = stepIndex === steps.length - 1;

      if (stepIndex === steps.length - 1) {
        const data = new FormData(form);
        const recap = $('#recap');
        if (recap) {
          recap.textContent = '';
          const grouped = new Map();
          for (const [k, v] of data.entries()) {
            if (!v || ['form-name', 'bot-field', 'consentement'].includes(k)) continue;
            if (!grouped.has(k)) grouped.set(k, []);
            grouped.get(k).push(v);
          }
          if (grouped.size === 0) {
            const empty = document.createElement('div');
            empty.textContent = 'Aucune information renseignée pour le moment.';
            recap.appendChild(empty);
          } else {
            grouped.forEach((vals, k) => {
              const row = document.createElement('div');
              const strong = document.createElement('strong');
              strong.textContent = k + ' : ';
              row.appendChild(strong);
              row.appendChild(document.createTextNode(vals.join(', ')));
              recap.appendChild(row);
            });
          }
        }
      }
    };

    if (steps.length) {
      form.classList.add('js-on');
      showStep();
      const nextBtn = $('[data-next]', form);
      const prevBtn = $('[data-prev]', form);
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (validateScope(steps[stepIndex])) {
            stepIndex++;
            showStep();
          }
        };
      }
      if (prevBtn) {
        prevBtn.onclick = () => {
          stepIndex--;
          showStep();
        };
      }
    }

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (steps.length) form.classList.remove('js-on');
      if (!validateScope(form)) {
        if (steps.length) form.classList.add('js-on');
        return;
      }
      const submitBtn = $('button[type=submit]', form);
      if (submitBtn) submitBtn.disabled = true;
      if (status) {
        status.className = 'status';
        status.textContent = 'Envoi en cours…';
      }
      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body
        });
        if (!res.ok) throw new Error(String(res.status));
        if (status) {
          status.className = 'status ok';
          status.textContent = OK;
        }
        form.reset();
        $$('.step', form).forEach((s) => {
          s.style.display = 'none';
        });
        const nav = $('.steps-nav', form);
        const progress = $('.step-progress', form);
        if (nav) nav.style.display = 'none';
        if (progress) progress.style.display = 'none';
      } catch {
        if (status) {
          status.className = 'status err';
          status.textContent = KO;
        }
        if (submitBtn) submitBtn.disabled = false;
        if (steps.length) form.classList.add('js-on');
      }
    });
  });
})();