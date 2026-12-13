/**
 * Embudo de las 3 guías → hoja dadafsi-leads, pestaña "Guias 3".
 *
 * Proyecto de Apps Script INDEPENDIENTE (no toca el del bot ni el de la clase).
 * Instalación: ver README.md del repo.
 */

const SHEET_ID = '1xzKA7P-MUpTaIxIy19ZHe6uf0Ih1XpdI5597xj5tq6Y'; // dadafsi-leads
const PESTANA = 'Guias 3';
const IMAN = '3 guías para conversar con una mujer';

const COLUMNAS = [
  'Fecha registro', 'Nombre', 'Correo', 'WhatsApp', 'País', 'Código país',
  'Origen', 'Zona horaria', 'Autorizó datos', 'Enlace enviado',
  'Asistió', 'Compró', 'Monto USD'
];
const COL = {}; COLUMNAS.forEach((c, i) => COL[c] = i + 1);

/* ---------- Ejecutar UNA vez a mano para crear la pestaña y dar permisos ---------- */
function preparar() {
  const hoja = obtenerHoja_();
  Logger.log('Pestaña lista: ' + hoja.getName() + ' — inscritos: ' + contarInscritos_(hoja));
}

/* ---------- GET: solo para comprobar que el script responde (NO ejecutar a mano) ---------- */
function doGet(e) {
  return json_({ ok: true, iman: IMAN });
}

/* ---------- POST: nuevo registro (NO ejecutar a mano) ---------- */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, estado: 'datos_invalidos' }); }

  // Calificación de la página de gracias → pestaña "Testimonios"
  if (d.tipo === 'testimonio') return guardarTestimonio_(d);
  // Página /pagar: dejó el correo antes de ir a Stripe → pestaña "Carritos"
  if (d.tipo === 'carrito') return guardarCarrito_(d);
  // Página de gracias después de pagar → marca el carrito como pagado
  if (d.tipo === 'pagado') return marcarPagado_(d);

  const nombre = limpiar_(d.nombre, 80);
  const correo = limpiar_(d.correo, 120).toLowerCase();
  const whatsapp = limpiar_(d.whatsapp, 20);
  if (nombre.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || !/^\+\d{7,16}$/.test(whatsapp) || d.acepto !== true) {
    return json_({ ok: false, estado: 'datos_invalidos' });
  }

  let filaNum = 0;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const hoja = obtenerHoja_();

    // ¿Ya estaba registrado? → no duplica, igual lo deja pasar a gracias
    const n = hoja.getLastRow() - 1;
    if (n > 0) {
      const correos = hoja.getRange(2, COL['Correo'], n, 1).getValues().flat().map(String);
      if (correos.indexOf(correo) !== -1) return json_({ ok: true, estado: 'ya_registrado' });
    }

    const fila = [];
    fila[COL['Fecha registro'] - 1] = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm');
    fila[COL['Nombre'] - 1] = nombre;
    fila[COL['Correo'] - 1] = correo;
    fila[COL['WhatsApp'] - 1] = whatsapp;
    fila[COL['País'] - 1] = limpiar_(d.pais, 40);
    fila[COL['Código país'] - 1] = limpiar_(d.paisCodigo, 2);
    fila[COL['Origen'] - 1] = limpiar_(d.origen, 40);
    fila[COL['Zona horaria'] - 1] = limpiar_(d.zonaHoraria, 60);
    fila[COL['Autorizó datos'] - 1] = 'Sí';
    fila[COL['Enlace enviado'] - 1] = '';   // se llena abajo, al mandar el correo
    fila[COL['Asistió'] - 1] = '';
    fila[COL['Compró'] - 1] = '';
    fila[COL['Monto USD'] - 1] = '';
    hoja.appendRow(fila.map(celdaSegura_));
    filaNum = hoja.getLastRow();
    // Preguntas de calificación (formulario estilo Club 1%): van en columnas por nombre,
    // al final de la hoja, sin pisar las columnas que David llena a mano.
    escribirPorEncabezado_(hoja, filaNum, {
      'A qué se dedica': limpiar_(d.ocupacion, 40),
      'Cuál (otro)': limpiar_(d.ocupacionOtro, 80),
      'Ingreso mensual': limpiar_(d.ingreso, 40),
      'Qué le pasa con ella': limpiar_(d.dolor, 80)
    });
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  // Manda el correo con las guías y anota en la hoja si salió bien
  let enviado = false;
  try { correoConfirmacion_(nombre, correo); enviado = true; }
  catch (err) { Logger.log('Correo no enviado: ' + err); }
  if (filaNum > 0) {
    try { obtenerHoja_().getRange(filaNum, COL['Enlace enviado']).setValue(enviado ? 'Sí' : 'No'); } catch (err) {}
  }

  return json_({ ok: true, estado: 'registrado' });
}

/* ---------- Testimonios ---------- */
const PESTANA_TESTIMONIOS = 'Testimonios';
const COLUMNAS_T = ['Fecha', 'Estrellas', 'Comentario', 'Publicar', 'Nombre', 'Edad', 'País', 'Correo', 'Origen', 'Usado en historias'];

function guardarTestimonio_(d) {
  const estrellas = Math.round(Number(d.estrellas));
  const comentario = limpiar_(d.comentario, 600);
  if (!(estrellas >= 1 && estrellas <= 5) || comentario.length < 3) return json_({ ok: false, estado: 'datos_invalidos' });
  const publicar = ['Con nombre', 'Anónimo', 'No publicar'].indexOf(d.publicar) !== -1 ? d.publicar : 'No publicar';
  const edad = String(d.edad || '').replace(/\D/g, '').slice(0, 2);

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const libro = SpreadsheetApp.openById(SHEET_ID);
    let hoja = libro.getSheetByName(PESTANA_TESTIMONIOS);
    if (!hoja) {
      hoja = libro.insertSheet(PESTANA_TESTIMONIOS);
      hoja.getRange(1, 1, 1, COLUMNAS_T.length).setValues([COLUMNAS_T])
        .setBackground('#1C1612').setFontColor('#D4B98C').setFontWeight('bold');
      hoja.setFrozenRows(1);
      hoja.setColumnWidths(1, COLUMNAS_T.length, 120);
      hoja.setColumnWidth(3, 380);
      hoja.getRange('C:C').setWrap(true);
      hoja.getRange(1, COLUMNAS_T.length).setBackground('#3A2E24'); // la llenas tú
    }
    hoja.appendRow([
      Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm'),
      '★'.repeat(estrellas) + ' (' + estrellas + ')',
      comentario,
      publicar,
      limpiar_(d.nombre, 40),   // siempre: es el nombre del formulario; 'Publicar' dice si se puede mostrar
      publicar === 'No publicar' ? '' : edad,
      limpiar_(d.pais, 40),
      limpiar_(d.correo, 120).toLowerCase(),
      limpiar_(d.origen, 40),
      ''
    ].map(celdaSegura_));
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true, estado: 'testimonio_guardado' });
}

/* ---------- Carritos: correo antes de pagar + recordatorio ---------- */
const PESTANA_CARRITOS = 'Carritos';
const COLUMNAS_C = ['Fecha', 'Correo', 'Producto', 'Clave', 'Precio USD', 'Origen', 'Pagó', 'Recordatorio enviado', 'Marca de tiempo'];
const COLC = {}; COLUMNAS_C.forEach((c, i) => COLC[c] = i + 1);
const URL_PAGAR = 'https://guias-dadafsi.netlify.app/pagar/';
const MINUTOS_ANTES_DE_RECORDAR = 60;

function hojaCarritos_() {
  const libro = SpreadsheetApp.openById(SHEET_ID);
  let hoja = libro.getSheetByName(PESTANA_CARRITOS);
  if (!hoja) {
    hoja = libro.insertSheet(PESTANA_CARRITOS);
    hoja.getRange(1, 1, 1, COLUMNAS_C.length).setValues([COLUMNAS_C])
      .setBackground('#1C1612').setFontColor('#D4B98C').setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.setColumnWidths(1, COLUMNAS_C.length, 140);
    hoja.setColumnWidth(COLC['Correo'], 230);
    hoja.setColumnWidth(COLC['Producto'], 260);
  }
  return hoja;
}

function guardarCarrito_(d) {
  const correo = limpiar_(d.correo, 120).toLowerCase();
  const clave = limpiar_(d.clave, 40).replace(/[^a-z0-9-]/g, '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || !clave) return json_({ ok: false, estado: 'datos_invalidos' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    hojaCarritos_().appendRow([
      Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm'),
      correo,
      limpiar_(d.producto, 120),
      clave,
      Number(d.precio) || '',
      limpiar_(d.origen, 40),
      '',
      '',
      Date.now()
    ].map(celdaSegura_));
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true, estado: 'carrito_guardado' });
}

function marcarPagado_(d) {
  const correo = limpiar_(d.correo, 120).toLowerCase();
  const clave = limpiar_(d.clave, 40);
  if (!correo) return json_({ ok: false, estado: 'datos_invalidos' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const hoja = hojaCarritos_();
    const n = hoja.getLastRow() - 1;
    if (n < 1) return json_({ ok: true, estado: 'sin_carrito' });
    const filas = hoja.getRange(2, 1, n, COLUMNAS_C.length).getValues();
    for (let i = filas.length - 1; i >= 0; i--) {
      const f = filas[i];
      if (String(f[COLC['Correo'] - 1]).toLowerCase() === correo && (!clave || f[COLC['Clave'] - 1] === clave) && !f[COLC['Pagó'] - 1]) {
        hoja.getRange(i + 2, COLC['Pagó']).setValue('Sí');
        return json_({ ok: true, estado: 'marcado' });
      }
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true, estado: 'sin_carrito' });
}

/* Revisa los carritos cada 15 minutos (con el disparador que crea instalarRecordatorio).
   A quien dejó el correo hace más de 1 hora, no pagó y no ha recibido recordatorio,
   le manda UN solo correo con el link para terminar. Nunca le escribe dos veces. */
function recordarCarritos() {
  const hoja = hojaCarritos_();
  const n = hoja.getLastRow() - 1;
  if (n < 1) return;
  const filas = hoja.getRange(2, 1, n, COLUMNAS_C.length).getValues();
  const ahora = Date.now();
  const pagaron = {};
  filas.forEach(f => { if (f[COLC['Pagó'] - 1]) pagaron[String(f[COLC['Correo'] - 1]).toLowerCase() + '|' + f[COLC['Clave'] - 1]] = true; });
  const yaRecordados = {};
  filas.forEach((f, i) => {
    const correo = String(f[COLC['Correo'] - 1]).toLowerCase();
    const clave = f[COLC['Clave'] - 1];
    const llave = correo + '|' + clave;
    const marca = Number(f[COLC['Marca de tiempo'] - 1]) || 0;
    const minutos = (ahora - marca) / 60000;
    if (f[COLC['Recordatorio enviado'] - 1]) { yaRecordados[llave] = true; return; }
    if (f[COLC['Pagó'] - 1] || pagaron[llave] || yaRecordados[llave]) return;
    if (minutos < MINUTOS_ANTES_DE_RECORDAR || minutos > 48 * 60) return;
    try {
      correoRecordatorio_(correo, String(f[COLC['Producto'] - 1]), clave);
      hoja.getRange(i + 2, COLC['Recordatorio enviado']).setValue(Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm'));
      yaRecordados[llave] = true;
    } catch (err) { Logger.log('Recordatorio no enviado a ' + correo + ': ' + err); }
  });
}

function correoRecordatorio_(correo, producto, clave) {
  const link = URL_PAGAR + encodeURIComponent(clave);
  MailApp.sendEmail({
    to: correo,
    name: 'David | DADAFSI',
    subject: 'Tu pedido quedó a medias',
    htmlBody: plantilla_(
      'Quedó a medias.',
      '<p>Vi que empezaste a pedir <b>' + producto + '</b> y no terminaste el pago.</p>' +
      '<p>Si fue la tarjeta o algo no te cargó, aquí tienes el link otra vez:</p>' +
      '<p><a href="' + link + '" style="color:#1C1612;background:#D4B98C;padding:12px 18px;text-decoration:none;display:inline-block;border-radius:999px">Terminar mi pedido</a></p>' +
      '<p style="color:#A7998A">Si tienes alguna duda, respóndeme este correo. Lo leo yo.<br>David</p>'
    )
  });
}

/* Ejecutar UNA vez a mano para encender el recordatorio (cada 15 minutos). */
function instalarRecordatorio() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'recordarCarritos') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('recordarCarritos').timeBased().everyMinutes(15).create();
  hojaCarritos_();
  Logger.log('Recordatorio encendido');
}

/* ---------- Internas ---------- */
/* Escribe cada valor en la columna cuyo encabezado (fila 1) tenga ese nombre.
   Si el encabezado no existe, lo crea al final. */
function escribirPorEncabezado_(hoja, fila, valores) {
  const ultima = Math.max(hoja.getLastColumn(), 1);
  const enc = hoja.getRange(1, 1, 1, ultima).getValues()[0].map(String);
  Object.keys(valores).forEach(function (nombre) {
    let c = enc.indexOf(nombre) + 1;
    if (!c) {
      c = enc.length + 1;
      hoja.getRange(1, c).setValue(nombre).setBackground('#1C1612').setFontColor('#D4B98C').setFontWeight('bold');
      enc.push(nombre);
    }
    if (valores[nombre]) hoja.getRange(fila, c).setValue(celdaSegura_(valores[nombre]));
  });
}

function obtenerHoja_() {
  const libro = SpreadsheetApp.openById(SHEET_ID);
  let hoja = libro.getSheetByName(PESTANA);
  if (!hoja) {
    hoja = libro.insertSheet(PESTANA);
    hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS])
      .setBackground('#1C1612').setFontColor('#D4B98C').setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.getRange('D:D').setNumberFormat('@'); // WhatsApp como texto, conserva el +
    // Columnas que llenas tú a mano después, en otro color
    hoja.getRange(1, COL['Asistió'], 1, 3).setBackground('#3A2E24');
    hoja.setColumnWidths(1, COLUMNAS.length, 140);
    hoja.setColumnWidth(COL['Correo'], 220);
  }
  return hoja;
}

function contarInscritos_(hoja) {
  return Math.max(0, hoja.getLastRow() - 1);
}

/* Los links de las guías viven en las propiedades del script:
   Configuración del proyecto → Propiedades del script → GUIA_1, GUIA_2, GUIA_3 */
function correoConfirmacion_(nombre, correo) {
  const P = PropertiesService.getScriptProperties();
  const g1 = P.getProperty('GUIA_1') || '';
  const g2 = P.getProperty('GUIA_2') || '';
  const g3 = P.getProperty('GUIA_3') || '';
  const boton = function (url, texto) {
    if (!url) return '';
    return '<p><a href="' + url + '" style="color:#ECE4D6;border:1px solid #A7998A;padding:10px 16px;' +
           'text-decoration:none;display:inline-block">' + texto + '</a></p>';
  };
  MailApp.sendEmail({
    to: correo,
    name: 'David | DADAFSI',
    subject: 'Tus 3 guías',
    htmlBody: plantilla_(
      'Aquí están, ' + nombre.split(' ')[0] + '.',
      '<p>Estas son las tres guías. Guarda este correo: aquí van a estar siempre.</p>' +
      boton(g1, 'Manual del PIMP') +
      boton(g2, 'Cómo hablar con una mujer') +
      boton(g3, 'Cómo leer la conversación con una mujer') +
      '<p style="color:#A7998A">Si quieres que revisemos tu caso en concreto, respóndeme este correo contándome qué está pasando. Lo leo yo.</p>'
    )
  });
}

function plantilla_(titulo, cuerpo) {
  return '<div style="background:#1C1612;padding:32px 24px;font-family:Helvetica,Arial,sans-serif;color:#ECE4D6;line-height:1.6">' +
    '<div style="max-width:520px;margin:0 auto;border:1px solid #5a4a38;padding:28px">' +
    '<div style="color:#A7998A;font-size:13px">@dadafsi</div>' +
    '<h1 style="font-family:Didot,\'Bodoni 72\',Georgia,serif;font-style:italic;font-weight:400;font-size:30px;margin:24px 0">' + titulo + '</h1>' +
    cuerpo + '</div></div>';
}

function limpiar_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001F]/g, '').trim().slice(0, max);
}

// Evita que un texto que empiece por = + - @ se ejecute como fórmula
function celdaSegura_(v) {
  return (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
