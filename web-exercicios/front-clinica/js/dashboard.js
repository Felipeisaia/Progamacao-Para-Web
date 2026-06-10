
// Dashboard functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!utils.requireAuth()) return;

    // Initialize dashboard
    initializeDashboard();
    loadDashboardData();

    // Set up event listeners
    setupEventListeners();
});

function initializeDashboard() {
    // Set user info in header
    const userData = utils.getUserData();
    if (userData) {
        const userAvatar = document.getElementById('userAvatar');
        userAvatar.textContent = utils.getUserInitials(userData.name);
        userAvatar.title = userData.name;
    }

    // Set up sidebar navigation
    setupSidebarNavigation();
}

function setupSidebarNavigation() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const mainContent = document.getElementById('mainContent');

    // Toggle sidebar on mobile
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
        sidebarOverlay.classList.toggle('active');
        mainContent.classList.toggle('expanded');
    });

    // Close sidebar when clicking overlay
    sidebarOverlay.addEventListener('click', function() {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
        mainContent.classList.remove('expanded');
    });

    // User dropdown
    const userAvatar = document.getElementById('userAvatar');
    const userDropdown = document.getElementById('userDropdown');

    userAvatar.addEventListener('click', function(e) {
        e.stopPropagation();
        userDropdown.classList.toggle('active');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function() {
        userDropdown.classList.remove('active');
    });

    // Prevent dropdown from closing when clicking inside
    userDropdown.addEventListener('click', function(e) {
        e.stopPropagation();
    });
}

function setupEventListeners() {
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        utils.confirmDialog('Tem certeza que deseja sair?', function() {
            utils.logout();
        });
    });

    // Quick action buttons
    document.getElementById('newAppointmentBtn').addEventListener('click', function() {
        window.location.href = '/appointments.html?action=new';
    });

    document.getElementById('newPatientBtn').addEventListener('click', function() {
        window.location.href = '/patients?action=new';
    });

    document.getElementById('addIncomeBtn').addEventListener('click', function() {
        window.location.href = '/finances?action=new&type=income';
    });

    // User profile
    document.getElementById('userProfile').addEventListener('click', function(e) {
        e.preventDefault();
        showUserProfile();
    });
}

async function loadDashboardData() {
    try {
        utils.showLoading();

        const response = await utils.apiRequest('/dashboard/stats');
        
        renderStatsCards(response.overview);
        renderTodayAppointments(response.todayAppointments);
        renderUpcomingAppointments(response.upcomingAppointments);
        renderRecentActivity(response.recentAppointments);

    } catch (error) {
        utils.showAlert('Erro ao carregar dados do dashboard: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function renderStatsCards(overview) {
    const statsGrid = document.getElementById('statsGrid');
    
    const stats = [
        {
            title: 'Pacientes',
            value: overview.totalPatients,
            icon: 'fas fa-users',
            class: 'patients'
        },
        {
            title: 'Agendamentos Hoje',
            value: overview.todayAppointmentsCount,
            icon: 'fas fa-calendar-day',
            class: 'appointments'
        },
        {
            title: 'Receita do Mês',
            value: utils.formatCurrency(overview.monthIncome),
            icon: 'fas fa-arrow-up',
            class: 'income'
        },
        {
            title: 'Saldo do Mês',
            value: utils.formatCurrency(overview.monthBalance),
            icon: 'fas fa-chart-line',
            class: overview.monthBalance >= 0 ? 'income' : 'expense'
        }
    ];

    statsGrid.innerHTML = stats.map(stat => `
        <div class="stat-card ${stat.class}">
            <div class="stat-icon">
                <i class="${stat.icon}"></i>
            </div>
            <div class="stat-value">${stat.value}</div>
            <div class="stat-label">${stat.title}</div>
        </div>
    `).join('');
}

function renderTodayAppointments(appointments) {
    const container = document.getElementById('todayAppointments');
    
    if (!appointments || appointments.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-xl); color: var(--medium-gray);">
                <i class="fas fa-calendar-times" style="font-size: var(--font-size-2xl); margin-bottom: var(--spacing-md);"></i>
                <p>Nenhum agendamento para hoje</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>Horário</th>
                        <th>Paciente</th>
                        <th>Telefone</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointments.map(appointment => `
                        <tr>
                            <td><strong>${appointment.time}</strong></td>
                            <td>${appointment.patient.name}</td>
                            <td>${utils.formatPhone(appointment.patient.phone)}</td>
                            <td>${utils.getStatusBadge(appointment.status)}</td>
                            <td>
                                <button class="btn btn-sm btn-outline" onclick="viewAppointment('${appointment.id}')">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderUpcomingAppointments(appointments) {
    const container = document.getElementById('upcomingAppointments');
    
    if (!appointments || appointments.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-xl); color: var(--medium-gray);">
                <i class="fas fa-calendar-plus" style="font-size: var(--font-size-2xl); margin-bottom: var(--spacing-md);"></i>
                <p>Nenhum agendamento próximo</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Horário</th>
                        <th>Paciente</th>
                        <th>Telefone</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointments.map(appointment => `
                        <tr>
                            <td>${utils.formatDate(appointment.date)}</td>
                            <td><strong>${appointment.time}</strong></td>
                            <td>${appointment.patient.name}</td>
                            <td>${utils.formatPhone(appointment.patient.phone)}</td>
                            <td>${utils.getStatusBadge(appointment.status)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderRecentActivity(recentAppointments) {
    const container = document.getElementById('recentActivity');
    
    if (!recentAppointments || recentAppointments.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-xl); color: var(--medium-gray);">
                <i class="fas fa-history" style="font-size: var(--font-size-xl); margin-bottom: var(--spacing-md);"></i>
                <p>Nenhuma atividade recente</p>
            </div>
        `;
        return;
    }

    container.innerHTML = recentAppointments.slice(0, 5).map(appointment => `
        <div class="activity-item">
            <div class="activity-icon appointment">
                <i class="fas fa-calendar"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">
                    Agendamento com ${appointment.patient.name}
                </div>
                <div class="activity-time">
                    ${utils.formatDate(appointment.createdAt, true)}
                </div>
            </div>
        </div>
    `).join('');
}

function viewAppointment(appointmentId) {
    window.location.href = `/appointments.html?view=${appointmentId}`;
}

function showUserProfile() {
    const userData = utils.getUserData();
    if (!userData) return;

    const profileHtml = `
        <div style="padding: var(--spacing-xl);">
            <h3>Meu Perfil</h3>
            <div style="margin-top: var(--spacing-lg);">
                <p><strong>Nome:</strong> ${userData.name}</p>
                <p><strong>Email:</strong> ${userData.email}</p>
                <p><strong>CRO:</strong> ${userData.cro}</p>
                ${userData.phone ? `<p><strong>Telefone:</strong> ${utils.formatPhone(userData.phone)}</p>` : ''}
            </div>
        </div>
    `;

    // Simple modal implementation
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        border-radius: var(--border-radius-lg);
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        position: relative;
    `;

    modalContent.innerHTML = `
        ${profileHtml}
        <button onclick="this.closest('[style*=\"position: fixed\"]').remove()" 
                style="position: absolute; top: var(--spacing-md); right: var(--spacing-md); 
                       background: none; border: none; font-size: var(--font-size-xl); 
                       cursor: pointer; color: var(--medium-gray);">
            &times;
        </button>
    `;

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Global functions for inline event handlers
window.viewAppointment = viewAppointment;
