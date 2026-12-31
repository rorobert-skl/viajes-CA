// ==========================================
// CONFIGURACIÓN DEL PANEL (EDITA AQUÍ)
// ==========================================
const ADMIN_CONFIG = {
  scriptProtocol: 'https' + '://',
  scriptHost: 'script.google.com/macros/s/AKfycbxWP6DHFf32lG9ytEU0LxssuEez7hrxBiUjY8XormeEgXv1OBqF2cSSwbitY_x0-gmHkg/exec'
};

let allLeads = [];
let sessionPassword = '';

function getScriptUrl() {
  return ADMIN_CONFIG.scriptProtocol + ADMIN_CONFIG.scriptHost;
}

function getPublicQuoteUrl(folio) {
  const base = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
  return base + 'cotizacion.html?id=' + encodeURIComponent(folio);
}

document.addEventListener('DOMContentLoaded', () => {
  const savedPass = sessionStorage.getItem('mp_admin_pass');
  if (savedPass) {
    sessionPassword = savedPass;
    showDashboard();
  }

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = document.getElementById('adminPass').value.trim();
    const otpInput = document.getElementById('adminOtp');
    const otp = otpInput ? otpInput.value.trim() : '';
    const errEl = document.getElementById('loginError');
    const btn = document.getElementById('loginBtn');

    btn.disabled = true;
    btn.textContent = 'Verificando 2FA...';
    errEl.classList.add('hidden');

    try {
      const url = getScriptUrl() +
        '?password=' + encodeURIComponent(pass) +
        '&otp=' + encodeURIComponent(otp);

      const res = await fetch(url);
      const data = await res.json();

      if (data.ok) {
        sessionPassword = pass;
        sessionStorage.setItem('mp_admin_pass', pass);
        allLeads = data.leads || [];
        showDashboard(true);
      } else {
        errEl.textContent = data.error || 'Contraseña o código incorrecto';
        errEl.classList.remove('hidden');
        if (otpInput) otpInput.value = '';
      }
    } catch (err) {
      errEl.textContent = 'Error de conexión con Google Apps Script.';
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar al Panel';
    }
  });

  document.getElementById('searchInput').addEventListener('input', renderTable);
  document.getElementById('originFilter').addEventListener('change', renderTable);
  document.getElementById('statusFilter').addEventListener('change', renderTable);
  setupQuoteEditorSubmit();
});

function showDashboard(alreadyLoaded = false) {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('dashboardScreen').classList.remove('hidden');
  if (alreadyLoaded) {
    updateStats();
    renderTable();
  } else {
    loadLeads();
  }
}

function logoutAdmin() {
  sessionStorage.removeItem('mp_admin_pass');
  sessionPassword = '';
  location.reload();
}

async function loadLeads() {
  const tbody = document.getElementById('leadsTableBody');
  tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Actualizando cotizaciones...</td></tr>';

  try {
    const url = getScriptUrl() + '?password=' + encodeURIComponent(sessionPassword) + '&refresh=1';
    const res = await fetch(url);
    const data = await res.json();
    if (data.ok) {
      allLeads = data.leads || [];
      updateStats();
      renderTable();
    } else {
      logoutAdmin();
    }
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Error al cargar datos.</td></tr>';
  }
}

function updateStats() {
  document.getElementById('statTotal').textContent = allLeads.length;
  document.getElementById('statNuevo').textContent = allLeads.filter(l => l.estatus === 'Nuevo').length;
  document.getElementById('statCotizado').textContent = allLeads.filter(l => l.estatus === 'Cotizado').length;
  document.getElementById('statCerrado').textContent = allLeads.filter(l => l.estatus === 'Apartado' || l.estatus === 'Cerrado').length;
}
function renderTable() {
  const tbody = document.getElementById('leadsTableBody');
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const originFilter = document.getElementById('originFilter').value;
  const statusFilter = document.getElementById('statusFilter').value;

  const filtered = allLeads.filter(l => {
    const matchesStatus = statusFilter === 'all' || l.estatus === statusFilter;
    const matchesOrigin = originFilter === 'all' || (l.origen || 'Web') === originFilter;
    const text = (l.id + ' ' + l.nombre + ' ' + l.telefono + ' ' + l.parque + ' ' + l.servicio).toLowerCase();
    return matchesStatus && matchesOrigin && text.includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">No hay cotizaciones que coincidan con tu búsqueda.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(lead => {
    const fechaReg = lead.created_at ? new Date(lead.created_at).toLocaleDateString('es-MX') : '-';
    const origen = lead.origen || 'Web';
    const cleanPhone = String(lead.telefono).replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? '521' + cleanPhone : cleanPhone;
    const quoteUrl = getPublicQuoteUrl(lead.id);

    const waMsg = lead.precio_total
      ? `¡Hola ${lead.nombre}! 👋 Ya quedó lista tu propuesta personalizada para *${lead.parque}* (${lead.precio_total}). Revísala y apártala aquí:\n${quoteUrl}`
      : `¡Hola ${lead.nombre}! 👋 Te escribo de *MagicPass Travel* respecto a tu cotización para *${lead.parque}* (${lead.servicio}).`;

    const waUrl = 'https' + '://' + 'wa' + '.me/' + waPhone + '?text=' + encodeURIComponent(waMsg);
    const paxCount = (lead.pasajeros && lead.pasajeros.length) ? `<br><small style="color:#16a34a;font-weight:700;">🪪 ${lead.pasajeros.length} pax registrados</small>` : '';
    const proposalSummary = lead.precio_total
      ? `<strong>${escapeHtml(lead.precio_total)}</strong><br><small>Anticipo: ${escapeHtml(lead.anticipo || '-')}</small>`
      : `<small style="color:#64748b;">Sin cotizar aún</small>`;

    return `
      <tr>
        <td>
          <strong>${fechaReg}</strong><br>
          <small style="color:#64748b">${lead.id}</small><br>
          <span class="origin-badge origin-${origen}">${origen}</span>
        </td>
        <td><strong>${escapeHtml(lead.nombre)}</strong><br><span>${escapeHtml(lead.telefono)}</span></td>
        <td><strong>${escapeHtml(lead.parque)}</strong><br><small>${escapeHtml(lead.servicio)}</small></td>
        <td>📅 ${escapeHtml(lead.fecha)}<br>👥 ${lead.adultos} ad, ${lead.ninos} ni${paxCount}</td>
        <td>${proposalSummary}</td>
        <td>
          <select onchange="changeStatus('${lead.id}', this.value)" class="status-select status-${lead.estatus}">
            <option value="Nuevo" ${lead.estatus === 'Nuevo' ? 'selected' : ''}>Nuevo</option>
            <option value="Cotizado" ${lead.estatus === 'Cotizado' ? 'selected' : ''}>Cotizado</option>
            <option value="Apartado" ${lead.estatus === 'Apartado' ? 'selected' : ''}>Apartado</option>
            <option value="Cerrado" ${lead.estatus === 'Cerrado' ? 'selected' : ''}>Cerrado</option>
          </select>
        </td>
        <td>
          <div class="actions-cell" style="flex-wrap:wrap;">
            <button type="button" onclick="openQuoteModal('${lead.id}')" class="btn-quote-mini" title="Armar propuesta">✏️ Cotizar</button>
            <button type="button" onclick="copyQuoteLink('${lead.id}')" class="btn-link-mini" title="Copiar link de cotización">🔗</button>
            ${cleanPhone ? `<a href="${waUrl}" target="_blank" class="btn-wa-mini" title="Enviar por WhatsApp">💬</a>` : ''}
            <button type="button" onclick="deleteLeadARCO('${lead.id}', '${escapeHtml(lead.nombre)}')" class="btn-del-mini" title="Eliminar (ARCO)">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openQuoteModal(id) {
  const lead = allLeads.find(l => l.id === id);
  if (!lead) return;

  document.getElementById('editLeadId').value = lead.id;
  document.getElementById('modalTitle').textContent = 'Propuesta: ' + lead.id;
  document.getElementById('modalClientInfo').innerHTML =
    `<strong>${escapeHtml(lead.nombre)}</strong> (${escapeHtml(lead.origen || 'Web')}) — ${escapeHtml(lead.parque)} | Fecha: ${escapeHtml(lead.fecha)} | ${lead.adultos} ad, ${lead.ninos} ni` +
    (lead.notas ? `<br><em>Notas: ${escapeHtml(lead.notas)}</em>` : '');

  document.getElementById('editPrecioTotal').value = lead.precio_total || '';
  document.getElementById('editAnticipo').value = lead.anticipo || '';
  document.getElementById('editVigencia').value = lead.vigencia || '';
  document.getElementById('editIncluye').value = lead.incluye || '';
  document.getElementById('copyFeedback').classList.add('hidden');

  const paxSection = document.getElementById('modalPassengersSection');
  const paxList = document.getElementById('modalPassengersList');
  if (lead.pasajeros && lead.pasajeros.length > 0) {
    paxList.innerHTML = lead.pasajeros.map((p, idx) =>
      `<div class="passenger-item"><strong>${idx + 1}. [${escapeHtml(p.tipo)}]</strong> ${escapeHtml(p.nombre)} — ${escapeHtml(p.edad)} años</div>`
    ).join('');
    paxSection.classList.remove('hidden');
  } else {
    paxSection.classList.add('hidden');
  }

  document.getElementById('quoteModal').classList.remove('hidden');
}

function closeQuoteModal() {
  document.getElementById('quoteModal').classList.add('hidden');
}

function setupQuoteEditorSubmit() {
  document.getElementById('quoteEditorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('editLeadId').value;
    const btn = document.getElementById('saveQuoteBtn');
    const feedback = document.getElementById('copyFeedback');

    const payload = {
      action: 'saveQuote',
      password: sessionPassword,
      id: id,
      estatus: 'Cotizado',
      precio_total: document.getElementById('editPrecioTotal').value.trim(),
      anticipo: document.getElementById('editAnticipo').value.trim(),
      vigencia: document.getElementById('editVigencia').value.trim(),
      incluye: document.getElementById('editIncluye').value.trim()
    };

    btn.disabled = true;
    btn.textContent = 'Guardando...';

    try {
      await fetch(getScriptUrl(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const lead = allLeads.find(l => l.id === id);
      if (lead) {
        lead.estatus = 'Cotizado';
        lead.precio_total = payload.precio_total;
        lead.anticipo = payload.anticipo;
        lead.vigencia = payload.vigencia;
        lead.incluye = payload.incluye;
      }

      updateStats();
      renderTable();
      feedback.textContent = '✅ Propuesta guardada en Google Sheets. Ya puedes copiar el link para enviarlo.';
      feedback.classList.remove('hidden');
    } catch (err) {
      alert('Error al guardar la propuesta.');
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 Guardar Propuesta y Marcar Cotizado';
    }
  });
}

function copyQuoteLink(id) {
  const url = getPublicQuoteUrl(id);
  navigator.clipboard.writeText(url).then(() => {
    alert('Link copiado al portapapeles:\n' + url);
  });
}

function copyQuoteLinkFromModal() {
  const id = document.getElementById('editLeadId').value;
  const url = getPublicQuoteUrl(id);
  navigator.clipboard.writeText(url).then(() => {
    const feedback = document.getElementById('copyFeedback');
    feedback.textContent = '🔗 Enlace copiado: ' + url;
    feedback.classList.remove('hidden');
  });
}

async function changeStatus(id, newStatus) {
  const lead = allLeads.find(l => l.id === id);
  if (lead) lead.estatus = newStatus;
  updateStats();
  renderTable();

  await fetch(getScriptUrl(), {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'updateStatus', password: sessionPassword, id: id, estatus: newStatus })
  });
}

async function deleteLeadARCO(id, nombre) {
  if (!confirm(`¿Eliminar permanentemente el registro de "${nombre}" (Derechos ARCO)?`)) return;
  allLeads = allLeads.filter(l => l.id !== id);
  updateStats();
  renderTable();

  await fetch(getScriptUrl(), {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'deleteLead', password: sessionPassword, id: id })
  });
}

function exportToCSV() {
  if (allLeads.length === 0) return alert('No hay leads para exportar.');
  const headers = ['ID', 'Fecha', 'Origen', 'Nombre', 'Telefono', 'Parque', 'Servicio', 'Fecha Tentativa', 'Adultos', 'Ninos', 'Precio Total', 'Anticipo', 'Estatus'];
  const rows = allLeads.map(l => [
    l.id, l.created_at, l.origen || 'Web', l.nombre, l.telefono, l.parque, l.servicio,
    l.fecha, l.adultos, l.ninos, l.precio_total, l.anticipo, l.estatus
  ].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(','));

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'MagicPass_Leads_' + new Date().toISOString().slice(0, 10) + '.csv';
  link.click();
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
