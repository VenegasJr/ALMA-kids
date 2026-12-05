/* One plain-text format for WhatsApp. Asterisks are WhatsApp bold, never HTML. */
(() => {
  const clean = value => String(value ?? '').replace(/\r\n?/g, '\n').replace(/\uFFFD/g, '').replace(/[\uD800-\uDFFF]/gu, '');
  const bold = value => { const text = value.trim().replace(/\*/g, ''); return text ? `*${text}*` : 'Por confirmar'; };
  function format(value) {
    let text = clean(value).trim();
    if (!text || /\*(?:SOLICITUD ALMA KIDS|CONSULTA ALMA KIDS|COORDINACIÓN DE RESERVA)\*/.test(text)) return text;
    const coordination = /tengo una reserva|coordinar (?:los )?detalles/i.test(text);
    const quotation = !coordination && /cotiz|presupuest|disponibilidad|catálogo|celebraci|montaje/i.test(text);
    const lines = text.split('\n').map(s => s.trim().replace(/^[^\p{L}\p{N}*¿¡]+/u, '').replace(/\*/g, '').trim()).filter(Boolean);
    const output = ['¡Hola, ALMA Kids! \u{1F495}', '', coordination ? '*COORDINACIÓN DE RESERVA*' : quotation ? '*SOLICITUD ALMA KIDS*' : '*CONSULTA ALMA KIDS*', ''];
    for (let line of lines) {
      line = line.replace(/^¡?Hola[, ]*ALMA Kids!?[!\s\p{Extended_Pictographic}\uFE0F]*/iu, '').trim();
      if (!line) continue;
      const product = line.match(/^Quiero cotizar (.+?) \(([^:]+): (.+?); (.+?)\)\.$/);
      if (product) {
        output.push(`\u{1F388} *Servicio:* ${bold(product[1])}`, `*${product[2].charAt(0).toUpperCase()+product[2].slice(1)}:* ${bold(product[3])}`, `*Duración:* ${bold(product[4])}`, '');
        continue;
      }
      if (/^¿.*(?:disponibilidad|confirmar disponibilidad)/i.test(line)) continue;
      if (/^(?:Personalización|Mi personalización|Adicionales elegidos|Complementos)(?:.*):$/i.test(line)) {
        output.push('', `*${line.replace(/:$/, '')}*`); continue;
      }
      const pair = line.match(/^([^:]{1,90}):\s*(.*)$/);
      if (pair) {
        const label=pair[1].trim(), content=pair[2].trim();
        if (!content && !/^(?:Fecha|Comuna|Hora|Juego|Servicio|Piscina|Nombre|Lugar|Dirección|Empresa|Evento)/i.test(label)) { output.push(line, ''); continue; }
        const icon=/^Fecha/i.test(label)?'\u{1F4C5} ':/^(?:Hora|Inicio del retiro)/i.test(label)?'\u23F0 ':/^Comuna/i.test(label)?'\u{1F4CD} ':'';
        if (icon && output.at(-1) !== '' && !/^[\u{1F4C5}\u23F0\u{1F4CD}]/u.test(output.at(-1))) output.push('');
        const highlight = /^(?:Servicio|Montaje|Valor|Total|Duración|Tiempo|Fecha|Comuna|Hora|Inicio del retiro|Castillo|Pelotas|Tatami|Piso (?:de )?tatami|Tipi|Alfombra|Cojín|Caballo|Unicornio|Set de interés|Presupuesto)/i.test(label);
        output.push(`${icon}*${label}:* ${highlight || !content ? bold(content) : content}`);
      } else output.push(line);
    }
    output.push('', coordination ? '¿Me ayudan a coordinar estos detalles?' : quotation ? '¿Podrían confirmar disponibilidad y el valor final con traslado?' : 'Quedo atento a su orientación.', '¡Muchas gracias!');
    return output.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  globalThis.almaFormatoWhatsApp = format;
  if (typeof document !== 'undefined') document.addEventListener('click', event => {
    const link=event.target.closest?.('a[href]'); if (!link) return;
    let url; try { url=new URL(link.href,location.href); } catch { return; }
    if (!['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(url.hostname)) return;
    const phone=url.hostname==='wa.me'?url.pathname.slice(1):url.searchParams.get('phone');
    if (!['56969073306','56920609796'].includes(phone) || !url.searchParams.has('text')) return;
    url.searchParams.set('text',format(url.searchParams.get('text'))); link.href=url.href;
  }, true);
})();
