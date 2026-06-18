export const productCategories = [
  'refrigeradoras',
  'lavadoras',
  'televisores',
  'cocinas',
  'microondas',
  'aires_acondicionados'
];

export const faultKeywords = {
  soporte_tecnico: [
    'no enfría', 'no enfria', 'hielo', 'congela', // refrigeradoras
    'no centrifuga', 'no bota el agua', 'suena', 'salta', 'tambor', // lavadoras
    'no enciende', 'pantalla negra', 'no hay imagen', 'lineas', // televisores
    'no calienta', 'chispa', 'gas', 'fuga', // cocinas / microondas
    'no helado', 'gotea', 'ruido', 'error' // general
  ],
  devolucion: [
    'devolver', 'devolución', 'devolucion', 'reembolso', 'no me gusta', 'cambiar'
  ],
  garantia: [
    'garantia', 'garantía', 'reclamar', 'defectuoso de fabrica', 'falló al mes'
  ],
  consulta_general: [
    'horarios', 'donde están', 'direccion', 'dirección', 'telefono', 'teléfono', 'manual'
  ],
  entrega: [
    'estado', 'envio', 'envío', 'cuando llega', 'demora', 'tracking'
  ]
};

export const responses = {
  horarios: 'Nuestros horarios de atención son de Lunes a Viernes de 9:00 AM a 6:00 PM.',
  devolucion: 'Para realizar una devolución, por favor acércate a nuestra tienda más cercana con tu boleta o factura original y el producto en su empaque original dentro de los 7 días de compra.',
  default: 'Hemos recibido tu reporte. Un agente se comunicará contigo a la brevedad posible.'
};
