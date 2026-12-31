// ==========================================
// CONFIGURACIÓN DE TU AGENCIA (EDITA AQUÍ)
// ==========================================
// ==========================================
// CONFIGURACIÓN DE TU AGENCIA (EDITA AQUÍ)
// ==========================================
const CONFIG = {
  whatsappNumber: '5216646660011',
  telegramBotUsername: 'Manejo_apps_skl_bot', // Ej. 'MagicPassTravelBot' (sin @)
  webhookProtocol: 'https' + '://',
  webhookHost: 'script.google.com/macros/s/AKfycbxWP6DHFf32lG9ytEU0LxssuEez7hrxBiUjY8XormeEgXv1OBqF2cSSwbitY_x0-gmHkg/exec'
};


// ==========================================
// INICIALIZACIÓN AL CARGAR LA PÁGINA
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  applyHeroBackground();
  renderQuickParks();
  renderServices();
  renderParks('all');
  renderCombos();
  renderGuides();
  renderFaqs();
  populateFormSelects();
  setupFilterListeners();
  setupFormSubmit();
  setupFloatingWhatsApp();
  setupOmnichannelAndHash();
});

// Helper para construir URL de WhatsApp concatenada
function buildWhatsAppUrl(text) {
  const protocol = 'https' + '://';
  const domain = 'wa' + '.me/';
  return protocol + domain + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(text);
}

// Botón flotante de WhatsApp
function setupFloatingWhatsApp() {
  const floatBtn = document.getElementById('floatingWaBtn');
  if (!floatBtn) return;

  floatBtn.addEventListener('click', () => {
    const saludo = '¡Hola! Vengo de su página web y me gustaría información para cotizar un viaje a los parques de California. 🎢✨';
    window.open(buildWhatsAppUrl(saludo), '_blank');
  });
}

// Inyectar imagen de fondo del Hero desde productos.js
function applyHeroBackground() {
  const heroSection = document.querySelector('.hero');
  if (heroSection && typeof HERO_IMAGE_URL !== 'undefined') {
    heroSection.style.setProperty('--hero-bg', 'url("' + HERO_IMAGE_URL + '")');
  }
}

// 1. Pintar botones rápidos en el Hero
function renderQuickParks() {
  const container = document.getElementById('quick-parks-grid');
  if (!container) return;
  container.innerHTML = PARQUES.map(parque => `
    <button type="button" onclick="selectParkAndScroll('${parque.nombre}')" class="quick-item">
      <div class="quick-item-icon">${parque.icono}</div>
      <div class="quick-item-title">${parque.nombreCorto}</div>
      <div class="quick-item-loc">${parque.ubicacion.split('(')[0].trim()}</div>
    </button>
  `).join('');
}

// 2. Pintar tarjetas de servicios
function renderServices() {
  const container = document.getElementById('services-grid');
  if (!container) return;
  container.innerHTML = SERVICIOS.map(srv => {
    const isFeatured = srv.destacado;
    const cardClass = isFeatured ? 'service-card featured' : 'service-card';
    const btnClass = isFeatured ? 'btn btn-gold btn-block' : 'btn btn-outline-primary btn-block';

    return `
      <div class="${cardClass}">
        ${isFeatured ? `<span class="featured-badge">${srv.etiquetaDestacado}</span>` : ''}
        <div>
          <div class="service-icon">${srv.icono}</div>
          <h3>${srv.tituloCorto}</h3>
          <p class="service-desc">${srv.descripcion}</p>
          <ul class="service-list">
            ${srv.beneficios.map(b => `<li><span class="check-icon">✓</span> <span>${b}</span></li>`).join('')}
          </ul>
        </div>
        <button type="button" onclick="selectServiceAndScroll('${srv.nombre}')" class="${btnClass}">
          ${srv.textoBoton}
        </button>
      </div>
    `;
  }).join('');
}

// 3. Pintar tarjetas del catálogo de parques
function renderParks(filterCategory) {
  const container = document.getElementById('parks-grid');
  if (!container) return;
  const filtered = filterCategory === 'all'
    ? PARQUES
    : PARQUES.filter(p => p.categoria === filterCategory);

  container.innerHTML = filtered.map(parque => `
    <div class="park-card">
      <div>
        <div class="park-img-wrap">
          <img src="${parque.imagen}" alt="${parque.nombre}" loading="lazy" />
          <span class="park-location-badge">${parque.ubicacion}</span>
        </div>
        <div class="park-body">
          <div class="park-tags">
            ${parque.tags.map(tag => `<span class="park-tag">${tag}</span>`).join('')}
          </div>
          <h3>${parque.icono} ${parque.nombre}</h3>
          <p class="park-subtitle">${parque.subtitulo}</p>
          <p class="park-desc">${parque.descripcion}</p>
        </div>
      </div>
      <div class="park-footer">
        <button type="button" onclick="selectParkAndScroll('${parque.nombre}')" class="btn btn-dark btn-block">
          Cotizar ${parque.nombreCorto} →
        </button>
      </div>
    </div>
  `).join('');
}

// 4. Pintar paquetes combinados
function renderCombos() {
  const container = document.getElementById('combos-grid');
  if (!container || typeof COMBOS === 'undefined') return;
  container.innerHTML = COMBOS.map(combo => {
    const isFeatured = combo.destacado;
    const cardClass = isFeatured ? 'service-card featured' : 'service-card';
    const btnClass = isFeatured ? 'btn btn-gold btn-block' : 'btn btn-primary btn-block';

    return `
      <div class="${cardClass}">
        ${isFeatured ? `<span class="featured-badge">${combo.etiquetaDestacado}</span>` : ''}
        <div>
          <div class="service-icon">${combo.icono}</div>
          <h3>${combo.tituloCorto}</h3>
          <p class="service-desc">${combo.descripcion}</p>
          <ul class="service-list">
            ${combo.beneficios.map(b => `<li><span class="check-icon">✓</span> <span>${b}</span></li>`).join('')}
          </ul>
        </div>
        <button type="button" onclick="selectParkAndScroll('${combo.nombre}')" class="${btnClass}">
          ${combo.textoBoton}
        </button>
      </div>
    `;
  }).join('');
}

// 5. Pintar guías para primerizos
function renderGuides() {
  const container = document.getElementById('guides-grid');
  if (!container || typeof GUIAS === 'undefined') return;
  container.innerHTML = GUIAS.map(guia => `
    <div class="service-card">
      <div>
        <div class="service-icon">${guia.icono}</div>
        <span class="park-tag" style="display:inline-block; margin-bottom:10px;">${guia.tiempoLectura}</span>
        <h3>${guia.titulo}</h3>
        <p class="service-desc">${guia.resumen}</p>
      </div>
      <button type="button" onclick="openGuideModal('${guia.id}')" class="btn btn-outline-primary btn-block">
        Leer Guía Completa →
      </button>
    </div>
  `).join('');
}

// 6. Pintar las 8 preguntas frecuentes
function renderFaqs() {
  const container = document.getElementById('faq-list');
  if (!container || typeof FAQS === 'undefined') return;
  container.innerHTML = FAQS.map((item, index) => `
    <details class="faq-item" ${index === 0 ? 'open' : ''}>
      <summary>
        <span>${item.pregunta}</span>
        <span class="faq-arrow">▼</span>
      </summary>
      <p>${item.respuesta}</p>
    </details>
  `).join('');
}
// 7. Llenar opciones de los <select> en el formulario
function populateFormSelects() {
  const parqueSelect = document.getElementById('parque');
  const servicioSelect = document.getElementById('servicio');
  if (!parqueSelect || !servicioSelect) return;

  const parquesOpts = PARQUES.map(p => `<option value="${p.nombre}">${p.nombre} (${p.ubicacion.split('(')[0].trim()})</option>`).join('');
  const combosOpts = typeof COMBOS !== 'undefined'
    ? COMBOS.map(c => `<option value="${c.nombre}">${c.nombre}</option>`).join('')
    : '';

  parqueSelect.innerHTML = parquesOpts + combosOpts +
    `<option value="Combinado (Varios parques)">Combinado Personalizado (Varios parques)</option>` +
    `<option value="Viaje Grupal / Escuela / Empresa">Viaje Grupal / Escuela / Empresa</option>`;

  servicioSelect.innerHTML = SERVICIOS.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('');
}

// 8. Configurar botones de filtro
function setupFilterListeners() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderParks(btn.dataset.filter);
    });
  });
}

// 9. Helpers de navegación rápida al cotizador
function selectParkAndScroll(parkName) {
  const select = document.getElementById('parque');
  if (select) select.value = parkName;
  document.getElementById('cotizar').scrollIntoView({ behavior: 'smooth' });
}

function selectServiceAndScroll(serviceName) {
  const select = document.getElementById('servicio');
  if (select) select.value = serviceName;
  document.getElementById('cotizar').scrollIntoView({ behavior: 'smooth' });
}

function selectGroupQuote() {
  const select = document.getElementById('parque');
  const adultosInput = document.getElementById('adultos');
  const notasInput = document.getElementById('notas');
  if (select) select.value = 'Viaje Grupal / Escuela / Empresa';
  if (adultosInput && Number(adultosInput.value) < 10) adultosInput.value = 10;
  if (notasInput && !notasInput.value) {
    notasInput.value = 'Cotización para grupo privado (favor de indicar opciones de transporte y tarifas grupales).';
  }
  document.getElementById('cotizar').scrollIntoView({ behavior: 'smooth' });
}

// 10. Envío del formulario: Guardar Lead + Abrir WhatsApp
function setupFormSubmit() {
  const form = document.getElementById('quoteForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('submitBtn');
    const status = document.getElementById('formStatus');
    const privacidadCheck = document.getElementById('aceptoPrivacidad');

    const leadData = {
      origen: 'Web',
      nombre: document.getElementById('nombre').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      parque: document.getElementById('parque').value,
      servicio: document.getElementById('servicio').value,
      fecha: document.getElementById('fecha').value,
      adultos: document.getElementById('adultos').value,
      ninos: document.getElementById('ninos').value,
      notas: document.getElementById('notas').value.trim(),
      privacidad_aceptada: privacidadCheck ? privacidadCheck.checked : true,
      created_at: new Date().toISOString()
    };

    btn.disabled = true;
    btn.innerHTML = 'Guardando solicitud...';

    // Guardar en base de datos / webhook si está configurado
       if (CONFIG.webhookHost) {
      const fullWebhookUrl = CONFIG.webhookProtocol + CONFIG.webhookHost;
      try {
        await fetch(fullWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(leadData)
        });
      } catch (err) {
        console.error('Error enviando lead al webhook:', err);
      }
    }


    // Construir mensaje de WhatsApp
    const mensaje = `¡Hola! Me gustaría cotizar un viaje con los siguientes datos:\n\n` +
      `👤 *Nombre:* ${leadData.nombre}\n` +
      `🎢 *Destino / Combo:* ${leadData.parque}\n` +
      `🎒 *Servicio:* ${leadData.servicio}\n` +
      `📅 *Fecha tentativa:* ${leadData.fecha}\n` +
      `👨‍👩‍👧‍👦 *Personas:* ${leadData.adultos} adulto(s), ${leadData.ninos} niño(s)\n` +
      (leadData.notas ? `📝 *Notas:* ${leadData.notas}\n` : '');

    status.textContent = '¡Solicitud registrada! Abriendo WhatsApp...';
    status.classList.remove('hidden');

    btn.disabled = false;
    btn.innerHTML = '<span>Enviar y Continuar en WhatsApp</span><span>→</span>';

    window.open(buildWhatsAppUrl(mensaje), '_blank');
  });
}
// ==========================================
// 11. MODAL GENÉRICO (GUÍAS Y AVISOS LEGALES)
// ==========================================
const LEGAL_CONTENT = {
  privacidad: `
    <h3>Aviso de Privacidad Integral</h3>
    <p><strong>MagicPass Travel</strong>, con domicilio de atención en Tijuana, Baja California, México, es responsable del tratamiento y protección de los datos personales que nos proporciones conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).</p>
    <h4>1. Datos personales que recabamos</h4>
    <ul>
      <li><strong>Datos de identificación y contacto:</strong> Nombre completo y número de teléfono / WhatsApp.</li>
      <li><strong>Datos de viaje:</strong> Parque o combo de interés, fechas tentativas, número de adultos y menores, y preferencias de servicio.</li>
    </ul>
    <p><em>No recabamos datos personales sensibles en este formulario inicial. Al confirmar una reservación nominativa, únicamente solicitaremos nombres y edades exactas de los viajeros para emitir tus pases oficiales.</em></p>
    <h4>2. Finalidades del tratamiento</h4>
    <ul>
      <li><strong>Finalidades primarias:</strong> Elaborar y enviarte cotizaciones personalizadas, gestionar reservaciones de boletos, hoteles o transporte, y brindarte seguimiento operativo de tu viaje.</li>
      <li><strong>Finalidades secundarias:</strong> Enviarte promociones de temporada o recordatorios de calendario de parques (puedes oponerte en cualquier momento).</li>
    </ul>
    <h4>3. Transferencia de datos</h4>
    <p>Tus datos únicamente podrán ser compartidos con proveedores directos necesarios para cumplir el servicio contratado (operadores de parques temáticos, hoteles o líneas de transporte autorizado), bajo estrictas medidas de confidencialidad.</p>
  `,
  terminos: `
    <h3>Términos y Condiciones de Cotización y Servicio</h3>
    <h4>1. Vigencia de cotizaciones</h4>
    <p>Las tarifas de boletos, hoteles y paquetes están sujetas a disponibilidad y cambios sin previo aviso por parte de los parques temáticos (Disneyland Resort, Universal Studios, Legoland, Six Flags) hasta el momento de confirmar el pago o apartado.</p>
    <h4>2. Documentación migratoria</h4>
    <p>Es responsabilidad exclusiva de cada viajero contar con pasaporte y <strong>Visa estadounidense vigente</strong>, así como tramitar su <strong>permiso I-94</strong> para viajar más allá de las 25 millas fronterizas en California.</p>
    <h4>3. Cambios y cancelaciones</h4>
    <p>Una vez emitidos, los boletos de admisión a parques temáticos son <strong>no reembolsables y no transferibles</strong> conforme a las políticas oficiales de cada parque. Cambios de fecha están sujetos a disponibilidad del calendario oficial y diferencias tarifarias.</p>
  `,
  arco: `
    <h3>Ejercicio de Derechos ARCO y Revocación</h3>
    <p>Como titular de tus datos personales, tienes derecho a <strong>Acceder</strong> a los datos que poseemos de ti, <strong>Rectificarlos</strong> si son inexactos, <strong>Cancelarlos</strong> (eliminarlos de nuestra base de datos) u <strong>Oponerte</strong> a su uso.</p>
    <h4>¿Cómo solicitar la baja o modificación de tus datos?</h4>
    <p>Puedes solicitarlo de manera gratuita enviando un mensaje directo con la palabra <strong>"BAJA DE DATOS"</strong> o tu solicitud ARCO indicando tu nombre completo y teléfono registrado:</p>
    <ul>
      <li><strong>Vía WhatsApp directo:</strong> Haz clic en el botón de abajo para enviar tu solicitud inmediata.</li>
      <li><strong>Tiempo de respuesta:</strong> Atenderemos y confirmaremos la eliminación o actualización de tu registro en un plazo máximo de 5 días hábiles.</li>
    </ul>
    <button type="button" onclick="solicitarBajaArco()" class="btn btn-outline-primary btn-sm" style="margin-top:10px;">
      Solicitar eliminación de mis datos por WhatsApp
    </button>
  `
};

function openGuideModal(guideId) {
  if (typeof GUIAS === 'undefined') return;
  const guia = GUIAS.find(g => g.id === guideId);
  if (!guia) return;

  const modal = document.getElementById('infoModal');
  const header = document.getElementById('modalHeaderContent');
  const body = document.getElementById('infoModalBody');
  const footer = document.getElementById('infoModalFooter');

  header.innerHTML = `<span class="park-tag">${guia.icono} ${guia.tiempoLectura}</span>`;
  body.innerHTML = guia.contenidoHtml;
  footer.innerHTML = `
    <button type="button" onclick="closeInfoModal()" class="btn btn-outline-primary btn-sm">Cerrar</button>
    <button type="button" onclick="closeInfoModal(); document.getElementById('cotizar').scrollIntoView({behavior:'smooth'});" class="btn btn-primary btn-sm">Cotizar mi viaje →</button>
  `;

  modal.classList.remove('hidden');
}

function openLegalModal(tab = 'privacidad') {
  const modal = document.getElementById('infoModal');
  const header = document.getElementById('modalHeaderContent');
  const footer = document.getElementById('infoModalFooter');

  header.innerHTML = `
    <button type="button" id="tab-privacidad" onclick="switchLegalTab('privacidad')" class="modal-tab">Aviso de Privacidad</button>
    <button type="button" id="tab-terminos" onclick="switchLegalTab('terminos')" class="modal-tab">Términos y Condiciones</button>
    <button type="button" id="tab-arco" onclick="switchLegalTab('arco')" class="modal-tab">Derechos ARCO</button>
  `;
  footer.innerHTML = `<button type="button" onclick="acceptAndCloseLegal()" class="btn btn-primary btn-sm">Entendido y Aceptar</button>`;

  modal.classList.remove('hidden');
  switchLegalTab(tab);
}

function switchLegalTab(tab) {
  document.querySelectorAll('.modal-tab').forEach(btn => btn.classList.remove('active'));
  const activeTab = document.getElementById('tab-' + tab);
  if (activeTab) activeTab.classList.add('active');

  const body = document.getElementById('infoModalBody');
  body.innerHTML = LEGAL_CONTENT[tab] || LEGAL_CONTENT.privacidad;
}

function acceptAndCloseLegal() {
  const check = document.getElementById('aceptoPrivacidad');
  if (check) check.checked = true;
  closeInfoModal();
}

function closeInfoModal() {
  document.getElementById('infoModal').classList.add('hidden');
}

function solicitarBajaArco() {
  const msg = 'Hola, solicito ejercer mis Derechos ARCO para la *BAJA / ELIMINACIÓN* de mis datos personales de su base de datos de cotizaciones.';
  window.open(buildWhatsAppUrl(msg), '_blank');
}

// ==========================================
// WIDGET OMNICANAL + APERTURA AUTOMÁTICA DE #PRIVACIDAD (META)
// ==========================================
function toggleOmniMenu() {
  const menu = document.getElementById('omniChatMenu');
  if (menu) menu.classList.toggle('hidden');
}

function setupOmnichannelAndHash() {
  const tgLink = document.getElementById('omniTelegramLink');
  const waLink = document.getElementById('omniWhatsappLink');

  if (tgLink && CONFIG.telegramBotUsername) {
    tgLink.href = 'https' + '://' + 't' + '.me/' + CONFIG.telegramBotUsername.replace(/^@/, '');
  }
  if (waLink) {
    const msg = '¡Hola MagicPass Travel! 👋 Me gustaría información para cotizar un viaje.';
    waLink.href = 'https' + '://' + 'wa' + '.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
  }

  // Detectar #privacidad, #terminos o #arco en la URL (requisito Meta for Developers)
  const checkLegalHash = () => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#privacidad' && typeof openLegalModal === 'function') {
      openLegalModal('privacidad');
    } else if (hash === '#terminos' && typeof openLegalModal === 'function') {
      openLegalModal('terminos');
    } else if (hash === '#arco' && typeof openLegalModal === 'function') {
      openLegalModal('arco');
    }
  };

  checkLegalHash();
  window.addEventListener('hashchange', checkLegalHash);
}

