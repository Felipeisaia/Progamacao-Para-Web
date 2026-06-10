
// Appointments page functionality

let currentPage = 1;
let currentFilters = {};
let appointments = [];
let patients = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!utils.requireAuth()) return;

    // Initialize page
    initializePage();
    loadPatients();
    loadAppointments();

    // Set up event listeners
    setupEventListeners();
});

function initializePage() {
    // Set user info in header
    const userData = utils.getUserData();
    if (userData) {
        const userAvatar = document.getElementById('userAvatar');
        userAvatar.textContent = utils.getUserInitials(userData.name);
        userAvatar.title = userData.name;
    }

    // Set up sidebar navigation
    setupSidebarNavigation();

    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dateFilter').value = today;
}

function setupSidebarNavigation() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const mainContent = document.getElementById('mainContent');

    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
        sidebarOverlay.classList.toggle('active');
        mainContent.classList.toggle('expanded');
    });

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

    document.addEventListener('click', function() {
        userDropdown.classList.remove('active');
    });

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

    // Action buttons
    document.getElementById('newAppointmentBtn').addEventListener('click', function() {
        openAppointmentModal();
    });

    document.getElementById('todayBtn').addEventListener('click', function() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('dateFilter').value = today;
        applyFilters();
    });

    // Filters
    document.getElementById('dateFilter').addEventListener('change', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);

    // Modal events
    setupModalEvents();
}

function setupModalEvents() {
    const modal = document.getElementById('appointmentModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const appointmentForm = document.getElementById('appointmentForm');

    // Close modal events
    closeModal.addEventListener('click', closeAppointmentModal);
    cancelBtn.addEventListener('click', closeAppointmentModal);

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeAppointmentModal();
        }
    });

    // Form submission
    appointmentForm.addEventListener('submit', handleAppointmentSubmit);
}

function applyFilters() {
    currentFilters = {
        date: document.getElementById('dateFilter').value,
        status: document.getElementById('statusFilter').value
    };
    currentPage = 1;
    loadAppointments();
}

async function loadPatients() {
    try {
        const response = await utils.apiRequest('/patients?limit=1000');
        patients = response.patients;
        populatePatientSelect();
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

function populatePatientSelect() {
    const select = document.getElementById('appointmentPatient');
    select.innerHTML = '<option value="">Selecione um paciente</option>';
    
    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.id;
        option.textContent = patient.name;
        select.appendChild(option);
    });
}

async function loadAppointments() {
    try {
        utils.showLoading();

        const params = new URLSearchParams({
            page: currentPage,
            limit: 20,
            ...currentFilters
        });

        const response = await utils.apiRequest(`/appointments?${params}`);
        appointments = response.appointments;

        renderAppointments(response.appointments);
        renderPagination(response.pagination);

    } catch (error) {
        utils.showAlert('Erro ao carregar agendamentos: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function renderAppointments(appointments) {
    const container = document.getElementById('appointmentsContainer');

    if (!appointments || appointments.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-2xl); color: var(--medium-gray);">
                <i class="fas fa-calendar-times" style="font-size: var(--font-size-3xl); margin-bottom: var(--spacing-lg);"></i>
                <h3>Nenhum agendamento encontrado</h3>
                <p>Comece criando seu primeiro agendamento</p>
                <button class="btn btn-primary mt-3" onclick="openAppointmentModal()">
                    <i class="fas fa-plus"></i>
                    Novo Agendamento
                </button>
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
                        <th>Tratamento</th>
                        <th>Status</th>
                        <th>Valor</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointments.map(appointment => `
                        <tr>
                            <td><strong>${utils.formatDate(appointment.date)}</strong></td>
                            <td><strong>${appointment.time}</strong></td>
                            <td>${appointment.patient.name}</td>
                            <td>${utils.formatPhone(appointment.patient.phone)}</td>
                            <td>${appointment.treatment || '-'}</td>
                            <td>${utils.getStatusBadge(appointment.status)}</td>
                            <td>${appointment.price ? utils.formatCurrency(appointment.price) : '-'}</td>
                            <td>
                                <div class="d-flex gap-2">
                                    <button class="btn btn-sm btn-outline" onclick="viewAppointment('${appointment.id}')" title="Visualizar">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="btn btn-sm btn-secondary" onclick="editAppointment('${appointment.id}')" title="Editar">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="deleteAppointment('${appointment.id}')" title="Excluir">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderPagination(pagination) {
    const container = document.getElementById('paginationContainer');

    if (pagination.pages <= 1) {
        container.innerHTML = '';
        return;
    }

    const pages = [];
    const currentPage = pagination.page;
    const totalPages = pagination.pages;

    // Previous button
    if (currentPage > 1) {
        pages.push(`<button class="btn btn-outline btn-sm" onclick="changePage(${currentPage - 1})">Anterior</button>`);
    }

    // Page numbers
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        const isActive = i === currentPage ? 'btn-primary' : 'btn-outline';
        pages.push(`<button class="btn ${isActive} btn-sm" onclick="changePage(${i})">${i}</button>`);
    }

    // Next button
    if (currentPage < totalPages) {
        pages.push(`<button class="btn btn-outline btn-sm" onclick="changePage(${currentPage + 1})">Próximo</button>`);
    }

    container.innerHTML = `<div class="d-flex gap-2">${pages.join('')}</div>`;
}

function changePage(page) {
    currentPage = page;
    loadAppointments();
}

function openAppointmentModal(appointment = null) {
    const modal = document.getElementById('appointmentModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('appointmentForm');

    if (appointment) {
        modalTitle.textContent = 'Editar Agendamento';
        fillAppointmentForm(appointment);
    } else {
        modalTitle.textContent = 'Novo Agendamento';
        form.reset();
        document.getElementById('appointmentId').value = '';
        
        // Set default date and time
        const now = new Date();
        document.getElementById('appointmentDate').value = now.toISOString().split('T')[0];
        document.getElementById('appointmentTime').value = '09:00';
    }

    modal.classList.add('active');
}

function closeAppointmentModal() {
    const modal = document.getElementById('appointmentModal');
    modal.classList.remove('active');
}

function fillAppointmentForm(appointment) {
    document.getElementById('appointmentId').value = appointment.id;
    document.getElementById('appointmentPatient').value = appointment.patientId;
    document.getElementById('appointmentDate').value = appointment.date.split('T')[0];
    document.getElementById('appointmentTime').value = appointment.time;
    document.getElementById('appointmentDuration').value = appointment.duration;
    document.getElementById('appointmentStatus').value = appointment.status;
    document.getElementById('appointmentTreatment').value = appointment.treatment || '';
    document.getElementById('appointmentPrice').value = appointment.price || '';
    document.getElementById('appointmentNotes').value = appointment.notes || '';
}

async function handleAppointmentSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const appointmentData = {
        patientId: formData.get('patientId'),
        date: formData.get('date'),
        time: formData.get('time'),
        duration: parseInt(formData.get('duration')) || 60,
        status: formData.get('status') || 'SCHEDULED',
        treatment: formData.get('treatment') || null,
        price: formData.get('price') ? parseFloat(formData.get('price')) : null,
        notes: formData.get('notes') || null
    };

    // Validation
    if (!appointmentData.patientId || !appointmentData.date || !appointmentData.time) {
        utils.showAlert('Paciente, data e horário são obrigatórios', 'error');
        return;
    }

    try {
        utils.showLoading();

        const appointmentId = document.getElementById('appointmentId').value;
        const isEditing = !!appointmentId;

        if (isEditing) {
            await utils.apiRequest(`/appointments/${appointmentId}`, {
                method: 'PUT',
                body: JSON.stringify(appointmentData)
            });
            utils.showAlert('Agendamento atualizado com sucesso!', 'success');
        } else {
            await utils.apiRequest('/appointments', {
                method: 'POST',
                body: JSON.stringify(appointmentData)
            });
            utils.showAlert('Agendamento criado com sucesso!', 'success');
        }

        closeAppointmentModal();
        loadAppointments();

    } catch (error) {
        utils.showAlert('Erro ao salvar agendamento: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

async function viewAppointment(appointmentId) {
    try {
        utils.showLoading();
        const appointment = await utils.apiRequest(`/appointments/${appointmentId}`);
        showAppointmentDetails(appointment);
    } catch (error) {
        utils.showAlert('Erro ao carregar agendamento: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

async function editAppointment(appointmentId) {
    try {
        utils.showLoading();
        const appointment = await utils.apiRequest(`/appointments/${appointmentId}`);
        openAppointmentModal(appointment);
    } catch (error) {
        utils.showAlert('Erro ao carregar agendamento: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function deleteAppointment(appointmentId) {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;

    utils.confirmDialog(
        `Tem certeza que deseja excluir o agendamento com ${appointment.patient.name}?\nEsta ação não pode ser desfeita.`,
        async function() {
            try {
                utils.showLoading();
                await utils.apiRequest(`/appointments/${appointmentId}`, {
                    method: 'DELETE'
                });
                utils.showAlert('Agendamento excluído com sucesso!', 'success');
                loadAppointments();
            } catch (error) {
                utils.showAlert('Erro ao excluir agendamento: ' + error.message, 'error');
            } finally {
                utils.hideLoading();
            }
        }
    );
}

function showAppointmentDetails(appointment) {
    const detailsHtml = `
        <div style="padding: var(--spacing-xl); max-height: 80vh; overflow-y: auto;">
            <h3>Detalhes do Agendamento</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-lg); margin-top: var(--spacing-lg);">
                <div>
                    <h4>Informações do Agendamento</h4>
                    <p><strong>Data:</strong> ${utils.formatDate(appointment.date)}</p>
                    <p><strong>Horário:</strong> ${appointment.time}</p>
                    <p><strong>Duração:</strong> ${appointment.duration} minutos</p>
                    <p><strong>Status:</strong> ${utils.getStatusBadge(appointment.status)}</p>
                    ${appointment.treatment ? `<p><strong>Tratamento:</strong> ${appointment.treatment}</p>` : ''}
                    ${appointment.price ? `<p><strong>Valor:</strong> ${utils.formatCurrency(appointment.price)}</p>` : ''}
                </div>
                
                <div>
                    <h4>Informações do Paciente</h4>
                    <p><strong>Nome:</strong> ${appointment.patient.name}</p>
                    <p><strong>Telefone:</strong> ${utils.formatPhone(appointment.patient.phone)}</p>
                    ${appointment.patient.email ? `<p><strong>Email:</strong> ${appointment.patient.email}</p>` : ''}
                    ${appointment.patient.cpf ? `<p><strong>CPF:</strong> ${utils.formatCPF(appointment.patient.cpf)}</p>` : ''}
                </div>
            </div>
            
            ${appointment.notes ? `
                <div style="margin-top: var(--spacing-lg);">
                    <h4>Observações</h4>
                    <p>${appointment.notes}</p>
                </div>
            ` : ''}
            
            <div style="margin-top: var(--spacing-xl); text-align: right;">
                <button class="btn btn-secondary" onclick="editAppointment('${appointment.id}')">
                    <i class="fas fa-edit"></i>
                    Editar
                </button>
            </div>
        </div>
    `;

    // Create modal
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
        max-width: 800px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
    `;

    modalContent.innerHTML = `
        ${detailsHtml}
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
window.changePage = changePage;
window.viewAppointment = viewAppointment;
window.editAppointment = editAppointment;
window.deleteAppointment = deleteAppointment;
window.openAppointmentModal = openAppointmentModal;
