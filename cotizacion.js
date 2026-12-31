// ==========================================
// CONFIGURACIÓN DE COTIZACIÓN INTERACTIVA
// ==========================================
const QUOTE_CONFIG = {
  whatsappNumber: '5216646660011',
  scriptProtocol: 'https' + '://',
  scriptHost: 'script.google.com/macros/s/AKfycbxWP6DHFf32lG9ytEU0LxssuEez7hrxBiUjY8XormeEgXv1OBqF2cSSwbitY_x0-gmHkg/exec'
};

let currentQuote = null;

function getScriptUrl() {
  return QUOTE_CONFIG.scriptProtocol + QUOTE_CONFIG.scriptHost;
}

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const folio = params.get('id');

  if (!folio) {
    showError();
    return;
  }

  try {
    const url = getScriptUrl() + '?action=getQuote&id=' + encodeURIComponent(folio);
    const res = await fetch(url);
    const data = await res.json();

    if (!data.ok || !data.quote) {
      showError();
      return;
    }

    currentQuote = data.quote;
    renderQuote(currentQuote);
  } catch (err) {
    showError();
  }
});

function showError() {
  document.getElementById('loadingBox').classList.add('hidden');
  document.getElementById('errorBox').classList.remove('hidden');
}

function renderQuote(q) {
  document.getElementById('loadingBox').classList.add('hidden');
  document.getElementById('quoteContainer').classList.remove('hidden');

  document.getElementById('qFolio').textContent = 'FOLIO: ' + q.id;
  document.getElementById('qDestino').textContent = q.parque;
  document.getElementById('qSaludo').textContent = `Propuesta preparada especialmente para ${q.nombre}`;
  document.getElementById('qFecha').textContent = q.fecha || 'Por confirmar';
  document.getElementById('qServicio').textContent = q.servicio || 'Paquete';
  document.getElementById('qViajeros').textContent = `${q.adultos} adulto(s), ${q.ninos} niño(s)`;

  if (q.precio_total) {
    document.getElementById('pricedQuoteBox').classList.remove('hidden');
    document.getElementById('qPrecioTotal').textContent = q.precio_total;
    document.getElementById('qAnticipo').textContent = q.anticipo || 'Consultar';

    const items = String(q.incluye || '')
      .split('\n')
      .map(line => line.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);

    document.getElementById('qIncluyeList').innerHTML = items.length
      ? items.map(item => `<li>${escapeHtml(item)}</li>`).join('')
      : '<li>Asesoría personalizada y gestión de reservación oficial</li>';

    if (q.vigencia) {
      const vigBox = document.getElementById('qVigenciaBox');
      vigBox.textContent = '⏰ ' + q.vigencia;
      vigBox.classList.remove('hidden');
    }
  } else {
    document.getElementById('pendingQuoteBox').classList.remove('hidden');
  }

  const isApartado = q.estatus === 'Apartado' || q.estatus === 'Cerrado';
  if (isApartado) {
    unlockPassengersForm(q);
  } else if (q.precio_total) {
    document.getElementById('acceptActionBox').classList.remove('hidden');
  }
}

async function acceptProposal() {
  if (!currentQuote) return;
  const btn = document.getElementById('acceptQuoteBtn');
  btn.disabled = true;
  btn.textContent = 'Registrando tu apartado...';

  try {
    await fetch(getScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'acceptQuote',
        id: currentQuote.id
      })
    });

    currentQuote.estatus = 'Apartado';
    document.getElementById('acceptActionBox').classList.add('hidden');
    unlockPassengersForm(currentQuote);

    const msg = `¡Hola! Soy *${currentQuote.nombre}* 👋\n\n` +
      `Acabo de aceptar mi propuesta *${currentQuote.id}* para *${currentQuote.parque}* (${currentQuote.precio_total}).\n` +
      `¿Me compartes los datos para realizar mi anticipo de *${currentQuote.anticipo}*?`;

    const waUrl = 'https' + '://' + 'wa' + '.me/' + QUOTE_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
    window.open(waUrl, '_blank');
  } catch (err) {
    alert('No se pudo procesar en este momento. Intenta de nuevo.');
    btn.disabled = false;
    btn.textContent = '✅ Aceptar Propuesta y Apartar por WhatsApp';
  }
}

function unlockPassengersForm(q) {
  const section = document.getElementById('apartadoSection');
  const container = document.getElementById('passengersFields');
  section.classList.remove('hidden');

  const totalAdultos = Math.max(1, Number(q.adultos || 1));
  const totalNinos = Math.max(0, Number(q.ninos || 0));
  const savedPax = q.pasajeros || [];

  let html = '';
  let index = 0;

  for (let i = 1; i <= totalAdultos; i++) {
    const prev = savedPax[index] || {};
    html += `
      <div class="pax-row" data-tipo="Adulto">
        <span class="pax-tag">Adulto ${i}</span>
        <input type="text" class="form-input pax-name" required placeholder="Nombre completo (como en Visa/ID)" value="${escapeHtml(prev.nombre || '')}" />
        <input type="number" class="form-input pax-age" min="10" max="99" required placeholder="Edad" value="${escapeHtml(prev.edad || '')}" />
      </div>
    `;
    index++;
  }

  for (let j = 1; j <= totalNinos; j++) {
    const prev = savedPax[index] || {};
    html += `
      <div class="pax-row" data-tipo="Niño">
        <span class="pax-tag">Niño ${j}</span>
        <input type="text" class="form-input pax-name" required placeholder="Nombre completo del menor" value="${escapeHtml(prev.nombre || '')}" />
        <input type="number" class="form-input pax-age" min="0" max="17" required placeholder="Edad" value="${escapeHtml(prev.edad || '')}" />
      </div>
    `;
    index++;
  }

  container.innerHTML = html;

  const form = document.getElementById('passengersForm');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('savePaxBtn');
    const statusEl = document.getElementById('paxSaveStatus');

    const rows = container.querySelectorAll('.pax-row');
    const pasajeros = Array.from(rows).map(row => ({
      tipo: row.dataset.tipo,
      nombre: row.querySelector('.pax-name').value.trim(),
      edad: row.querySelector('.pax-age').value.trim()
    }));

    saveBtn.disabled = true;
    saveBtn.textContent = 'Guardando pasajeros...';

    try {
      await fetch(getScriptUrl(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'savePassengers',
          id: currentQuote.id,
          pasajeros: pasajeros
        })
      });

      statusEl.textContent = '✅ ¡Lista de pasajeros guardada correctamente! Tu asesor ya puede verla en el sistema.';
      statusEl.classList.remove('hidden');
    } catch (err) {
      alert('Error al guardar los pasajeros.');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = '💾 Actualizar Lista de Pasajeros';
    }
  };
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
