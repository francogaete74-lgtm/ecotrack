
/* =====================================================
   ECOTRACK - PANEL MUNICIPAL
   Supabase + Gestión Municipal
===================================================== */

// ========== SUPABASE ==========

const SUPABASE_URL = "https://kpabrnotrbhvsxhnidlj.supabase.co";
const SUPABASE_KEY = "sb_publishable_UEZdkAfWpfJGNYYaFzay1A_O1sg-MNz";

const ecoMunicipalDB = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ========== WHATSAPP MUNICIPAL ==========

const MUNICIPAL_WHATSAPP = "56937148374";

// ========== INITIAL DATA ==========

const INITIAL_USERS = [
    {
        id: 'u1',
        username: 'User01',
        password: 'C123456',
        role: 'Administrador Municipal',
        whatsapp: '+56936789552',
        receiveAlerts: true,
        activo: true
    },
    {
        id: 'u2',
        username: 'User02',
        password: 'C123456',
        role: 'Supervisor Municipal',
        whatsapp: '+56912345678',
        receiveAlerts: false,
        activo: true
    }
];

const INITIAL_COLLECTORS = [
    {
        id: 'c1',
        name: 'Juan Pérez',
        rut: '12.345.678-9',
        address: 'Llay-Llay Centro',
        whatsapp: '+56956887839',
        autoAlerts: true,
        activo: true
    },
    {
        id: 'c2',
        name: 'María González',
        rut: '15.555.444-2',
        address: 'Sector Las Palmas',
        whatsapp: '+56912986574',
        autoAlerts: true,
        activo: true
    },
    {
        id: 'c3',
        name: 'Carlos Soto',
        rut: '16.777.888-3',
        address: 'Sector Norte',
        whatsapp: '+56936985654',
        autoAlerts: false,
        activo: true
    }
];

// ========== STORAGE HELPERS ==========

function getData(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error leyendo almacenamiento:', error);
        return null;
    }
}

function setData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function initStorage() {
    let users = getData('ecotrack_users');

    if (!Array.isArray(users)) {
        users = [...INITIAL_USERS];
    }

    INITIAL_USERS.forEach(defaultUser => {
        if (!users.some(u =>
            String(u.username || '').trim().toLowerCase() ===
            defaultUser.username.toLowerCase()
        )) {
            users.push(defaultUser);
        }
    });

    setData('ecotrack_users', users);

    if (!Array.isArray(getData('ecotrack_collectors'))) {
        setData('ecotrack_collectors', INITIAL_COLLECTORS);
    }

    if (!Array.isArray(getData('ecotrack_alerts'))) {
        setData('ecotrack_alerts', []);
    }
}

// ========== AUTH ==========

function isLoggedIn() {
    return !!sessionStorage.getItem('ecotrack_session');
}

function getCurrentUser() {
    const session = sessionStorage.getItem('ecotrack_session');

    if (!session) return null;

    const users = getData('ecotrack_users') || [];

    return users.find(u =>
        String(u.username || '').trim().toLowerCase() ===
        String(session).trim().toLowerCase() &&
        u.activo !== false
    ) || null;
}

function login(username, password) {
    const users = getData('ecotrack_users') || [];

    const user = users.find(u =>
        String(u.username || '').trim().toLowerCase() ===
        String(username || '').trim().toLowerCase() &&
        String(u.password || '') === String(password || '') &&
        u.activo !== false
    );

    if (user) {
        sessionStorage.setItem('ecotrack_session', user.username);
        return true;
    }

    return false;
}

function logout() {
    sessionStorage.removeItem('ecotrack_session');
    window.location.href = 'index.html';
}

// ========== UTILITIES ==========

function generateId(prefix) {
    return prefix + '_' +
        Date.now().toString(36) +
        Math.random().toString(36).substr(2, 5);
}

function formatDateTime(date = new Date()) {
    return date.toLocaleString('es-CL', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
}

function getFillColor(level, status) {
    if (status === 'Desconectado') return 'gray';
    if (level >= 80) return 'red';
    if (level >= 60) return 'yellow';
    return 'green';
}

function getStatusClass(status) {
    if (status === 'Lleno') return 'lleno';
    if (status === 'Desconectado') return 'desconectado';
    return 'normal';
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');

    if (!toast) return;

    toast.textContent = message;
    toast.className = 'toast show ' + type;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

function openModal(id) {
    document.getElementById(id)?.classList.add('show');
}

function closeModal(id) {
    document.getElementById(id)?.classList.remove('show');
}

// ========== ALERTS ==========

function getAlerts() {
    return getData('ecotrack_alerts') || [];
}

function addAlert(message, containerId) {
    const alerts = getAlerts();

    const newAlert = {
        id: generateId('alert'),
        message,
        containerId,
        time: formatDateTime(),
        read: false
    };

    alerts.unshift(newAlert);

    setData('ecotrack_alerts', alerts);
    updateNotificationUI();

    return newAlert;
}

function markAlertRead(id) {
    const alerts = getAlerts();
    const alert = alerts.find(a => a.id === id);

    if (alert) {
        alert.read = true;
        setData('ecotrack_alerts', alerts);
        updateNotificationUI();
    }
}

function deleteAlert(id) {
    const alerts = getAlerts().filter(a => a.id !== id);

    setData('ecotrack_alerts', alerts);
    updateNotificationUI();
}

function getUnreadCount() {
    return getAlerts().filter(a => !a.read).length;
}

function updateNotificationUI() {
    const badge = document.getElementById('notificationBadge');
    const list = document.getElementById('notificationList');

    if (!badge || !list) return;

    const alerts = getAlerts();
    const unread = getUnreadCount();

    if (unread > 0) {
        badge.textContent = unread > 9 ? '9+' : unread;
        badge.classList.add('show');
    } else {
        badge.classList.remove('show');
    }

    if (alerts.length === 0) {
        list.innerHTML =
            '<div class="notification-empty">No hay notificaciones</div>';
        return;
    }

    list.innerHTML = alerts.map(a => `
        <div class="notification-item ${a.read ? '' : 'unread'}">
            <div class="notification-icon">!</div>

            <div class="notification-content">
                <p>${a.message}</p>
                <span class="time">${a.time}</span>
            </div>

            <div class="notification-actions">
                ${!a.read ? `
                    <button onclick="markAlertRead('${a.id}')"
                        title="Marcar como leída">✓</button>
                ` : ''}

                <button onclick="deleteAlert('${a.id}')"
                    title="Eliminar">✕</button>
            </div>
        </div>
    `).join('');
}

// ========== SUPABASE CONTAINERS ==========

let containersLoaded = false;
let previousContainerLevels = {};

async function renderContainers() {
    const grid = document.getElementById('containersGrid');

    if (!grid) return;

    grid.innerHTML = '<p class="text-muted">Cargando contenedores...</p>';

    const { data, error } = await ecoMunicipalDB
        .from('contenedores')
        .select('*')
        .order('id');

    if (error) {
        console.error('Error Supabase:', error);

        grid.innerHTML = `
            <div class="service-card">
                <h3>Error de conexión</h3>
                <p>No se pudieron cargar los contenedores.</p>
                <p>${error.message}</p>
                <button class="btn btn-primary"
                    onclick="renderContainers()">Reintentar</button>
            </div>
        `;
        return;
    }

    if (!data || data.length === 0) {
        grid.innerHTML = '<p>No hay contenedores registrados.</p>';
        return;
    }

    const containers = data.map(c => {
        const level = Math.max(
            0,
            Math.min(100, Number(c.nivel_llenado) || 0)
        );

        return {
            id: c.id,
            name: c.nombre || 'Contenedor',
            type: c.tipo || 'Sin especificar',
            location: c.ubicacion || 'Sin ubicación',
            level,
            status: c.estado || (level >= 75 ? 'Lleno' : 'Normal'),
            lastUpdate: c.actualizado
                ? new Date(c.actualizado).toLocaleString('es-CL')
                : 'Sin información'
        };
    });

    containers.forEach(c => {
        const oldLevel = previousContainerLevels[c.id];

        if (
            containersLoaded &&
            oldLevel !== undefined &&
            oldLevel < 75 &&
            c.level >= 75 &&
            c.status !== 'Desconectado'
        ) {
            addAlert(
                `El contenedor ${c.id} alcanzó ${c.level}% de capacidad.`,
                c.id
            );
        }

        previousContainerLevels[c.id] = c.level;
    });

    containersLoaded = true;

    grid.innerHTML = containers.map(c => {
        const color = getFillColor(c.level, c.status);
        const statusClass = getStatusClass(c.status);

        return `
            <div class="container-card">

                <div class="container-card-header">
                    <span class="container-id">${c.id}</span>
                    <span class="container-type">${c.type}</span>
                </div>

                <div class="container-card-body">

                    <h3>${c.name}</h3>

                    <div class="container-location">
                        ${c.location}
                    </div>

                    <div class="fill-section">
                        <div class="fill-label">
                            <span>Nivel de llenado</span>
                            <strong>${c.level}%</strong>
                        </div>

                        <div class="fill-bar">
                            <div class="fill-progress ${color}"
                                style="width:${c.level}%">
                            </div>
                        </div>
                    </div>

                    <div class="container-meta">
                        <span class="status-badge ${statusClass}">
                            ${c.status}
                        </span>

                        <span>${c.lastUpdate}</span>
                    </div>

                </div>

                <div class="container-card-footer">
                    <button class="btn btn-primary btn-sm"
                        style="width:100%"
                        onclick="notifyCollector('${c.id}')"
                        ${c.status === 'Desconectado' ? 'disabled' : ''}>
                        Notificar Municipalidad
                    </button>
                </div>

            </div>
        `;
    }).join('');
}

// ========== TEST ALERT ==========

function generateTestAlert() {
    const grid = document.getElementById('containersGrid');

    if (!grid) return;

    const cards = grid.querySelectorAll('.container-card');

    if (!cards.length) {
        showToast('No hay contenedores disponibles', 'error');
        return;
    }

    const firstId = cards[0].querySelector('.container-id')?.textContent;

    addAlert(
        `Alerta de prueba para el contenedor ${firstId}.`,
        firstId
    );

    showToast('Alerta de prueba generada');
}

// ========== WHATSAPP MUNICIPAL ==========

function notifyCollector(containerId) {

    const phone = MUNICIPAL_WHATSAPP;

    const cards = [...document.querySelectorAll('.container-card')];

    const card = cards.find(el =>
        el.querySelector('.container-id')?.textContent.trim() ===
        String(containerId)
    );

    if (!card) {
        showToast('No se encontró el contenedor', 'error');
        return;
    }

    const name =
        card.querySelector('h3')?.textContent.trim() || 'Contenedor';

    const location =
        card.querySelector('.container-location')?.textContent.trim() ||
        'Sin ubicación';

    const level =
        card.querySelector('.fill-label strong')?.textContent.trim() ||
        'Sin información';

    const message =
        `🚨 ALERTA ECOTRACK\n\n` +
        `Contenedor: ${name}\n` +
        `Código: ${containerId}\n` +
        `Ubicación: ${location}\n` +
        `Nivel de llenado: ${level}\n\n` +
        `Se requiere revisar y gestionar su recolección.\n\n` +
        `Sistema EcoTrack - Municipalidad de Llay-Llay.`;

    const url =
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    const whatsappWindow = window.open(url, '_blank');

    if (!whatsappWindow) {
        showToast(
            'El navegador bloqueó WhatsApp. Permite las ventanas emergentes.',
            'error'
        );
        return;
    }

    addAlert(
        `Se preparó una notificación municipal para el contenedor ${containerId}.`,
        containerId
    );

    showToast('Abriendo WhatsApp');
}

// ========== COLLECTORS ==========

function renderCollectors() {
    const tbody = document.getElementById('collectorsTableBody');

    if (!tbody) return;

    const collectors = getData('ecotrack_collectors') || [];

    if (collectors.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    No hay recolectores registrados
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = collectors.map(c => {
        const isActive = c.activo !== false;

        return `
            <tr style="${!isActive ? 'opacity:0.65;' : ''}">
                <td><strong>${c.name}</strong></td>
                <td>${c.rut}</td>
                <td>${c.address || '—'}</td>
                <td>${c.whatsapp}</td>
                <td>
                    <span class="${c.autoAlerts ? 'badge-yes' : 'badge-no'}">
                        ${c.autoAlerts ? 'Sí' : 'No'}
                    </span>
                </td>
                <td>
                    <span class="${isActive ? 'badge-yes' : 'badge-no'}">
                        ${isActive ? 'Activo' : 'Deshabilitado'}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn btn-secondary btn-sm"
                        onclick="editCollector('${c.id}')">
                        Editar
                    </button>

                    <button class="btn ${c.autoAlerts ? 'btn-warning' : 'btn-success'} btn-sm"
                        onclick="toggleAutoAlert('${c.id}')"
                        ${!isActive ? 'disabled' : ''}>
                        ${c.autoAlerts ? 'Desactivar Auto' : 'Activar Auto'}
                    </button>

                    <button class="btn ${isActive ? 'btn-danger' : 'btn-success'} btn-sm"
                        onclick="toggleCollectorActive('${c.id}')">
                        ${isActive ? 'Deshabilitar' : 'Habilitar'}
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function openAddCollectorModal() {
    document.getElementById('collectorModalTitle').textContent =
        'Agregar Recolector';

    document.getElementById('collectorForm').reset();
    document.getElementById('collectorId').value = '';

    openModal('collectorModal');
}

function editCollector(id) {
    const collectors = getData('ecotrack_collectors') || [];
    const c = collectors.find(x => x.id === id);

    if (!c) return;

    document.getElementById('collectorModalTitle').textContent =
        'Editar Recolector';

    document.getElementById('collectorId').value = c.id;
    document.getElementById('collectorName').value = c.name;
    document.getElementById('collectorRut').value = c.rut;
    document.getElementById('collectorAddress').value = c.address || '';
    document.getElementById('collectorWhatsapp').value = c.whatsapp;
    document.getElementById('collectorAuto').checked = c.autoAlerts;

    openModal('collectorModal');
}

function saveCollector(e) {
    e.preventDefault();

    const id = document.getElementById('collectorId').value;
    const name = document.getElementById('collectorName').value.trim();
    const rut = document.getElementById('collectorRut').value.trim();
    const address = document.getElementById('collectorAddress').value.trim();
    const whatsapp = document.getElementById('collectorWhatsapp').value.trim();
    const autoAlerts = document.getElementById('collectorAuto').checked;

    if (!name || !rut || !whatsapp) {
        showToast('Complete los campos obligatorios', 'error');
        return;
    }

    const collectors = getData('ecotrack_collectors') || [];

    if (id) {
        const idx = collectors.findIndex(c => c.id === id);

        if (idx !== -1) {
            collectors[idx] = {
                ...collectors[idx],
                name,
                rut,
                address,
                whatsapp,
                autoAlerts
            };
        }
    } else {
        collectors.push({
            id: generateId('c'),
            name,
            rut,
            address,
            whatsapp,
            autoAlerts,
            activo: true
        });
    }

    setData('ecotrack_collectors', collectors);

    closeModal('collectorModal');
    renderCollectors();

    showToast(id ? 'Recolector actualizado' : 'Recolector agregado');
}

function toggleCollectorActive(id) {
    const collectors = getData('ecotrack_collectors') || [];
    const c = collectors.find(x => x.id === id);

    if (!c) return;

    const currentlyActive = c.activo !== false;
    const action = currentlyActive ? 'deshabilitar' : 'habilitar';

    if (!confirm(`¿Seguro que desea ${action} a este recolector?`)) {
        return;
    }

    c.activo = !currentlyActive;

    setData('ecotrack_collectors', collectors);
    renderCollectors();

    showToast(currentlyActive
        ? 'Recolector deshabilitado'
        : 'Recolector habilitado'
    );
}

function toggleAutoAlert(id) {
    const collectors = getData('ecotrack_collectors') || [];
    const c = collectors.find(x => x.id === id);

    if (!c) return;

    c.autoAlerts = !c.autoAlerts;

    setData('ecotrack_collectors', collectors);
    renderCollectors();

    showToast(c.autoAlerts
        ? 'Alertas automáticas activadas'
        : 'Alertas automáticas desactivadas'
    );
}

// ========== USERS ==========

function renderUsers() {
    const tbody = document.getElementById('usersTableBody');

    if (!tbody) return;

    const users = getData('ecotrack_users') || [];
    const current = getCurrentUser();

    tbody.innerHTML = users.map(u => {
        const isActive = u.activo !== false;

        return `
            <tr style="${!isActive ? 'opacity:0.65;' : ''}">
                <td><strong>${u.username}</strong></td>
                <td>${u.role}</td>
                <td>${u.whatsapp || '—'}</td>
                <td>
                    <span class="${u.receiveAlerts ? 'badge-yes' : 'badge-no'}">
                        ${u.receiveAlerts ? 'Sí' : 'No'}
                    </span>
                </td>
                <td>
                    <span class="${isActive ? 'badge-yes' : 'badge-no'}">
                        ${isActive ? 'Activo' : 'Deshabilitado'}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn btn-secondary btn-sm"
                        onclick="editUser('${u.id}')">
                        Editar
                    </button>

                    ${u.username !== current?.username ? `
                        <button class="btn ${isActive ? 'btn-danger' : 'btn-success'} btn-sm"
                            onclick="toggleUserActive('${u.id}')">
                            ${isActive ? 'Deshabilitar' : 'Habilitar'}
                        </button>
                    ` : '<span class="text-muted">(tú)</span>'}
                </td>
            </tr>
        `;
    }).join('');
}

function openAddUserModal() {
    document.getElementById('userModalTitle').textContent =
        'Agregar Usuario';

    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('userPassword').required = true;

    openModal('userModal');
}

function editUser(id) {
    const users = getData('ecotrack_users') || [];
    const u = users.find(x => x.id === id);

    if (!u) return;

    document.getElementById('userModalTitle').textContent =
        'Editar Usuario';

    document.getElementById('userId').value = u.id;
    document.getElementById('userUsername').value = u.username;
    document.getElementById('userPassword').value = '';
    document.getElementById('userPassword').required = false;
    document.getElementById('userRole').value = u.role;
    document.getElementById('userWhatsapp').value = u.whatsapp || '';
    document.getElementById('userReceiveAlerts').checked =
        !!u.receiveAlerts;

    openModal('userModal');
}

function saveUser(e) {
    e.preventDefault();

    const id = document.getElementById('userId').value;
    const username = document.getElementById('userUsername').value.trim();
    const password = document.getElementById('userPassword').value;
    const role = document.getElementById('userRole').value.trim();
    const whatsapp = document.getElementById('userWhatsapp').value.trim();
    const receiveAlerts =
        document.getElementById('userReceiveAlerts').checked;

    if (!username || !role) {
        showToast('Complete los campos obligatorios', 'error');
        return;
    }

    const users = getData('ecotrack_users') || [];

    const exists = users.find(u =>
        u.username.toLowerCase() === username.toLowerCase() &&
        u.id !== id
    );

    if (exists) {
        showToast('El nombre de usuario ya existe', 'error');
        return;
    }

    if (id) {
        const idx = users.findIndex(u => u.id === id);

        if (idx !== -1) {
            users[idx] = {
                ...users[idx],
                username,
                role,
                whatsapp,
                receiveAlerts
            };

            if (password) {
                users[idx].password = password;
            }
        }
    } else {
        if (!password) {
            showToast('La contraseña es obligatoria', 'error');
            return;
        }

        users.push({
            id: generateId('u'),
            username,
            password,
            role,
            whatsapp,
            receiveAlerts,
            activo: true
        });
    }

    setData('ecotrack_users', users);

    closeModal('userModal');
    renderUsers();

    showToast(id ? 'Usuario actualizado' : 'Usuario creado');
}

function toggleUserActive(id) {
    const users = getData('ecotrack_users') || [];
    const u = users.find(x => x.id === id);

    if (!u) return;

    const current = getCurrentUser();

    if (u.username === current?.username) {
        showToast('No puedes deshabilitar tu propio usuario', 'error');
        return;
    }

    const currentlyActive = u.activo !== false;
    const action = currentlyActive ? 'deshabilitar' : 'habilitar';

    if (!confirm(`¿Seguro que desea ${action} a este usuario?`)) {
        return;
    }

    u.activo = !currentlyActive;

    setData('ecotrack_users', users);
    renderUsers();

    showToast(currentlyActive
        ? 'Usuario deshabilitado'
        : 'Usuario habilitado'
    );
}

// ========== SERVICE FORM ==========

function submitServiceForm(e) {
    e.preventDefault();

    const name = document.getElementById('serviceName').value.trim();
    const email = document.getElementById('serviceEmail').value.trim();
    const message = document.getElementById('serviceMessage').value.trim();

    if (!name || !email || !message) {
        showToast('Complete todos los campos', 'error');
        return;
    }

    const subject = encodeURIComponent('Solicitud de soporte EcoTrack');
    const body = encodeURIComponent(
        `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`
    );

    window.location.href =
        `mailto:GlobalTech@gmail.com?subject=${subject}&body=${body}`;

    document.getElementById('serviceForm').reset();
}

// ========== NAVIGATION ==========

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s =>
        s.classList.remove('active')
    );

    document.querySelectorAll('.nav-item').forEach(n =>
        n.classList.remove('active')
    );

    const section = document.getElementById(sectionId);

    if (section) section.classList.add('active');

    const navItem = document.querySelector(
        `.nav-item[data-section="${sectionId}"]`
    );

    if (navItem) navItem.classList.add('active');

    const titles = {
        'section-inicio': 'Inicio - Contenedores',
        'section-recolectores': 'Recolectores',
        'section-servicio': 'Servicio Técnico',
        'section-perfil': 'Perfil de Usuarios'
    };

    const titleEl = document.getElementById('pageTitle');

    if (titleEl) {
        titleEl.textContent = titles[sectionId] || 'EcoTrack';
    }

    if (sectionId === 'section-inicio') renderContainers();
    if (sectionId === 'section-recolectores') renderCollectors();
    if (sectionId === 'section-perfil') renderUsers();
}

// ========== CLOCK ==========

function updateClock() {
    const el = document.getElementById('currentTime');

    if (!el) return;

    el.textContent = new Date().toLocaleString('es-CL', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ========== INIT APP ==========

function initApp() {
    initStorage();

    if (!isLoggedIn()) {
        window.location.href = 'index.html';
        return;
    }

    const user = getCurrentUser();

    if (!user) {
        sessionStorage.removeItem('ecotrack_session');
        window.location.href = 'index.html';
        return;
    }

    const nameEl = document.getElementById('userName');
    const avatarEl = document.getElementById('userAvatar');

    if (nameEl) nameEl.textContent = user.username;

    if (avatarEl) {
        avatarEl.textContent = user.username.charAt(0).toUpperCase();
    }

    // Navegación
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
        item.addEventListener('click', () => {
            showSection(item.dataset.section);

            document.querySelector('.sidebar')?.classList.remove('open');
        });
    });

    // Cerrar sesión
    document.getElementById('btnLogout')
        ?.addEventListener('click', logout);

    // Notificaciones
    document.getElementById('notificationBtn')
        ?.addEventListener('click', e => {
            e.stopPropagation();

            document.getElementById('notificationDropdown')
                ?.classList.toggle('show');
        });

    document.getElementById('notificationDropdown')
        ?.addEventListener('click', e => e.stopPropagation());

    document.addEventListener('click', () => {
        document.getElementById('notificationDropdown')
            ?.classList.remove('show');
    });

    // Menú móvil
    document.getElementById('menuToggle')
        ?.addEventListener('click', () => {
            document.querySelector('.sidebar')?.classList.toggle('open');
        });

    // Formularios
    document.getElementById('collectorForm')
        ?.addEventListener('submit', saveCollector);

    document.getElementById('userForm')
        ?.addEventListener('submit', saveUser);

    document.getElementById('serviceForm')
        ?.addEventListener('submit', submitServiceForm);

    // Botón de prueba
    document.getElementById('btnGenerateAlert')
        ?.addEventListener('click', generateTestAlert);

    // Inicio
    updateNotificationUI();
    showSection('section-inicio');
    updateClock();

    setInterval(updateClock, 30000);

    // Actualización desde Supabase cada 10 segundos
    setInterval(() => {
        if (
            document.getElementById('section-inicio')
                ?.classList.contains('active')
        ) {
            renderContainers();
        }
    }, 10000);
}

// ========== LOGIN PAGE ==========

function initLogin() {
    initStorage();

    if (isLoggedIn()) {
        window.location.href = 'app.html';
        return;
    }

    const form = document.getElementById('loginForm');
    const errorEl = document.getElementById('loginError');

    form?.addEventListener('submit', e => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        if (login(username, password)) {
            window.location.href = 'app.html';
        } else if (errorEl) {
            errorEl.textContent = 'Usuario o contraseña incorrectos';
            errorEl.classList.add('show');
        }
    });
}

// ========== INITIALIZATION ==========

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('loginForm')) {
        initLogin();
    } else if (document.getElementById('appContainer')) {
        initApp();
    }
});

