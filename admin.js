// ==========================================
// CONFIGURACIÓN DEL PANEL ADMINISTRATIVO
// ==========================================
const ADMIN_CONFIG = {
  whatsappNumber: '5216646660011',
  scriptProtocol: 'https' + '://',
  scriptHost: 'script.google.com/macros/s/AKfycbxWP6DHFf32lG9ytEU0LxssuEez7hrxBiUjY8XormeEgXv1OBqF2cSSwbitY_x0-gmHkg/exec',
  sessionKey: 'magicpass_admin_pass'
};


let allLeads = [];

function getScriptUrl() {
  return ADMIN_CONFIG.scriptProtocol + ADMIN_CONFIG.scriptHost;
}

function getPublicQuoteUrl(leadId) {
  const base = window.location.href.split('?')[0].replace(/admin(\.html)?\/?$/i, '');
  return base + 'cotizacion.html?id=' + encodeURIComponent(leadId);
}


function parseMoney(str) {
  const cleaned = String(str || '').replace(/[^0-9.]/g, '');
  return cleaned ? parseFloat(cleaned) : 0;
}

function formatMoney(num, referenceStr) {
  const suffix = String(referenceStr || '').toUpperCase().includes('USD') ? ' USD' : ' MXN';
  return '$' + num.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + suffix;
}

function formatCleanDate(dateStr) {
  if (!dateStr) return 'Por definir';
  const match = String(dateStr).match(/^[A-Za-z]{3}\s+([A-Za-z]{3}\s+\d{1,2}\s+\d{4})/);
  return match ? match[1] : String(dateStr);
}

document.addEventListener('DOMContentLoaded', () => {
  const savedPass = sessionStorage.getItem(ADMIN_CONFIG.sessionKey);
  if (savedPass) {
    showDashboard();
    loadLeads(savedPass, '', true);
  }

  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = document.getElementById('adminPassInput').value.trim();
    const otp = document.getElementById('adminTotpInput').value.trim();
    if (!pass || otp.length !== 6) return;
    await loadLeads(pass, otp, false);
  });

  document.getElementById('refreshBtn').addEventListener('click', () => {
    const pass = sessionStorage.getItem(ADMIN_CONFIG.sessionKey);
    if (pass) loadLeads(pass, '', true);
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem(ADMIN_CONFIG.sessionKey);
    location.reload();
  });

  document.getElementById('searchInput').addEventListener('input', applyFilters);
  document.getElementById('originFilter').addEventListener('change', applyFilters);
  document.getElementById('statusFilter').addEventListener('change', applyFilters);
  document.getElementById('exportCsvBtn').addEventListener('click', exportLeadsToCsv);

  document.getElementById('qPrecioTotal').addEventListener('input', updateModalBalance);
  document.getElementById('qPagado').addEventListener('input', updateModalBalance);

  document.getElementById('quoteBuilderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = sessionStorage.getItem(ADMIN_CONFIG.sessionKey);
    if (!pass) return;

    const btn = document.getElementById('saveQuoteBtn');
    const feedback = document.getElementById('quoteSaveFeedback');
    btn.disabled = true;
    btn.textContent = 'Guardando...';

    const payload = {
      action: 'saveQuote',
      password: pass,
      id: document.getElementById('qLeadId').value,
      precio_total: document.getElementById('qPrecioTotal').value.trim(),
      anticipo: document.getElementById('qAnticipo').value.trim(),
      incluye: document.getElementById('qIncluye').value.trim(),
      vigencia: document.getElementById('qVigencia').value.trim(),
      estatus: document.getElementById('qEstatus').value,
      pagado: document.getElementById('qPagado').value.trim(),
      notas_admin: document.getElementById('qNotasAdmin').value.trim(),
      boletos_info: document.getElementById('qBoletosInfo').value.trim()
    };

    try {
      await fetch(getScriptUrl(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const idx = allLeads.findIndex(l => l.id === payload.id);
      if (idx !== -1) {
        Object.assign(allLeads[idx], {
          precio_total: payload.precio_total,
          anticipo: payload.anticipo,
          incluye: payload.incluye,
          vigencia: payload.vigencia,
          estatus: payload.estatus,
          pagado: payload.pagado,
          notas_admin: payload.notas_admin,
          boletos_info: payload.boletos_info
        });
      }

      updateKpis(allLeads);
      applyFilters();
      feedback.textContent = '✅ Expediente actualizado. Ya puedes copiar el link o enviarlo por WhatsApp.';
      feedback.classList.remove('hidden');
    } catch (err) {
      alert('Error al guardar el expediente.');
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 Guardar Expediente';
    }
  });
});

async function loadLeads(password, otp, isRefresh) {
  const errorEl = document.getElementById('loginError');
  const loginBtn = document.getElementById('loginBtn');
  const loadingState = document.getElementById('loadingState');
  const tableEl = document.getElementById('leadsTable');

  errorEl.classList.add('hidden');
  if (loginBtn) {
    loginBtn.disabled = true;
    loginBtn.textContent = 'Verificando 2FA...';
  }
  loadingState.classList.remove('hidden');
  tableEl.classList.add('hidden');

  try {
    const url =
      getScriptUrl() +
      '?password=' + encodeURIComponent(password) +
      '&otp=' + encodeURIComponent(otp) +
      (isRefresh ? '&refresh=1' : '');

    const response = await fetch(url);
    const data = await response.json();

    if (!data.ok) {
      sessionStorage.removeItem(ADMIN_CONFIG.sessionKey);
      document.getElementById('dashboardSection').classList.add('hidden');
      document.getElementById('loginSection').classList.remove('hidden');
      errorEl.textContent = data.error || 'Credenciales o código 2FA incorrectos.';
      errorEl.classList.remove('hidden');
      document.getElementById('adminTotpInput').value = '';
      return;
    }

    sessionStorage.setItem(ADMIN_CONFIG.sessionKey, password);
    showDashboard();
    allLeads = data.leads || [];
    updateKpis(allLeads);
    applyFilters();
  } catch (err) {
    errorEl.textContent = 'No se pudo conectar con Google Sheets.';
    errorEl.classList.remove('hidden');
  } finally {
    loadingState.classList.add('hidden');
    if (loginBtn) {
      loginBtn.disabled = false;
      loginBtn.textContent = 'Verificar e Ingresar';
    }
  }
}

function showDashboard() {
  document.getElementById('loginSection').classList.add('hidden');
  document.getElementById('dashboardSection').classList.remove('hidden');
}

function updateKpis(leads) {
  document.getElementById('kpiTotal').textContent = leads.length;
  document.getElementById('kpiNuevos').textContent = leads.filter(l => l.estatus === 'Nuevo').length;
  document.getElementById('kpiCotizados').textContent = leads.filter(l => l.estatus === 'Cotizado' || l.estatus === 'Por Pagar Anticipo').length;
  document.getElementById('kpiCerrados').textContent = leads.filter(l => ['Apartado', 'Liquidado', 'Boletos Enviados'].includes(l.estatus)).length;
}

function applyFilters() {
  const term = document.getElementById('searchInput').value.toLowerCase().trim();
  const origin = document.getElementById('originFilter').value;
  const status = document.getElementById('statusFilter').value;

  const filtered = allLeads.filter(l => {
    const matchesOrigin = origin === 'Todos' || (l.origen || 'Web') === origin;
    const matchesStatus = status === 'Todos' || l.estatus === status;
    const matchesText =
      !term ||
      l.id.toLowerCase().includes(term) ||
      l.nombre.toLowerCase().includes(term) ||
      l.telefono.toLowerCase().includes(term) ||
      l.parque.toLowerCase().includes(term);
    return matchesOrigin && matchesStatus && matchesText;
  });

  renderTable(filtered);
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
    const cleanPhone = lead.telefono.replace(/\D/g, '');
    const waHref = cleanPhone.length >= 10
      ? 'https' + '://' + 'wa' + '.me/' + (cleanPhone.length === 10 ? '521' + cleanPhone : cleanPhone)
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


function updateModalBalance() {
  const totalStr = document.getElementById('qPrecioTotal').value;
  const pagadoStr = document.getElementById('qPagado').value;
  const pill = document.getElementById('qSaldoCalculado');

  const total = parseMoney(totalStr);
  const pagado = parseMoney(pagadoStr);

  if (!total) {
    pill.textContent = 'Por calcular';
    pill.classList.remove('liquidado');
    return;
  }

  const saldo = Math.max(0, total - pagado);
  if (saldo === 0) {
    pill.textContent = '✅ $0 (Liquidado)';
    pill.classList.add('liquidado');
  } else {
    pill.textContent = formatMoney(saldo, totalStr);
    pill.classList.remove('liquidado');
  }
}

function openQuoteModal(leadId) {
  const lead = allLeads.find(l => l.id === leadId);
  if (!lead) return;

  document.getElementById('qLeadId').value = lead.id;
  document.getElementById('quoteModalFolio').textContent = `${lead.id} · ${lead.origen || 'Web'}`;
  document.getElementById('quoteModalClient').textContent = `Expediente de ${lead.nombre}`;
  document.getElementById('qClientSummary').innerHTML =
    `<strong>Destino:</strong> ${escapeHtml(lead.parque)} | <strong>Fecha:</strong> ${escapeHtml(lead.fecha)} | ` +
    `<strong>Viajeros:</strong> ${lead.adultos} adulto(s), ${lead.ninos} niño(s)<br>` +
    `<strong>Notas iniciales del cliente:</strong> ${escapeHtml(lead.notas || 'Ninguna')}`;

  document.getElementById('qPrecioTotal').value = lead.precio_total || '';
  document.getElementById('qAnticipo').value = lead.anticipo || '';
  document.getElementById('qIncluye').value = lead.incluye || '';
  document.getElementById('qVigencia').value = lead.vigencia || '';
  document.getElementById('qEstatus').value = lead.estatus === 'Nuevo' ? 'Cotizado' : lead.estatus;
  document.getElementById('qPagado').value = lead.pagado || '';
  document.getElementById('qNotasAdmin').value = lead.notas_admin || '';
  document.getElementById('qBoletosInfo').value = lead.boletos_info || '';
  document.getElementById('quoteSaveFeedback').classList.add('hidden');

  updateModalBalance();

  const paxBox = document.getElementById('qPassengersBox');
  const paxList = document.getElementById('qPassengersList');
  if (lead.pasajeros && lead.pasajeros.length) {
    paxList.innerHTML = lead.pasajeros
      .map(p => `<li><strong>${escapeHtml(p.tipo)}:</strong> ${escapeHtml(p.nombre)} (${escapeHtml(p.edad)} años)</li>`)
      .join('');
    paxBox.classList.remove('hidden');
  } else {
    paxBox.classList.add('hidden');
  }

  document.getElementById('copyQuoteLinkBtn').onclick = () => copyLeadLink(lead.id);
  document.getElementById('sendQuoteWaBtn').onclick = () => sendQuoteByWhatsapp(lead);

  document.getElementById('quoteModal').classList.remove('hidden');
}

function closeQuoteModal() {
  document.getElementById('quoteModal').classList.add('hidden');
}

function copyLeadLink(leadId) {
  const url = getPublicQuoteUrl(leadId);
  navigator.clipboard.writeText(url).then(() => {
    alert('✅ Enlace copiado al portapapeles:\n' + url);
  });
}

function sendQuoteByWhatsapp(lead) {
  const cleanPhone = lead.telefono.replace(/\D/g, '');
  if (cleanPhone.length < 10) {
    alert('Este prospecto no tiene un número de teléfono válido. Copia el enlace con el botón 🔗 y pégalo en su chat de Telegram o Messenger.');
    return;
  }
  const waPhone = cleanPhone.length === 10 ? '521' + cleanPhone : cleanPhone;
  const link = getPublicQuoteUrl(lead.id);
  const currentStatus = document.getElementById('qEstatus').value;

  const text = currentStatus === 'Boletos Enviados'
    ? `¡Hola *${lead.nombre}*! 🎟️✨\n\nTus *Boletos Oficiales* para *${lead.parque}* (${lead.fecha}) ya están listos.\n\nDescárgalos y consulta tus códigos de vinculación aquí:\n${link}`
    : `¡Hola *${lead.nombre}*! ✨\n\nYa tenemos lista tu propuesta personalizada de *MagicPass Travel* para *${lead.parque}* (${lead.fecha}).\n\nRevisa el desglose completo, saldo y aparta tu lugar aquí:\n${link}`;

  const waUrl = 'https' + '://' + 'wa' + '.me/' + waPhone + '?text=' + encodeURIComponent(text);
  window.open(waUrl, '_blank');
}

async function changeLeadStatus(id, newStatus) {
  const pass = sessionStorage.getItem(ADMIN_CONFIG.sessionKey);
  if (!pass) return;

  try {
    await fetch(getScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'updateStatus', password: pass, id: id, estatus: newStatus })
    });
    const lead = allLeads.find(l => l.id === id);
    if (lead) lead.estatus = newStatus;
    updateKpis(allLeads);
    applyFilters();
  } catch (err) {
    alert('Error al actualizar el estatus.');
  }
}

async function deleteLead(id) {
  if (!confirm('¿Seguro que deseas eliminar permanentemente esta solicitud?')) return;
  const pass = sessionStorage.getItem(ADMIN_CONFIG.sessionKey);
  if (!pass) return;

  try {
    await fetch(getScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'deleteLead', password: pass, id: id })
    });
    allLeads = allLeads.filter(l => l.id !== id);
    updateKpis(allLeads);
    applyFilters();
  } catch (err) {
    alert('No se pudo eliminar el registro.');
  }
}

function exportLeadsToCsv() {
  if (!allLeads.length) return;
  const headers = ['ID', 'Origen', 'Fecha Registro', 'Nombre', 'Telefono', 'Parque', 'Fecha Viaje', 'Adultos', 'Ninos', 'Estatus', 'Precio Total', 'Pagado', 'Anticipo', 'Notas Admin'];
  const rows = allLeads.map(l => [
    l.id, l.origen || 'Web', l.created_at, l.nombre, l.telefono, l.parque,
    l.fecha, l.adultos, l.ninos, l.estatus, l.precio_total, l.pagado, l.anticipo, l.notas_admin
  ]);
  const csvContent =
    'data:text/csv;charset=utf-8,\uFEFF' +
    [headers, ...rows].map(e => e.map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', `magicpass_leads_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>').replace(/"/g, '&quot;');
}
