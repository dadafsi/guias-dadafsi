// PRODUCTOS QUE SE COBRAN CON STRIPE
// Cada producto nuevo se agrega aquí y su link para compartir queda:
//   https://guias-dadafsi.netlify.app/pagar/CLAVE
// Esa página pide el correo, lo anota en la pestaña "Carritos" y manda a Stripe.
// activo: false → la página dice que la oferta terminó (no manda a Stripe).
window.PRODUCTOS = {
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
