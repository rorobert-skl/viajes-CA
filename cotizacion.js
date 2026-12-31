// ==========================================
// CONFIGURACIÓN VISTA PÚBLICA DE COTIZACIÓN
// ==========================================
const QUOTE_CONFIG = {
  whatsappNumber: '5216646660011',
  scriptProtocol: 'https' + '://',
  scriptHost: 'script.google.com/macros/s/AKfycbxWP6DHFf32lG9ytEU0LxssuEez7hrxBiUjY8XormeEgXv1OBqF2cSSwbitY_x0-gmHkg/exec',
  paymentMethodsHtml:
    '<strong>• Transferencia SPEI (México):</strong> Solicita CLABE interbancaria directa al enviar comprobante.<br>' +
    '<strong>• Pago en USD (Zelle / Venmo):</strong> Disponible para pagos desde EE. UU.<br>' +
    '<strong>• Entrega / Pago Presencial:</strong> Zona Río / Garita San Ysidro (previa cita con tu asesor).'
};

let currentQuote = null;

function getScriptUrl() {
  return QUOTE_CONFIG.scriptProtocol + QUOTE_CONFIG.scriptHost;
}

function parseMoney(str) {
  const cleaned = String(str || '').replace(/[^0-9.]/g, '');
  return cleaned ? parseFloat(cleaned) : 0;
}

function formatMoney(num, referenceStr) {
  const suffix = String(referenceStr || '').toUpperCase().includes('USD') ? ' USD' : ' MXN';
  return '$' + num.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + suffix;
}

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const quoteId = params.get('id');

  if (!quoteId) {
    showError();
    return;
  }

  try {
    const url = getScriptUrl() + '?action=getQuote&id=' + encodeURIComponent(quoteId);
    const response = await fetch(url);
    const data = await response.json();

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
  document.getElementById('loadingQuote').classList.add('hidden');
  document.getElementById('errorQuote').classList.remove('hidden');
}

function renderQuote(q) {
  document.getElementById('loadingQuote').classList.add('hidden');
  document.getElementById('quoteContent').classList.remove('hidden');

  document.getElementById('qFolioBadge').textContent = 'FOLIO: ' + q.id;
  document.getElementById('qStatusBadge').textContent = q.estatus || 'Cotizado';
  document.getElementById('qTitle').textContent = `Propuesta para ${q.parque}`;
  document.getElementById('qClientName').textContent = q.nombre;
  document.getElementById('qPark').textContent = q.parque;
  document.getElementById('qDate').textContent = q.fecha || 'Por definir';
  document.getElementById('qPax').textContent = `${q.adultos} adulto(s), ${q.ninos} niño(s)`;

  if (!q.precio_total) {
    document.getElementById('quotePendingNotice').classList.remove('hidden');
    return;
  }

  document.getElementById('quoteDetailsSection').classList.remove('hidden');
  document.getElementById('qTotalPrice').textContent = q.precio_total;
  document.getElementById('qDepositPrice').textContent = q.anticipo || 'Consultar';
  document.getElementById('qValidityText').textContent = q.vigencia ? `⏳ ${q.vigencia}` : '';

  const items = (q.incluye || '').split('\n').map(s => s.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean);
  document.getElementById('qIncludesList').innerHTML = items.length
    ? items.map(item => `<li>✔️ ${escapeHtml(item)}</li>`).join('')
    : '<li>✔️ Entradas oficiales y asesoría personalizada MagicPass Travel</li>';

  if (q.estatus === 'Boletos Enviados' && q.boletos_info) {
    document.getElementById('ticketsVaultSection').classList.remove('hidden');
    document.getElementById('qTicketsContent').innerHTML = linkifyText(escapeHtml(q.boletos_info));
  }

  const paidStatuses = ['Apartado', 'Liquidado', 'Boletos Enviados'];

  if (paidStatuses.includes(q.estatus)) {
    document.getElementById('acceptActionBox').classList.add('hidden');
    document.getElementById('paymentInstructionsBox').classList.add('hidden');
    document.getElementById('initialPriceBox').classList.add('hidden');
    document.getElementById('accountStatementBox').classList.remove('hidden');

    const totalNum = parseMoney(q.precio_total);
    const paidNum = parseMoney(q.pagado);
    const balanceNum = Math.max(0, totalNum - paidNum);

    document.getElementById('stmtTotal').textContent = q.precio_total;
    document.getElementById('stmtPaid').textContent = q.pagado || '$0';
    document.getElementById('stmtBalance').textContent = formatMoney(balanceNum, q.precio_total);
    if (balanceNum === 0) {
      document.getElementById('stmtBalanceWrap').classList.add('zero');
    }

    renderPassengersForm(q);
  } else if (q.estatus === 'Por Pagar Anticipo') {
    showPaymentInstructions(q);
  }

  document.getElementById('acceptQuoteBtn').addEventListener('click', () => handleAcceptQuote(q));
}
function showPaymentInstructions(q) {
  document.getElementById('acceptActionBox').classList.add('hidden');
  document.getElementById('paymentInstructionsBox').classList.remove('hidden');
  document.getElementById('payFolioRef').textContent = q.id;
  document.getElementById('payDepositRef').textContent = q.anticipo || 'acordado';
  document.getElementById('paymentMethodsContent').innerHTML = QUOTE_CONFIG.paymentMethodsHtml;

  const msg =
    `¡Hola MagicPass Travel! Ya acepté mi cotización y quiero realizar mi anticipo:\n` +
    `• Folio: ${q.id}\n` +
    `• Nombre: ${q.nombre}\n` +
    `• Destino: ${q.parque} (${q.fecha})\n` +
    `• Anticipo a cubrir: ${q.anticipo}`;
  const waUrl = 'https' + '://' + 'wa' + '.me/' + QUOTE_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
  document.getElementById('sendReceiptWaBtn').href = waUrl;
}

async function handleAcceptQuote(q) {
  const btn = document.getElementById('acceptQuoteBtn');
  btn.disabled = true;
  btn.textContent = 'Confirmando tarifa...';

  try {
    await fetch(getScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'acceptQuote', id: q.id })
    });
  } catch (e) {}

  q.estatus = 'Por Pagar Anticipo';
  document.getElementById('qStatusBadge').textContent = 'Por Pagar Anticipo';
  showPaymentInstructions(q);

  const waUrl = document.getElementById('sendReceiptWaBtn').href;
  window.open(waUrl, '_blank');
}

function renderPassengersForm(q) {
  const section = document.getElementById('passengersSection');
  const container = document.getElementById('passengersInputsContainer');
  section.classList.remove('hidden');

  const totalAdults = Math.max(1, Number(q.adultos || 1));
  const totalKids = Math.max(0, Number(q.ninos || 0));
  const saved = q.pasajeros || [];

  let html = '';
  let index = 0;

  for (let a = 1; a <= totalAdults; a++) {
    const existing = saved[index] || {};
    html += `
      <div class="passenger-row">
        <span style="font-weight:700; font-size:0.85rem; color:#1e40af;">Adulto ${a}</span>
        <input type="text" class="form-input pax-name" data-tipo="Adulto" required placeholder="Nombre completo (ID/Pasaporte)" value="${escapeHtml(existing.nombre || '')}" />
        <input type="number" class="form-input pax-age" min="10" max="99" required placeholder="Edad" value="${escapeHtml(existing.edad || '')}" />
      </div>`;
    index++;
  }

  for (let k = 1; k <= totalKids; k++) {
    const existing = saved[index] || {};
    html += `
      <div class="passenger-row">
        <span style="font-weight:700; font-size:0.85rem; color:#047857;">Niño(a) ${k}</span>
        <input type="text" class="form-input pax-name" data-tipo="Niño" required placeholder="Nombre completo del menor" value="${escapeHtml(existing.nombre || '')}" />
        <input type="number" class="form-input pax-age" min="0" max="17" required placeholder="Edad" value="${escapeHtml(existing.edad || '')}" />
      </div>`;
    index++;
  }

  container.innerHTML = html;

  document.getElementById('passengersForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('savePassengersBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Guardando pasajeros...';

    const rows = container.querySelectorAll('.passenger-row');
    const pasajeros = Array.from(rows).map(row => ({
      tipo: row.querySelector('.pax-name').dataset.tipo,
      nombre: row.querySelector('.pax-name').value.trim(),
      edad: row.querySelector('.pax-age').value.trim()
    }));

    try {
      await fetch(getScriptUrl(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'savePassengers', id: q.id, pasajeros: pasajeros })
      });
      document.getElementById('paxSaveSuccess').classList.remove('hidden');
    } catch (err) {
      alert('No se pudieron guardar los pasajeros.');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = '💾 Guardar Lista de Pasajeros';
    }
  });
}

function linkifyText(escapedText) {
  const urlRegex = /(https?:\/\/[^\s<]+)/g;
  return escapedText.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#1d4ed8;font-weight:700;text-decoration:underline;">$1</a>');
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
