/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
let inventario = [
  { id: 'eq-1', nombre:'Balón de Fútbol',      cat:'Balones',       total:25, disp:15, alq:8,  mant:2, precio:5000, estado:'Disponible' },
  { id: 'eq-2', nombre:'Balón de Básquet',     cat:'Balones',       total:15, disp:10, alq:5,  mant:0, precio:5000, estado:'Disponible' },
  { id: 'eq-3', nombre:'Raqueta de Tenis',     cat:'Raquetas',      total:20, disp:5,  alq:12, mant:3, precio:10000, estado:'Disponible' },
  { id: 'eq-4', nombre:'Red de Vóley',         cat:'Equipamiento',  total:4,  disp:1,  alq:2,  mant:1, precio:12000, estado:'Stock Bajo' },
  { id: 'eq-5', nombre:'Chaleco Deportivo',    cat:'Indumentaria',  total:40, disp:8, alq:24, mant:4, precio:3000, estado:'Disponible' },
  { id: 'eq-6', nombre:'Conos de Entrenamiento',cat:'Equipamiento', total:50, disp:12, alq:15, mant:0, precio:2000, estado:'Disponible' },
];

let tickets = [
  { id:'TKT-001', tipo:'Mantenimiento', titulo:'Balones de fútbol necesitan reemplazo', desc:'5 balones presentan desgaste excesivo y pérdida de presión', equipo:'Balón de Fútbol', prioridad:'Alta', estado:'Abierto', fecha:'2026-04-10' },
  { id:'TKT-002', tipo:'Compra',        titulo:'Comprar nuevas raquetas de tenis',       desc:'Stock bajo, necesitamos 10 raquetas adicionales para alta demanda', equipo:'Raqueta de Tenis', prioridad:'Media', estado:'En Progreso', fecha:'2026-04-11' },
];

/* ══════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════ */
function goToApp()     { window.location.href = 'dashboard.html'; }
function showLogin()   { window.location.href = 'login.html'; }
function showForgot()  { 
  window.location.hash = 'forgot'; 
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-forgot').classList.add('active');
}
function showCliente() { window.location.href = 'index.html'; }

function switchView(view) {
  document.querySelectorAll('.content-view').forEach(v => v.classList.remove('active'));
  const viewEl = document.getElementById('view-' + view);
  if (viewEl) viewEl.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = document.getElementById('nav-' + view);
  if (navEl) navEl.classList.add('active');
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.toggle('open');
}

function confirmLogout() {
  if (confirm('¿Cerrar sesión?')) showLogin();
}

/* ══════════════════════════════════════════
   AUTH (Solo en login.html)
══════════════════════════════════════════ */
function togglePass(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈'; }
  else { inp.type = 'password'; btn.textContent = '👁'; }
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  const btn   = document.getElementById('login-btn');

  if (!email || !email.includes('@')) {
    document.getElementById('login-email').classList.add('shake');
    setTimeout(() => document.getElementById('login-email').classList.remove('shake'), 400);
    showToast('Ingresa un correo válido', 'err'); return;
  }
  if (pass.length < 6) {
    document.getElementById('login-pass').classList.add('shake');
    setTimeout(() => document.getElementById('login-pass').classList.remove('shake'), 400);
    showToast('La contraseña debe tener al menos 6 caracteres', 'err'); return;
  }

  btn.textContent = 'Ingresando…'; btn.disabled = true;
  setTimeout(() => { goToApp(); }, 900);
}

function doSocialLogin(provider) {
  showToast(`Conectando con ${provider}…`, 'ok');
  setTimeout(() => { goToApp(); }, 1000);
}

function doForgot() {
  const email = document.getElementById('forgot-email').value.trim();
  if (!email || !email.includes('@')) {
    showToast('Ingresa un correo electrónico válido', 'err'); return;
  }
  showToast('✉ Enlace de recuperación enviado a ' + email, 'ok');
  setTimeout(() => { window.location.hash=''; window.location.reload(); }, 1800);
}

/* ══════════════════════════════════════════
   CALENDAR (DASHBOARD)
══════════════════════════════════════════ */
let calOffset = 0;
const HOURS = ['8:00','9:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'];
const CANCHAS_ADMIN = ['Cancha 1 – Fútbol','Cancha 2 – Básquet','Cancha 3 – Tenis','Cancha 4 – Vóley'];
const EVENTOS = [
  { cancha:0, hora:2, label:'Reservado\n2h',              cls:'ce-green' },
  { cancha:0, hora:8, label:'Reservado\n1h',              cls:'ce-green' },
  { cancha:1, hora:4, label:'Reservado\nClub Deportivo', cls:'ce-blue'  },
  { cancha:2, hora:7, label:'Mantenimiento',               cls:'ce-red'   },
  { cancha:3, hora:5, label:'Reservado\nAna López',        cls:'ce-green' },
];

function renderCalendar() {
  const table = document.getElementById('cal-table');
  if (!table) return; // Solo ejecutar si estamos en dashboard.html

  const now = new Date(2026, 3, 14); // Abril 14, 2026
  now.setDate(now.getDate() + calOffset);
  const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
  document.getElementById('cal-date-label').textContent = now.toLocaleDateString('es-PE', opts);

  let h = '<thead><tr><th></th>';
  HOURS.forEach(t => h += `<th>${t}</th>`);
  h += '</tr></thead><tbody>';

  CANCHAS_ADMIN.forEach((c, ci) => {
    h += `<tr><td>${c}</td>`;
    HOURS.forEach((_, hi) => {
      const ev = EVENTOS.find(e => e.cancha === ci && e.hora === hi);
      if (ev) {
        const lns = ev.label.split('\n');
        h += `<td><div class="cal-event ${ev.cls}">${lns[0]}${lns[1] ? '<br><small>'+lns[1]+'</small>' : ''}</div></td>`;
      } else { h += '<td></td>'; }
    });
    h += '</tr>';
  });
  h += '</tbody>';
  table.innerHTML = h;
}

function calNav(dir) {
  if (dir === 0) calOffset = 0;
  else calOffset += dir;
  renderCalendar();
}

/* ══════════════════════════════════════════
   INVENTARIO Y TICKETS (DASHBOARD)
══════════════════════════════════════════ */
function renderInventario(list) {
  const tbody = document.getElementById('inv-tbody');
  if (!tbody) return;
  list = list || inventario;
  
  tbody.innerHTML = list.map(i => `
    <tr>
      <td>${i.nombre}</td>
      <td><span class="badge badge-gray">${i.cat}</span></td>
      <td>${i.total}</td>
      <td class="num-green">${i.disp}</td>
      <td class="num-blue">${i.alq}</td>
      <td class="num-orange">${i.mant}</td>
      <td>$ ${i.precio.toLocaleString()}</td>
      <td>${estadoBadge(i.estado)}</td>
    </tr>`).join('');
  updateInvStats();
}

function estadoBadge(e) {
  if (e === 'Disponible') return `<span class="badge badge-green">${e}</span>`;
  if (e === 'Stock Bajo') return `<span class="badge badge-orange">${e}</span>`;
  return `<span class="badge badge-red">${e}</span>`;
}

function updateInvStats() {
  if (!document.getElementById('inv-total')) return;
  document.getElementById('inv-total').textContent = inventario.reduce((a,i) => a + i.total, 0);
  document.getElementById('inv-disp').textContent  = inventario.reduce((a,i) => a + i.disp,  0);
  document.getElementById('inv-alq').textContent   = inventario.reduce((a,i) => a + i.alq,   0);
  document.getElementById('inv-mant').textContent  = inventario.reduce((a,i) => a + i.mant,  0);
}

function filterInventario() {
  const el = document.getElementById('inv-search');
  if (!el) return;
  const q = el.value.toLowerCase();
  renderInventario(inventario.filter(i => i.nombre.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q)));
}

function saveArticulo() {
  const nombre = document.getElementById('art-nombre').value.trim();
  const cat    = document.getElementById('art-cat').value;
  const stock  = parseInt(document.getElementById('art-stock').value) || 0;
  const precio = parseFloat(document.getElementById('art-precio').value) || 0;
  if (!nombre) { showToast('Ingresa el nombre del artículo', 'err'); return; }
  inventario.push({ id:'eq-'+Date.now(), nombre, cat, total: stock, disp: stock, alq: 0, mant: 0, precio, estado: stock <= 3 ? 'Stock Bajo' : 'Disponible' });
  renderInventario(); showToast('Artículo añadido', 'ok'); closeModal('modal-articulo');
}

const prioColor = { Urgente:'badge-red', Alta:'badge-orange', Media:'badge-blue', Baja:'badge-gray' };
const tipoIcon = { Mantenimiento:'🔧', Compra:'🛒', Reparación:'⚠️', Problema:'💬' };

function renderTickets(list) {
  const tbody = document.getElementById('tkt-tbody');
  if (!tbody) return;
  list = list || tickets;
  tbody.innerHTML = list.map(t => `
    <tr class="ticket-row" onclick="showToast('Ticket ${t.id}: ${t.titulo}', 'ok')">
      <td><span class="badge badge-gray">${t.id}</span></td>
      <td>${tipoIcon[t.tipo] || ''} ${t.tipo}</td>
      <td>
        <div style="font-weight:600;font-size:13px">${t.titulo}</div>
        <div style="font-size:11px;color:var(--text2);margin-top:3px">${t.desc}</div>
      </td>
      <td>${t.equipo}</td>
      <td><span class="badge ${prioColor[t.prioridad] || 'badge-gray'}">${t.prioridad}</span></td>
      <td><span class="badge ${t.estado === 'En Progreso' ? 'badge-green' : t.estado === 'Abierto' ? 'badge-blue' : 'badge-gray'}">${t.estado}</span></td>
      <td style="color:var(--text2)">${t.fecha}</td>
    </tr>`).join('');
}

function filterTickets() {
  if (!document.getElementById('tkt-search')) return;
  const q  = document.getElementById('tkt-search').value.toLowerCase();
  const st = document.getElementById('tkt-filter-status').value;
  const pr = document.getElementById('tkt-filter-priority').value;
  renderTickets(tickets.filter(t =>
    (!q  || t.id.toLowerCase().includes(q) || t.titulo.toLowerCase().includes(q) || t.equipo.toLowerCase().includes(q)) &&
    (!st || t.estado === st) && (!pr || t.prioridad === pr)
  ));
}

function saveTicket() {
  const titulo = document.getElementById('tkt-titulo').value.trim();
  if (!titulo) { showToast('Ingresa el título del ticket', 'err'); return; }
  const id = 'TKT-' + String(tickets.length + 1).padStart(3, '0');
  tickets.unshift({ id, tipo: document.getElementById('tkt-tipo').value, titulo, desc: document.getElementById('tkt-desc').value.trim(), equipo: document.getElementById('tkt-equipo').value.trim(), prioridad: document.getElementById('tkt-prio').value, estado: 'Abierto', fecha: new Date().toISOString().split('T')[0] });
  renderTickets(); closeModal('modal-ticket'); showToast('Ticket creado', 'ok');
}

function renderMiniChart() {
  const wrap = document.getElementById('mini-chart');
  if (!wrap) return;
  const vals = [280, 340, 210, 430, 390, 500, 460, 320, 480, 550, 410, 380, 620, 540];
  const max  = Math.max(...vals);
  wrap.innerHTML = vals.map(v => `<div class="mini-bar" style="height:${Math.round(v/max*100)}%" title="S/${v}"></div>`).join('');
}

/* ══════════════════════════════════════════
   MODALS Y TOASTS
══════════════════════════════════════════ */
function openModal(id)  { document.getElementById(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
function closeModal(id) { document.getElementById(id).classList.remove('open'); document.body.style.overflow = ''; }
document.querySelectorAll('.modal-overlay').forEach(el => { el.addEventListener('click', e => { if (e.target === el) closeModal(el.id); }); });
function saveReserva() { closeModal('modal-reserva'); showToast('Reserva guardada', 'ok'); }

let toastTimer;
function showToast(msg, type) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg; el.className = 'show ' + (type || '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 3000);
}

/* ══════════════════════════════════════════
   VISTA CLIENTE (INDEX.HTML)
══════════════════════════════════════════ */
let clientState = { canchaId: null, dateIndex: 2, hora: '11:00', duracion: 1, equipos: [] };
const CANCHA_DATA = [
  { id: 0, name: 'Cancha 1', sport: 'Fútbol', price: 50000 }, { id: 1, name: 'Cancha 2', sport: 'Básquet', price: 45000 },
  { id: 2, name: 'Cancha 3', sport: 'Tenis', price: 40000 }, { id: 3, name: 'Cancha 4', sport: 'Vóley', price: 35000 }
];
const DATE_DATA = [
  { dayName: 'DOM', dayNum: 12 }, { dayName: 'LUN', dayNum: 13 }, { dayName: 'MAR', dayNum: 14 },
  { dayName: 'MIÉ', dayNum: 15 }, { dayName: 'JUE', dayNum: 16 }, { dayName: 'VIE', dayNum: 17 }, { dayName: 'SÁB', dayNum: 18 }
];

function initClientView() {
  if (!document.getElementById('client-canchas')) return; // solo index.html
  renderClientCanchas(); renderClientDates(); renderClientEquipments();
  clientState.canchaId = 0; clientState.dateIndex = 2; updateClientSummary();
}

function renderClientCanchas() {
  document.getElementById('client-canchas').innerHTML = CANCHA_DATA.map(c => `
    <div class="cancha-card ${clientState.canchaId === c.id ? 'selected' : ''}" onclick="selectCancha(${c.id})">
      <div><div class="cancha-name">${c.name} <span>📍</span></div><div class="cancha-sport">${c.sport}</div></div>
      <div class="cancha-price">$ ${c.price.toLocaleString()} <span>/ hora</span></div>
    </div>
  `).join('');
}
function selectCancha(id) { clientState.canchaId = id; renderClientCanchas(); updateClientSummary(); }
function renderClientDates() {
  document.getElementById('client-dates').innerHTML = DATE_DATA.map((d, i) => `
    <div class="date-box ${clientState.dateIndex === i ? 'selected' : ''}" onclick="selectDate(${i})"><div class="date-dayName">${d.dayName}</div><div class="date-dayNum">${d.dayNum}</div></div>
  `).join('');
}
function selectDate(i) { clientState.dateIndex = i; renderClientDates(); updateClientSummary(); }
function setDuration(h) {
  clientState.duracion = h;
  document.querySelectorAll('.dur-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById(`btn-dur-${h}`).classList.add('selected');
  updateClientSummary();
}
function renderClientEquipments() {
  const eqList = document.getElementById('client-eqs');
  if(!eqList) return;
  const validEqs = inventario.filter(i => ['eq-1','eq-2','eq-5','eq-6','eq-4'].includes(i.id));
  eqList.innerHTML = validEqs.map(eq => `
    <label class="eq-item">
      <input type="checkbox" onchange="toggleClientEq('${eq.id}', this.checked)" ${clientState.equipos.includes(eq.id) ? 'checked' : ''} />
      <div class="eq-info"><div class="eq-name">${eq.nombre}</div><div class="eq-disp">Disponibles: ${eq.disp}</div></div>
      <div class="eq-price">$ ${eq.precio.toLocaleString()} <span>/ hora</span></div>
    </label>
  `).join('');
}
function toggleClientEq(id, checked) {
  if (checked) { if (!clientState.equipos.includes(id)) clientState.equipos.push(id); }
  else clientState.equipos = clientState.equipos.filter(e => e !== id);
  updateClientSummary();
}
function updateClientSummary() {
  const c = CANCHA_DATA.find(x => x.id === clientState.canchaId);
  if (!c || !document.getElementById('sum-cancha-name')) return;
  document.getElementById('sum-cancha-name').textContent = c.name;
  document.getElementById('sum-cancha-sport').textContent = c.sport;
  document.getElementById('sum-date').innerHTML = `📅 martes, ${DATE_DATA[clientState.dateIndex].dayNum} de abril de 2026<br>🕒 ${clientState.hora} - ${clientState.duracion}h`;

  let canchaTotal = c.price * clientState.duracion;
  let linesHtml = `<div class="desglose-row"><span>Cancha (${clientState.duracion}h)</span><span>$ ${canchaTotal.toLocaleString()}</span></div>`;
  let eqTotal = 0;
  clientState.equipos.forEach(eqId => {
    const eq = inventario.find(i => i.id === eqId);
    if(eq) {
      const eqRowTotal = eq.precio * clientState.duracion;
      eqTotal += eqRowTotal;
      linesHtml += `<div class="desglose-row"><span>${eq.nombre} (${clientState.duracion}h)</span><span>$ ${eqRowTotal.toLocaleString()}</span></div>`;
    }
  });

  document.getElementById('sum-desglose').innerHTML = linesHtml;
  document.getElementById('sum-total-val').textContent = `$ ${(canchaTotal + eqTotal).toLocaleString()}`;
}
function confirmClientReserva() {
  showToast('✅ ¡Reserva confirmada con éxito!', 'ok');
  setTimeout(() => { clientState.equipos = []; clientState.duracion = 1; setDuration(1); renderClientEquipments(); updateClientSummary(); }, 1500);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && window.location.pathname.includes('login.html')) doLogin();
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
});

/* INIT GLOBAL DEPENDIENDO DEL HTML ACTUAL */
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.hash === '#forgot' && document.getElementById('page-forgot')) {
    document.getElementById('page-login').classList.remove('active');
    document.getElementById('page-forgot').classList.add('active');
  }

  // Dashboard init
  if (document.getElementById('cal-table')) { renderCalendar(); renderInventario(); renderTickets(); renderMiniChart(); }
  
  // Cliente init
  if (document.getElementById('client-canchas')) { initClientView(); }
});
