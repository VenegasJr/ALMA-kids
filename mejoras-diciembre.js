(() => {
  'use strict';
  const normalizar = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const input = document.getElementById('comuna-busqueda');
  const directory = document.getElementById('comunas-directorio');
  const details = document.getElementById('comunas-desplegable');
  const result = document.getElementById('comuna-resultados');
  if (input && directory && details && result) {
    const items = [...directory.children];
    input.addEventListener('input', () => {
      const query = normalizar(input.value);
      let count = 0;
      for (const item of items) {
        const matches = normalizar(item.textContent).includes(query);
        item.hidden = !matches;
        if (matches) count++;
      }
      if (query) details.open = true;
      result.textContent = !query ? '' : count ? `${count} ${count === 1 ? 'comuna encontrada' : 'comunas encontradas'}` : 'No encontramos esa comuna. Consulta otra localidad con nuestro equipo por WhatsApp.';
    });
  }
  document.querySelectorAll('.catalogo-filter-btn, .space-pill-btn').forEach(button => {
    button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  });
})();
