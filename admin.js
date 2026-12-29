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

    if (!ADMIN_CONFIG.scriptHost) {
      errEl.textContent = 'Configura primero scriptHost en admin.js';
      errEl.classList.remove('hidden');
      return;
    }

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
        errEl.textContent = data.error || 'Contraseña o código Authenticator incorrecto';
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
  document.getElementById('statusFilter').addEventListener('change', renderTable);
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
    const url = getScriptUrl() +
      '?password=' + encodeURIComponent(sessionPassword) +
      '&refresh=1';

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
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Error al cargar datos. Revisa tu conexión.</td></tr>';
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
  const statusFilter = document.getElementById('statusFilter').value;

  const filtered = allLeads.filter(l => {
    const matchesStatus = statusFilter === 'all' || l.estatus === statusFilter;
    const text = (l.nombre + ' ' + l.telefono + ' ' + l.parque + ' ' + l.servicio).toLowerCase();
    return matchesStatus && text.includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">No hay cotizaciones que coincidan con tu búsqueda.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(lead => {
    const fechaReg = lead.created_at ? new Date(lead.created_at).toLocaleDateString('es-MX') : '-';
    const cleanPhone = String(lead.telefono).replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? '521' + cleanPhone : cleanPhone;
    const waMsg = `¡Hola ${lead.nombre}! 👋 Te escribo de *MagicPass Travel* respecto a tu cotización para *${lead.parque}* (${lead.servicio}). ¿Tienes un momento para enviarte las opciones?`;
    const waUrl = 'https' + '://' + 'wa' + '.me/' + waPhone + '?text=' + encodeURIComponent(waMsg);

    return `
      <tr>
        <td><strong>${fechaReg}</strong><br><small style="color:#64748b">${lead.id}</small></td>
        <td><strong>${escapeHtml(lead.nombre)}</strong><br><span>${escapeHtml(lead.telefono)}</span></td>
        <td><strong>${escapeHtml(lead.parque)}</strong><br><small>${escapeHtml(lead.servicio)}</small></td>
        <td>📅 ${escapeHtml(lead.fecha)}<br>👥 ${lead.adultos} ad, ${lead.ninos} ni</td>
        <td style="max-width:200px;"><small>${escapeHtml(lead.notas || '—')}</small></td>
        <td>
          <select onchange="changeStatus('${lead.id}', this.value)" class="status-select status-${lead.estatus}">
            <option value="Nuevo" ${lead.estatus === 'Nuevo' ? 'selected' : ''}>Nuevo</option>
            <option value="Cotizado" ${lead.estatus === 'Cotizado' ? 'selected' : ''}>Cotizado</option>
            <option value="Apartado" ${lead.estatus === 'Apartado' ? 'selected' : ''}>Apartado</option>
            <option value="Cerrado" ${lead.estatus === 'Cerrado' ? 'selected' : ''}>Cerrado</option>
          </select>
        </td>
        <td>
          <div class="actions-cell">
            <a href="${waUrl}" target="_blank" class="btn-wa-mini" title="Seguimiento WhatsApp">💬 WhatsApp</a>
            <button type="button" onclick="deleteLeadARCO('${lead.id}', '${escapeHtml(lead.nombre)}')" class="btn-del-mini" title="Eliminar registro (ARCO)">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

async function changeStatus(id, newStatus) {
  const lead = allLeads.find(l => l.id === id);
  if (lead) lead.estatus = newStatus;
  updateStats();
  renderTable();

  try {
    await fetch(getScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'updateStatus',
        password: sessionPassword,
        id: id,
        estatus: newStatus
      })
    });
  } catch (err) {
    alert('No se pudo actualizar el estatus en Google Sheets.');
  }
}

async function deleteLeadARCO(id, nombre) {
  const ok = confirm(`¿Seguro que deseas ELIMINAR permanentemente el registro de "${nombre}"?\n\nEsta acción cumple con Derechos ARCO y no se puede deshacer.`);
  if (!ok) return;

  allLeads = allLeads.filter(l => l.id !== id);
  updateStats();
  renderTable();

  try {
    await fetch(getScriptUrl(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'deleteLead',
        password: sessionPassword,
        id: id
      })
    });
  } catch (err) {
    alert('Error al eliminar en Google Sheets.');
  }
}

function exportToCSV() {
  if (allLeads.length === 0) {
    alert('No hay leads para exportar.');
    return;
  }

  const headers = ['ID', 'Fecha Registro', 'Nombre', 'Telefono', 'Parque/Combo', 'Servicio', 'Fecha Tentativa', 'Adultos', 'Ninos', 'Notas', 'Privacidad', 'Estatus'];
  const rows = allLeads.map(l => [
    l.id, l.created_at, l.nombre, l.telefono, l.parque, l.servicio,
    l.fecha, l.adultos, l.ninos, l.notas, l.privacidad_aceptada, l.estatus
  ].map(val => '"' + String(val || '').replace(/"/g, '""') + '"').join(','));

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'MagicPass_Leads_' + new Date().toISOString().slice(0, 10) + '.csv';
  link.click();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
