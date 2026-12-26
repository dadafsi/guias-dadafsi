// PRODUCTOS QUE SE COBRAN CON STRIPE
// Cada producto nuevo se agrega aquí y su link para compartir queda:
//   https://guias-dadafsi.netlify.app/pagar/CLAVE
// Esa página pide el correo, lo anota en la pestaña "Carritos" y manda a Stripe.
// activo: false → la página dice que la oferta terminó (no manda a Stripe).
window.PRODUCTOS = {
  '12-tacticas': {
    nombre: '12 Tácticas con David',
    corto: 'Tus 12 Tácticas',
    precio: 300, recurrente: false,
    stripe: 'https://buy.stripe.com/9B6eVe0k1h2c3WVf7e5gc09',
    incluye: ['4 semanas por WhatsApp: David te enseña los fundamentos para escribirle tú mismo', 'Le preguntas lo que quieras de tu caso y te responde él, con 6 años de experiencia', 'CALIBRE de por vida + el libro de regalo'],
    activo: true
  },
  'mentoria': {
    nombre: 'Mentoría 1 a 1 con David',
    corto: 'Tu mentoría',
    precio: 600, recurrente: false,
    stripe: 'https://buy.stripe.com/fZufZi0k19zKdxve3a5gc0a',
    incluye: ['3 meses uno a uno por videollamada con David', 'Las 12 Tácticas por WhatsApp', 'CALIBRE de por vida + el libro de regalo'],
    activo: true
  },
  'mentoria-cuotas': {
    nombre: 'Mentoría 1 a 1 con David',
    corto: 'Tu mentoría',
    precio: 200, recurrente: true, cobro: 'al mes, 3 cuotas',
    stripe: 'https://buy.stripe.com/3cIdRac2J6nygJH8IQ5gc0b',
    incluye: ['3 meses uno a uno por videollamada con David', 'Las 12 Tácticas por WhatsApp', 'CALIBRE de por vida + el libro de regalo'],
    activo: true
  },
  'ruta': {
    nombre: 'Tu Ruta Personal',
    corto: 'Tu Ruta Personal',
    precio: 97, recurrente: false,
    stripe: 'https://buy.stripe.com/eVq28s0k113ectr7EM5gc06',
    incluye: ['Llamada 1 a 1 con David: el punto exacto donde te quedas en blanco y cómo resolverlo', 'Tus próximos mensajes con ella, palabra por palabra, o tu plan para dejar de pensar en ella', 'CALIBRE, la IA prohibida, gratis y de por vida + el libro de regalo'],
    activo: true
  },
  'libro': {
    nombre: 'Libro: Cómo hablar con una chica sin quedarte en blanco',
    corto: 'Tu libro',
    precio: 13, recurrente: false,
    stripe: 'https://buy.stripe.com/fZu8wQc2J6ny7976AI5gc00',
    incluye: ['El libro completo en PDF (178 páginas)', 'Tus 3 guías de regalo', 'Descarga inmediata'],
    activo: false
  },
  'calibre-vida': {
    nombre: 'CALIBRE de por vida',
    corto: 'CALIBRE',
    precio: 30, recurrente: false,
    stripe: 'https://buy.stripe.com/aFacN65El8vG50ZbV25gc01',
    incluye: ['Tu coach de conversación con IA, 24/7', 'Un solo pago, para siempre', 'Tu código personal al instante'],
    activo: true
  },
  'calibre-mensual': {
    nombre: 'CALIBRE membresía mensual',
    corto: 'CALIBRE',
    precio: 10, recurrente: true,
    stripe: 'https://buy.stripe.com/cNi8wQeaR13e2SRbV25gc02',
    incluye: ['Tu coach de conversación con IA, 24/7', 'Se cobra cada mes, cancelas cuando quieras', 'Tu código personal al instante'],
    activo: true
  },
  'calibre-asesoria': {
    nombre: 'CALIBRE + asesoría por WhatsApp',
    corto: 'Tu asesoría',
    precio: 40, recurrente: true,
    stripe: 'https://buy.stripe.com/8x2cN6feV4fqalj2ks5gc03',
    incluye: ['CALIBRE, tu coach de conversación con IA, 24/7', 'Asesoría de David por WhatsApp', 'Se cobra cada mes'],
    activo: true
  }
};
