(() => {
  const menu = document.getElementById('mobileMenu');
  if (!menu) return;
  document.body.append(menu);
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-modal', 'true');
  menu.setAttribute('aria-label', 'Menú de navegación');
  menu.setAttribute('aria-hidden', 'true');
  const closeButton = menu.querySelector('.mobile-menu-close');
  closeButton.setAttribute('aria-label', 'Cerrar menú');
  const toggles = [...document.querySelectorAll('.mobile-menu-toggle,.mobile-menu-btn')];
  toggles.forEach(button => {
    button.setAttribute('aria-label', 'Abrir menú de navegación');
    button.setAttribute('aria-controls', 'mobileMenu');
    button.setAttribute('aria-expanded', 'false');
  });
  let previousFocus;
  let previousOverflow = '';
  window.closeMobileMenu = () => {
    if (!menu.classList.contains('active')) return;
    menu.classList.remove('active');
    menu.setAttribute('aria-hidden', 'true');
    const overlay = document.getElementById('mobileMenuOverlay');
    if (overlay) { overlay.classList.remove('active'); overlay.style.display = 'none'; }
    toggles.forEach(button => { button.classList.remove('active'); button.setAttribute('aria-expanded', 'false'); });
    document.body.style.overflow = previousOverflow;
    document.body.classList.remove('menu-open');
    previousFocus?.focus();
  };
  window.toggleMobileMenu = () => {
    if (menu.classList.contains('active')) { window.closeMobileMenu(); return; }
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    const overlay = document.getElementById('mobileMenuOverlay') || createMobileMenuOverlay();
    overlay.classList.add('active');
    overlay.style.display = 'block';
    menu.classList.add('active');
    menu.setAttribute('aria-hidden', 'false');
    toggles.forEach(button => { button.classList.add('active'); button.setAttribute('aria-expanded', 'true'); });
    document.body.style.overflow = 'hidden';
    document.body.classList.add('menu-open');
    closeButton.focus();
  };
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') window.closeMobileMenu();
    if (event.key !== 'Tab') return;
    const elements = [...menu.querySelectorAll('button,a[href]')];
    const first = elements[0], last = elements.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  matchMedia('(min-width:1081px)').addEventListener('change', event => { if (event.matches) window.closeMobileMenu(); });
})();
