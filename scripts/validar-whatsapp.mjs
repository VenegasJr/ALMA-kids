import assert from 'node:assert/strict';
import '../whatsapp-mensajes.js';
const format=globalThis.almaFormatoWhatsApp;
const input='¡Hola, ALMA Kids! Quiero cotizar SET "MÁXIMO" Todo Incluido (valor de referencia: $160.000; 4 horas de uso continuo).\nFecha: 19/12/2026\nComuna: Rancagua\nHora de inicio: 14:45\nPersonalización:\n\uFFFD Castillo: Castillo "PEQUE" Neutro\n\uFFFD Pelotas: Rosa & Blanco\n\uFFFD Tatami: Rosa / Blanco\n\uFFFD Tipi: Rosa Pastel\n¿Tienen disponibilidad para esa fecha?';
const out=format(input);
for(const expected of ['*19/12/2026*','*14:45*','*Rancagua*','*$160.000*','*4 horas de uso continuo*','*Castillo "PEQUE" Neutro*','*Rosa & Blanco*','*Rosa / Blanco*','*Rosa Pastel*'])assert.ok(out.includes(expected),expected);
assert.ok(!out.includes('\uFFFD'));
assert.equal(format(out),out,'Formato repetido al pulsar el enlace');
assert.ok(format('Fecha:\nHora de inicio:').includes('Por confirmar'));
const extra=format('Total estimado: Desde $205.000\nAdicionales elegidos:\n• Monitor (+Desde $45.000)\nCupón: ALMA10\nNota: Traslado por confirmar.');
for(const v of ['Desde $205.000','Monitor (+Desde $45.000)','ALMA10','Traslado por confirmar'])assert.ok(extra.includes(v));
assert.ok(!format('Me interesa un juego.').includes('14:45'));
assert.equal(decodeURIComponent(encodeURIComponent(out)),out);
console.log('PASS: ejemplo real, negritas, Unicode, campos pendientes, precio desde, cupón, adicionales y formato sin duplicados.');
console.log(out);

assert.ok(!format('Armé esta combinación y quisiera consultar disponibilidad:').includes('Por confirmar'));
assert.ok(format('Tengo una reserva y necesito coordinar los detalles.').includes('*COORDINACIÓN DE RESERVA*'));
