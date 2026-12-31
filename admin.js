// ==========================================
// CONFIGURACIÓN DEL PANEL ADMINISTRATIVO
// ==========================================
const ADMIN_CONFIG = {
  whatsappNumber: '5216646660011',
  scriptProtocol: 'https://' + 'script.' + 'google.com',
  scriptPath: '/macros/s/AKfycbxWP6DHFf32lG9ytEU0LxssuEez7hrxBiUjY8XormeEgXv1OBqF2cSSwbitY_x0-gmHkg/exec',
  workerHost: 'https://' + 'bot-parques-california.' + 'rorobert.workers.dev',
  sessionKey: 'magicpass_admin_pass'
};

const SCRIPT_URL = ADMIN_CONFIG.scriptProtocol + ADMIN_CONFIG.scriptPath;
const WORKER_HOST = ADMIN_CONFIG.workerHost;
const SESSION_KEY = ADMIN_CONFIG.sessionKey;

let allLeads = [];

document.addEventListener('DOMContentLoaded', () => {
  const savedPass = sessionStorage.getItem(SESSION_KEY);
  if (savedPass) {
    showDashboard();
    loadLeads();
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pass = document.getElementById('adminPassInput').value.trim();
      const otpInput = document.getElementById('adminTotpInput');
      const otp = otpInput ? otpInput.value.trim() : '';
      if (!pass || !otp) return;

      const ok = await verifyAndLoad(pass, otp);
      if (!ok) {
        document.getElementById('loginError').classList.remove('hidden');
      }
    });
  }
});

function showDashboard() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('dashboardScreen').classList.remove('hidden');
}

function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
  location.reload();
}

async function verifyAndLoad(password, otp) {
  try {
    const url = `${SCRIPT_URL}?action=list&password=${encodeURIComponent(password)}&otp=${encodeURIComponent(otp)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.ok) {
      sessionStorage.setItem(SESSION_KEY, password);
      document.getElementById('loginError').classList.add('hidden');
      showDashboard();
      allLeads = data.leads || [];
      updateKPIs(allLeads);
      renderTable(allLeads);
      return true;
    }
    const errEl = document.getElementById('loginError');
    if (errEl && data.error) errEl.textContent = data.error;
    return false;
  } catch (err) {
    alert('Error de conexión con Google Sheets: ' + err.message);
    return false;
  }
}

async function loadLeads() {
  const password = sessionStorage.getItem(SESSION_KEY);
  if (!password) return;

  document.getElementById('loadingState').classList.remove('hidden');
  document.getElementById('leadsTable').classList.add('hidden');
  document.getElementById('emptyState').classList.add('hidden');

  try {
    const url = `${SCRIPT_URL}?action=list&password=${encodeURIComponent(password)}&refresh=1`;
    const res = await fetch(url);
    const data = await res.json();
    document.getElementById('loadingState').classList.add('hidden');

    if (!data.ok) {
      logoutAdmin();
      return;
    }

    allLeads = data.leads || [];
    updateKPIs(allLeads);
    filterLeads();
  } catch (err) {
    document.getElementById('loadingState').textContent = 'Error al cargar datos: ' + err.message;
  }
}

function updateKPIs(leads) {
  document.getElementById('kpiTotal').textContent = leads.length;
  document.getElementById('kpiNuevos').textContent = leads.filter(l => l.estatus === 'Nuevo').length;
  document.getElementById('kpiCotizados').textContent = leads.filter(l =>
    ['Cotizado', 'Por Pagar Anticipo'].includes(l.estatus)
  ).length;
  document.getElementById('kpiCerrados').textContent = leads.filter(l =>
    ['Apartado', 'Liquidado', 'Boletos Enviados'].includes(l.estatus)
  ).length;
}

function filterLeads() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  const st = document.getElementById('statusFilter').value;
  const orig = document.getElementById('originFilter').value;

  const filtered = allLeads.filter(l => {
    const matchText =
      !q ||
      (l.nombre || '').toLowerCase().includes(q) ||
      (l.telefono || '').toLowerCase().includes(q) ||
      (l.parque || '').toLowerCase().includes(q) ||
      (l.id || '').toLowerCase().includes(q);
    const matchStatus = st === 'TODOS' || l.estatus === st;
    const matchOrigin = orig === 'TODOS' || (l.origen || 'Web') === orig;
    return matchText && matchStatus && matchOrigin;
  });

  renderTable(filtered);
}

function formatCleanDate(rawDate) {
  if (!rawDate) return 'Por confirmar';
  const str = String(rawDate).trim();
  const match = str.match(/^[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})/);
  if (match) {
    return `${match[1]} ${match[2]} ${match[3]}`;
  }
  return str;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseMoney(val) {
  const num = parseFloat(String(val || '').replace(/[^0-9.-]+/g, ''));
  return isNaN(num) ? 0 : num;
}

function formatMoney(num, referenceStr) {
  const isUsd = /usd|dll/i.test(String(referenceStr || ''));
  return '$' + num.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + (isUsd ? ' USD' : ' MXN');
}

function getPublicQuoteUrl(leadId) {
  const base = window.location.href.split('?')[0].replace(/admin(\.html)?\/?$/i, '');
  return base + 'cotizacion.html?id=' + encodeURIComponent(leadId);
}

function renderTable(leads) {
  const tbody = document.getElementById('leadsTableBody');
  const tableEl = document.getElementById('leadsTable');
  const emptyState = document.getElementById('emptyState');

  if (!leads.length) {
    tableEl.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  tableEl.classList.remove('hidden');

  const statusOptions = [
    'Nuevo',
    'Cotizado',
    'Por Pagar Anticipo',
    'Apartado',
    'Liquidado',
    'Boletos Enviados',
    'Cancelado'
  ];

  tbody.innerHTML = leads.map(lead => {
    const origen = lead.origen || 'Web';
    const originClass = origen === 'Telegram' ? 'badge-telegram' : origen === 'Messenger' ? 'badge-messenger' : 'badge-web';
    const statusClass = 'status-' + lead.estatus.replace(/\s+/g, '-');
    const cleanPhone = (lead.telefono || '').replace(/\D/g, '');
    const waHref = cleanPhone.length >= 10
      ? 'https://' + 'wa.' + 'me/' + (cleanPhone.length === 10 ? '521' + cleanPhone : cleanPhone)
      : '#';

    const cleanNotas = (lead.notas || '').replace(/\|\s*ChatID:.*$/i, '').trim();
    const clientNotesHtml = cleanNotas
      ? `<br><small style="color:#475569;">📝 ${escapeHtml(cleanNotas)}</small>`
      : '';

    const paxCount = (lead.pasajeros && lead.pasajeros.length)
      ? `<br><small style="color:#16a34a;font-weight:700;">🪪 ${lead.pasajeros.length} pax registrados</small>`
      : '';

    const noteBadge = lead.notas_admin
      ? `<br><span class="admin-note-badge" title="${escapeHtml(lead.notas_admin)}">📝 Nota interna</span>`
      : '';

    const ticketsBadge = lead.boletos_info
      ? `<br><small style="color:#1d4ed8;font-weight:700;">🎟️ Boletos cargados</small>`
      : '';

    const totalNum = parseMoney(lead.precio_total);
    const pagadoNum = parseMoney(lead.pagado);
    const saldoNum = Math.max(0, totalNum - pagadoNum);

    const financeHtml = lead.precio_total
      ? `<div class="finance-cell">
           <div class="finance-total">Total: ${escapeHtml(lead.precio_total)}</div>
           <div class="finance-paid">Pagado: ${escapeHtml(lead.pagado || '$0')}</div>
           <div class="finance-balance ${saldoNum === 0 ? 'zero' : ''}">Saldo: ${formatMoney(saldoNum, lead.precio_total)}</div>
         </div>`
      : '<small style="color:#94a3b8;">Sin cotizar</small>';

    const optionsHtml = statusOptions
      .map(st => `<option value="${st}" ${lead.estatus === st ? 'selected' : ''}>${st}</option>`)
      .join('');

    const waBtnHtml = waHref !== '#'
      ? `<a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn-icon btn-wa" title="Abrir WhatsApp">💬</a>`
      : '';

    return `
      <tr>
        <td>
          <strong>${escapeHtml(lead.id)}</strong><br>
          <span class="badge-origin ${originClass}">${escapeHtml(origen)}</span>
          ${noteBadge}
        </td>
        <td>
          <strong>${escapeHtml(lead.nombre)}</strong><br>
          <small>${escapeHtml(lead.telefono)}</small>
        </td>
        <td>
          <strong>${escapeHtml(lead.parque)}</strong><br>
          <small>📅 ${escapeHtml(formatCleanDate(lead.fecha))} · 👥 ${lead.adultos} ad, ${lead.ninos} ni</small>
          ${clientNotesHtml}${paxCount}${ticketsBadge}
        </td>
        <td>${financeHtml}</td>
        <td>
          <select class="status-select ${statusClass}" onchange="changeLeadStatus('${lead.id}', this.value)">
            ${optionsHtml}
          </select>
        </td>
        <td>
          <div class="action-group">
            <button type="button" onclick="openQuoteModal('${lead.id}')" class="btn-quote-action">✏️ Cotizar</button>
            <button type="button" onclick="copyLeadLink('${lead.id}')" class="btn-icon" title="Copiar Link Cotización">🔗</button>
            ${waBtnHtml}
            <button type="button" onclick="deleteLead('${lead.id}')" class="btn-icon btn-del" title="Eliminar">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

async function changeLeadStatus(id, newStatus) {
  const password = sessionStorage.getItem(SESSION_KEY);
  try {
        const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'updateStatus', password, id, estatus: newStatus })
    });
    const data = await res.json();
    if (!data.ok) {
      alert(data.error || 'Error de autorización.');
      return;
    }
    const item = allLeads.find(l => l.id === id);
    if (item) item.estatus = newStatus;
    updateKPIs(allLeads);
    filterLeads();
  } catch (err) {
    alert('Error al actualizar estatus: ' + err.message);
  }
}

async function deleteLead(id) {
  if (!confirm(`¿Seguro que deseas eliminar la solicitud ${id}? Esta acción no se puede deshacer.`)) return;
  const password = sessionStorage.getItem(SESSION_KEY);
  try {
        const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'deleteLead', password, id })
    });
    const data = await res.json();
    if (!data.ok) {
      alert(data.error || 'Error al eliminar.');
      return;
    }
    allLeads = allLeads.filter(l => l.id !== id);
    updateKPIs(allLeads);
    filterLeads();
  } catch (err) {
    alert('Error al eliminar: ' + err.message);
  }
}

function copyLeadLink(id) {
  const url = getPublicQuoteUrl(id);
  navigator.clipboard.writeText(url).then(() => {
    alert('✅ Enlace copiado al portapapeles:\n' + url);
  });
}

function openQuoteModal(leadId) {
  const lead = allLeads.find(l => l.id === leadId);
  if (!lead) return;

  document.getElementById('modalLeadId').value = lead.id;
  document.getElementById('modalTitle').textContent = `Cotizar ${lead.id} — ${lead.nombre}`;
  document.getElementById('modalSubtitle').textContent = `${lead.parque} · ${formatCleanDate(lead.fecha)} (${lead.adultos} ad, ${lead.ninos} ni)`;

  document.getElementById('modalStatus').value = lead.estatus === 'Nuevo' ? 'Cotizado' : lead.estatus;
  document.getElementById('modalTotal').value = lead.precio_total || '';
  document.getElementById('modalDeposit').value = lead.anticipo || '';
  document.getElementById('modalPaid').value = lead.pagado || '';
  document.getElementById('modalProposal').value = lead.incluye || '';
  document.getElementById('modalTicketsInfo').value = lead.boletos_info || '';
  document.getElementById('modalAdminNotes').value = lead.notas_admin || '';

  const paxContainer = document.getElementById('adminPaxList');
  paxContainer.innerHTML = '';
  const paxList = Array.isArray(lead.pasajeros) ? lead.pasajeros : [];
  if (paxList.length) {
    paxList.forEach(p => addAdminPassengerRow(p));
  } else {
    paxContainer.innerHTML = '<small style="color:#64748b;">Aún no hay pasajeros registrados.</small>';
  }

  recalcModalBalance();

  const chatBtn = document.getElementById('btnSendChatQuote');
  const tieneChatId = /ChatID:\s*([a-zA-Z0-9_-]+)/i.test(lead.notas || '');
  const esCanalChat = (lead.origen === 'Telegram' || lead.origen === 'Messenger') && tieneChatId;
  if (chatBtn) {
    if (esCanalChat) {
      chatBtn.classList.remove('hidden');
      chatBtn.textContent = '✈️ Guardar y Enviar a ' + lead.origen;
    } else {
      chatBtn.classList.add('hidden');
    }
  }

  document.getElementById('quoteModal').classList.remove('hidden');
}

function closeQuoteModal() {
  document.getElementById('quoteModal').classList.add('hidden');
}

function recalcModalBalance() {
  const totalStr = document.getElementById('modalTotal').value;
  const paidStr = document.getElementById('modalPaid').value;
  const total = parseMoney(totalStr);
  const paid = parseMoney(paidStr);
  const bal = Math.max(0, total - paid);
  document.getElementById('modalBalancePreview').textContent = formatMoney(bal, totalStr);
}

function addAdminPassengerRow(data = {}) {
  const container = document.getElementById('adminPaxList');
  if (container.querySelector('small')) container.innerHTML = '';

  const row = document.createElement('div');
  row.className = 'admin-pax-row';
  row.innerHTML = `
    <input type="text" class="pax-name" placeholder="Nombre completo" value="${escapeHtml(data.nombre || '')}" />
    <select class="pax-type">
      <option value="Adulto" ${data.tipo === 'Adulto' ? 'selected' : ''}>Adulto</option>
      <option value="Niño" ${data.tipo === 'Niño' ? 'selected' : ''}>Niño</option>
    </select>
    <input type="number" class="pax-age" placeholder="Edad" min="0" max="99" value="${escapeHtml(data.edad || '')}" />
    <button type="button" onclick="this.parentElement.remove()" class="btn-icon btn-del" title="Quitar">✕</button>
  `;
  container.appendChild(row);
}

function collectModalPassengers() {
  const rows = document.querySelectorAll('#adminPaxList .admin-pax-row');
  const list = [];
  rows.forEach(r => {
    const nombre = r.querySelector('.pax-name').value.trim();
    const tipo = r.querySelector('.pax-type').value;
    const edad = r.querySelector('.pax-age').value.trim();
    if (nombre) list.push({ nombre, tipo, edad });
  });
  return list;
}

async function saveQuote(sendWhatsApp) {
  const password = sessionStorage.getItem(SESSION_KEY);
  const id = document.getElementById('modalLeadId').value;
  const lead = allLeads.find(l => l.id === id);
  if (!lead) return false;

  const pasajerosList = collectModalPassengers();
  const payload = {
    action: 'saveQuote',
    password,
    id,
    estatus: document.getElementById('modalStatus').value,
    precio_total: document.getElementById('modalTotal').value.trim(),
    anticipo: document.getElementById('modalDeposit').value.trim(),
    pagado: document.getElementById('modalPaid').value.trim(),
    incluye: document.getElementById('modalProposal').value.trim(),
    vigencia: lead.vigencia || '',
    boletos_info: document.getElementById('modalTicketsInfo').value.trim(),
    notas_admin: document.getElementById('modalAdminNotes').value.trim()
  };

  try {
    const resQuote = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const quoteResult = await resQuote.json();
    if (!quoteResult.ok) {
      alert('Error al guardar: ' + (quoteResult.error || 'Desconocido'));
      return false;
    }

    await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'savePassengers', id, pasajeros: pasajerosList })
    });

    Object.assign(lead, payload, { pasajeros: pasajerosList });
    updateKPIs(allLeads);
    filterLeads();
    closeQuoteModal();

    if (sendWhatsApp) {
      const cleanPhone = (lead.telefono || '').replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        alert('Cotización guardada. Este cliente no tiene teléfono WhatsApp válido; usa el botón de envío al chat.');
        return true;
      }
      const waPhone = cleanPhone.length === 10 ? '521' + cleanPhone : cleanPhone;
      const quoteUrl = getPublicQuoteUrl(lead.id);
      const esEntregaBoletos = payload.estatus === 'Boletos Enviados' || (payload.estatus === 'Liquidado' && payload.boletos_info);

      const msg = esEntregaBoletos
        ? `🎟️ ¡Hola ${lead.nombre}! Tus boletos oficiales de MagicPass Travel ya están listos para descargar.\n\n` +
          `📋 Folio: ${lead.id}\n` +
          `🎢 Destino: ${lead.parque}\n` +
          `📅 Fecha: ${formatCleanDate(lead.fecha)}\n\n` +
          `Ingresa a tu pase digital para ver tus códigos y descargar tus boletos aquí:\n${quoteUrl}`
        : `✨ ¡Hola ${lead.nombre}! Tu cotización oficial de MagicPass Travel está lista.\n\n` +
          `📋 Folio: ${lead.id}\n` +
          `🎢 Destino: ${lead.parque}\n` +
          `📅 Fecha: ${formatCleanDate(lead.fecha)}\n` +
          `💰 Total: ${payload.precio_total || 'Por confirmar'}\n\n` +
          `Revisa el desglose completo, registra tus pasajeros y descarga tus pases aquí:\n${quoteUrl}`;

      const waUrl = 'https://' + 'wa.' + 'me/' + waPhone + '?text=' + encodeURIComponent(msg);
      window.open(waUrl, '_blank');
    } else {
      alert('✅ Cambios guardados correctamente.');
    }
    return true;
  } catch (err) {
    alert('Error de red al guardar: ' + err.message);
    return false;
  }
}

async function saveAndSendToChat() {
  const id = document.getElementById('modalLeadId').value;
  const lead = allLeads.find(l => l.id === id);
  if (!lead) return;

  const matchChat = (lead.notas || '').match(/ChatID:\s*([a-zA-Z0-9_-]+)/i);
  if (!matchChat || !matchChat[1]) {
    alert('Este cliente no tiene un ChatID registrado.');
    return;
  }

  const chatId = matchChat[1];
  const canal = (lead.origen || '').toLowerCase();
  const estatusSeleccionado = document.getElementById('modalStatus').value;
  const boletosCargados = document.getElementById('modalTicketsInfo').value.trim();
  const total = document.getElementById('modalTotal').value.trim() || 'Por confirmar';
  const btn = document.getElementById('btnSendChatQuote');
  const textoOriginal = btn ? btn.textContent : '';

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Enviando al chat...';
  }

  try {
    const saved = await saveQuote(false);
    if (!saved) return;

    const quoteUrl = getPublicQuoteUrl(lead.id);
    const esEntregaBoletos = estatusSeleccionado === 'Boletos Enviados' || (estatusSeleccionado === 'Liquidado' && boletosCargados);

    const mensajeChat = esEntregaBoletos
      ? `🎟️ ¡Hola ${lead.nombre}! Tus boletos oficiales de MagicPass Travel ya están listos para descargar.\n\n` +
        `📋 Folio: ${lead.id}\n` +
        `🎢 Destino: ${lead.parque}\n` +
        `📅 Fecha: ${formatCleanDate(lead.fecha)}\n\n` +
        `Toca el botón de abajo para abrir tu pase digital y descargar tus boletos:`
      : `✨ ¡Hola ${lead.nombre}! Tu propuesta oficial de MagicPass Travel ya está lista.\n\n` +
        `📋 Folio: ${lead.id}\n` +
        `🎢 Destino: ${lead.parque}\n` +
        `📅 Fecha: ${formatCleanDate(lead.fecha)}\n` +
        `💰 Total: ${total}\n\n` +
        `Toca el botón de abajo para revisar todos los detalles, registrar pasajeros y descargar tus pases:`;

    const resChat = await fetch(WORKER_HOST, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendQuoteToChat',
        canal: canal,
        chatId: chatId,
        texto: mensajeChat,
        quoteUrl: quoteUrl
      })
    });

    const chatResult = await resChat.json();
    if (chatResult.ok) {
      alert(
        (esEntregaBoletos ? '🎟️ Boletos guardados y enviados' : '✅ Cotización guardada y enviada') +
        ' directo al ' + lead.origen + ' del cliente.'
      );
    } else {
      alert('⚠️ Se guardó en Sheets, pero hubo un error al enviar al chat: ' + (chatResult.error || 'Error desconocido'));
    }
  } catch (err) {
    alert('⚠️ Error de red al conectar con el bot: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = textoOriginal;
    }
  }
}
