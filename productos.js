// ==========================================
// BASES DE URL CONCATENADAS (EVITA RECORTES)
// ==========================================
const IMG_PROTOCOL = 'https' + '://';
const IMG_SUB = 'images' + '.';
const IMG_HOST = 'unsplash' + '.com/';
const IMG_BASE = IMG_PROTOCOL + IMG_SUB + IMG_HOST;

const HERO_IMAGE_URL = IMG_BASE + 'photo-1597466599360-3b9775841aec' + '?auto=format&fit=crop&w=1920&q=80';

// ==========================================
// 1. SERVICIOS PRINCIPALES
// ==========================================
const SERVICIOS = [
  {
    id: 'solo-boletos',
    nombre: 'Solo boletos / entradas',
    tituloCorto: 'Solo Venta de Boletos',
    icono: '🎟️',
    destacado: false,
    descripcion: 'Entradas 100% oficiales y verificadas para 1 o varios días, opciones Park Hopper, Lightning Lane / Express Pass y gestión de reservación de fecha.',
    beneficios: [
      'Boletos digitales directos en tu app',
      'Apoyo con reservación de calendario',
      'Opciones con pase rápido incluido'
    ],
    textoBoton: 'Cotizar Solo Boletos'
  },
  {
    id: 'paquete-completo',
    nombre: 'Paquete completo (Hotel + Entradas + Transporte)',
    tituloCorto: 'Paquetes Completos',
    icono: '🏨',
    destacado: true,
    etiquetaDestacado: 'Más Solicitado',
    descripcion: 'La experiencia todo resuelto: hospedaje cerca de los parques, boletos de admisión y transporte redondo desde Tijuana/San Ysidro o traslados locales.',
    beneficios: [
      'Hotel seleccionado (caminando o con shuttle)',
      'Entradas a uno o varios parques',
      'Transporte cómodo y seguro'
    ],
    textoBoton: 'Cotizar Paquete Completo'
  },
  {
    id: 'asesoria-itinerarios',
    nombre: 'Asesoría de itinerarios y reservaciones',
    tituloCorto: 'Asesoría e Itinerarios',
    icono: '🗺️',
    destacado: false,
    descripcion: 'Aprovecha cada minuto en el parque. Diseñamos tu ruta hora por hora, configuramos tu app, filas virtuales y reservaciones de restaurantes temáticos.',
    beneficios: [
      'Estrategia anti-filas por edades',
      'Configuración de apps (Disney / Universal)',
      'Recomendaciones de cruce y horarios'
    ],
    textoBoton: 'Cotizar Asesoría'
  }
];

// ==========================================
// 2. CATÁLOGO DE PARQUES
// ==========================================
const PARQUES = [
  {
    id: 'disney',
    nombre: 'Disneyland Resort',
    nombreCorto: 'Disneyland',
    ubicacion: 'Anaheim, CA',
    icono: '🏰',
    categoria: 'familiar',
    subtitulo: 'Disneyland Park & Disney California Adventure',
    descripcion: "Vive la magia clásica, Star Wars: Galaxy's Edge y Avengers Campus. Ideal para familias y fans de todas las edades.",
    imagen: IMG_BASE + 'photo-1505852679233-d9fd70aff56d' + '?auto=format&fit=crop&w=900&q=80',
    tags: ['2 Parques', 'Lightning Lane', 'Familiar']
  },
  {
    id: 'universal',
    nombre: 'Universal Studios Hollywood',
    nombreCorto: 'Universal Studios',
    ubicacion: 'Hollywood, CA',
    icono: '🎬',
    categoria: 'adrenalina',
    subtitulo: 'Super Nintendo World & Harry Potter',
    descripcion: 'Entra al mundo del cine, recorre el Studio Tour real y compite en Mario Kart dentro de Super Nintendo World.',
    imagen: IMG_BASE + 'photo-1580894908361-967195033215' + '?auto=format&fit=crop&w=900&q=80',
    tags: ['Cine & Acción', 'Express Pass', 'Nintendo World']
  },
  {
    id: 'legoland',
    nombre: 'Legoland California',
    nombreCorto: 'Legoland',
    ubicacion: 'Carlsbad, CA (A 45 min de TJ)',
    icono: '🧱',
    categoria: 'familiar',
    subtitulo: 'Parque Temático, Sea Life y Parque Acuático',
    descripcion: 'El favorito para niños de 2 a 12 años. Muy cerca de la frontera, con más de 60 atracciones y shows interactivos.',
    imagen: IMG_BASE + 'photo-1587654780291-39c9404d746b' + '?auto=format&fit=crop&w=900&q=80',
    tags: ['Niños 2-12 años', 'Cerca de TJ', 'Acuario']
  },
  {
    id: 'sixflags',
    nombre: 'Six Flags Magic Mountain',
    nombreCorto: 'Six Flags',
    ubicacion: 'Valencia, CA',
    icono: '🎢',
    categoria: 'adrenalina',
    subtitulo: 'La capital mundial de las montañas rusas',
    descripcion: 'Adrenalina pura con 20 montañas rusas de récord mundial como Twisted Colossus, X2 y Tatsu.',
    imagen: IMG_BASE + 'photo-1513889961551-628c1e5e2ee9' + '?auto=format&fit=crop&w=900&q=80',
    tags: ['Adrenalina Pura', '20 Coasters', 'Jóvenes / Adultos']
  }
];

// ==========================================
// 3. PAQUETES COMBINADOS RECOMENDADOS
// ==========================================
const COMBOS = [
  {
    id: 'combo-california-3d',
    nombre: 'Combo California Total (Disney + Universal)',
    tituloCorto: 'Disney + Universal (3 Días)',
    icono: '🌟',
    destacado: true,
    etiquetaDestacado: 'Favorito Familias',
    descripcion: '2 días en Disneyland Resort (1 parque por día o Park Hopper) + 1 día completo en Universal Studios Hollywood.',
    beneficios: [
      'Ideal para puentes y vacaciones',
      'Opción con hotel en Anaheim incluido',
      'Itinerario recomendado día por día'
    ],
    textoBoton: 'Cotizar Combo 3 Días'
  },
  {
    id: 'combo-peques',
    nombre: 'Combo Peques (Legoland + Sea Life + Disney)',
    tituloCorto: 'Escapada Infantil (2 Parques)',
    icono: '🧸',
    destacado: false,
    descripcion: 'La ruta perfecta para niños de 3 a 10 años combinando Legoland en Carlsbad y la magia de Disneyland en Anaheim.',
    beneficios: [
      'Tiempos de traslado cortos desde Tijuana',
      'Guía de estaturas mínimas por atracción',
      'Opción de transporte familiar privado'
    ],
    textoBoton: 'Cotizar Escapada Infantil'
  },
  {
    id: 'combo-adrenalina',
    nombre: 'Combo Adrenalina (Universal + Six Flags)',
    tituloCorto: 'Cine y Montañas Rusas (2 Días)',
    icono: '⚡',
    destacado: false,
    descripcion: 'Diseñado para jóvenes, parejas y amantes de la emoción fuerte: un día en Hollywood y otro en Valencia.',
    beneficios: [
      'Cotización con Express Pass / Flash Pass',
      'Recomendación de hospedaje estratégico',
      'Asesoría de horarios de apertura'
    ],
    textoBoton: 'Cotizar Combo Adrenalina'
  }
];
// ==========================================
// 4. GUÍAS RÁPIDAS PARA PRIMERIZOS (MODAL)
// ==========================================
const GUIAS = [
  {
    id: 'guia-filas',
    titulo: 'Cómo evitar filas: Lightning Lane y Express Pass',
    resumen: 'Aprende cuándo conviene pagar pase rápido y cómo usar la fila virtual gratuita en tu celular.',
    icono: '⏱️',
    tiempoLectura: 'Lectura: 2 min',
    contenidoHtml: `
      <h3>⏱️ Guía Rápida: Pases Rápidos y Apps Oficiales</h3>
      <p>No necesitas pasar 2 horas bajo el sol esperando una atracción si preparas tu estrategia antes de entrar al parque:</p>
      <h4>1. Disneyland Resort (Lightning Lane Multi Pass)</h4>
      <ul>
        <li><strong>¿Qué es?</strong> Te permite reservar ventanas de horario desde la app oficial de Disneyland para entrar por la fila rápida en atracciones participantes (como Indiana Jones, Space Mountain, Guardians of the Galaxy y Toy Story Mania).</li>
        <li><strong>Tip clave:</strong> Descarga la app de Disneyland y vincula tus boletos <em>antes</em> de cruzar la frontera para no perder minutos valiosos en la entrada.</li>
        <li><strong>Single Rider (Gratis):</strong> Si viajan adultos o adolescentes que no les importa subir separados, atracciones como Radiator Springs Racers o Incredicoaster tienen fila individual mucho más rápida sin costo extra.</li>
      </ul>
      <h4>2. Universal Studios Hollywood (Universal Express)</h4>
      <ul>
        <li>Te da acceso rápido una vez por atracción y prioridad en el Studio Tour. En temporada alta (verano, Semana Santa y diciembre) ahorra hasta 3 horas de espera.</li>
      </ul>
    `
  },
  {
    id: 'guia-frontera',
    titulo: 'Cruce fronterizo y permiso I-94 sin contratiempos',
    resumen: 'Requisitos migratorios obligatorios para viajar desde Tijuana/San Diego hacia Carlsbad, Anaheim y Los Ángeles.',
    icono: '🛂',
    tiempoLectura: 'Lectura: 2 min',
    contenidoHtml: `
      <h3>🛂 Checklist Migratorio para Parques de California</h3>
      <p>Todos nuestros parques se ubican más allá de la zona fronteriza de 25 millas (Carlsbad está a ~45 millas y Anaheim a ~110 millas de San Ysidro).</p>
      <h4>1. Permiso I-94 obligatorio</h4>
      <ul>
        <li>Además de tu pasaporte y visa láser/B1-B2 vigente, <strong>todos los viajeros</strong> (incluidos bebés y niños) necesitan tramitar su permiso I-94.</li>
        <li><strong>Ahorra tiempo en garita:</strong> Puedes pre-registrar y pagar tu I-94 en línea hasta 7 días antes de cruzar desde la app oficial <em>CBP One</em>, y solo presentarte a toma de huellas/foto al cruzar.</li>
      </ul>
      <h4>2. Horarios recomendados de salida</h4>
      <ul>
        <li>Para aprovechar la apertura del parque (8:00 AM), recomendamos cruzar la frontera entre las <strong>4:30 AM y 5:30 AM</strong> considerando tiempos de espera en garita y tráfico en la autopista I-5.</li>
      </ul>
    `
  },
  {
    id: 'guia-mochila',
    titulo: '¿Qué llevar en tu mochila y qué está prohibido?',
    resumen: 'Ahorra dinero llevando tus propios snacks y agua, y evita que te detengan en los filtros de seguridad.',
    icono: '🎒',
    tiempoLectura: 'Lectura: 2 min',
    contenidoHtml: `
      <h3>🎒 Qué sí y qué no meter a los parques</h3>
      <h4>✅ Lo que SÍ puedes meter (y te ahorrará mucho dinero)</h4>
      <ul>
        <li><strong>Comida y bebidas sin alcohol:</strong> Disney, Universal y Legoland permiten ingresar sándwiches, fruta, papitas, galletas y botellas de agua reutilizables (hay estaciones gratuitas para rellenar agua fría).</li>
        <li><strong>Batería portátil (Power Bank):</strong> Indispensable, ya que usarás la app del parque para mapas, filas y fotos todo el día.</li>
        <li><strong>Ropa en capas:</strong> Aunque haga calor al mediodía, por la noche baja la temperatura en California.</li>
      </ul>
      <h4>❌ Lo que NO está permitido</h4>
      <ul>
        <li>Envases de vidrio, hieleras rígidas grandes, carriolas tipo vagón (<em>stroller wagons</em>), selfie sticks y bebidas alcohólicas.</li>
      </ul>
    `
  }
];

// ==========================================
// 5. PREGUNTAS FRECUENTES (8 CLAVES)
// ==========================================
const FAQS = [
  {
    pregunta: '¿Necesito visa y permiso I-94 para viajar a los parques?',
    respuesta: 'Sí. Todos los parques se ubican a más de 25 millas de la frontera (Carlsbad, Anaheim, Hollywood y Valencia), por lo que además de tu visa vigente necesitarás tramitar tu permiso I-94. Te orientamos para hacerlo previamente desde la app CBP One.'
  },
  {
    pregunta: '¿A partir de qué edad pagan boleto los niños?',
    respuesta: 'En Disneyland, Universal Studios y Six Flags los niños menores de 3 años entran gratis; de 3 a 9 años pagan tarifa de menor y a partir de 10 años tarifa general. En Legoland California los niños menores de 2 años entran gratis y a partir de 2 años requieren boleto.'
  },
  {
    pregunta: '¿Con cuánto tiempo de anticipación debo reservar?',
    respuesta: 'Para Disneyland es indispensable asegurar la reservación de fecha en el calendario del parque, especialmente en fines de semana, puentes y vacaciones. Recomendamos cotizar al menos con 2 a 4 semanas de anticipación.'
  },
  {
    pregunta: '¿Cómo funciona el sistema de apartado y pagos en partes?',
    respuesta: 'En paquetes completos con hotel y transporte puedes apartar tu lugar con un anticipo inicial e ir abonando quincenal o mensualmente sin intereses, liquidando el total días antes de tu fecha de salida.'
  },
  {
    pregunta: '¿De dónde salen los paquetes con transporte incluido?',
    respuesta: 'Contamos con puntos de abordaje seguros tanto en Tijuana como en San Ysidro (cruzando a pie) para mayor comodidad según tu preferencia de cruce.'
  },
  {
    pregunta: '¿Puedo ingresar comida, agua o carriolas a los parques?',
    respuesta: 'Sí, puedes llevar snacks, sándwiches, botellas de agua (no vidrio) y carriolas estándar plegables. No se permiten carriolas tipo vagón de arrastre ni hieleras grandes.'
  },
  {
    pregunta: '¿Qué pasa si necesito cambiar la fecha de mi viaje?',
    respuesta: 'En paquetes con hotel podemos gestionar cambios de fecha sujeto a disponibilidad y políticas del hotel. En boletos de parques, podemos ayudarte a reprogramar la fecha de visita en el calendario oficial antes de que expire la vigencia del boleto.'
  },
  {
    pregunta: '¿Hacen cotizaciones para grupos grandes, escuelas o empresas?',
    respuesta: '¡Sí! Organizamos salidas privadas para familias numerosas (+10 personas), graduaciones y empresas con transporte dedicado y tarifas grupales.'
  }
];
