
// Patients page functionality

let currentPage = 1;
let currentSearch = '';
let patients = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!utils.requireAuth()) return;

    // Initialize page
    initializePage();
    loadPatients();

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

    // New patient button
    document.getElementById('newPatientBtn').addEventListener('click', function() {
        openPatientModal();
    });

    // Search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', utils.debounce(function(e) {
        currentSearch = e.target.value;
        currentPage = 1;
        loadPatients();
    }, 500));

    // Modal events
    setupModalEvents();
}

function setupModalEvents() {
    const modal = document.getElementById('patientModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const patientForm = document.getElementById('patientForm');

    // Close modal events
    closeModal.addEventListener('click', closePatientModal);
    cancelBtn.addEventListener('click', closePatientModal);

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closePatientModal();
        }
    });

    // Form submission
    patientForm.addEventListener('submit', handlePatientSubmit);

    // Format inputs
    setupInputFormatting();
}

function setupInputFormatting() {
    // Phone formatting
    const phoneInput = document.getElementById('patientPhone');
    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            if (value.length <= 10) {
                value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
            } else {
                value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
            }
            e.target.value = value;
        }
    });

    // CPF formatting
    const cpfInput = document.getElementById('patientCpf');
    cpfInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
            e.target.value = value;
        }
    });

    // CEP formatting
    const zipCodeInput = document.getElementById('patientZipCode');
    zipCodeInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 8) {
            value = value.replace(/(\d{5})(\d{3})/, '$1-$2');
            e.target.value = value;
        }
    });

    // State formatting (uppercase)
    const stateInput = document.getElementById('patientState');
    stateInput.addEventListener('input', function(e) {
        e.target.value = e.target.value.toUpperCase();
    });
}

async function loadPatients() {
    try {
        utils.showLoading();

        const params = new URLSearchParams({
            page: currentPage,
            limit: 10,
            ...(currentSearch && { search: currentSearch })
        });

        const response = await utils.apiRequest(`/patients?${params}`);
        patients = response.patients;

        renderPatients(response.patients);
        renderPagination(response.pagination);

    } catch (error) {
        utils.showAlert('Erro ao carregar pacientes: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function renderPatients(patients) {
    const container = document.getElementById('patientsContainer');

    if (!patients || patients.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-2xl); color: var(--medium-gray);">
                <i class="fas fa-users" style="font-size: var(--font-size-3xl); margin-bottom: var(--spacing-lg);"></i>
                <h3>Nenhum paciente encontrado</h3>
                <p>Comece cadastrando seu primeiro paciente</p>
                <button class="btn btn-primary mt-3" onclick="openPatientModal()">
                    <i class="fas fa-user-plus"></i>
                    Cadastrar Paciente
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
                        <th>Nome</th>
                        <th>Telefone</th>
                        <th>Email</th>
                        <th>Agendamentos</th>
                        <th>Cadastro</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${patients.map(patient => `
                        <tr>
                            <td>
                                <strong>${patient.name}</strong>
                                ${patient.cpf ? `<br><small class="text-muted">${utils.formatCPF(patient.cpf)}</small>` : ''}
                            </td>
                            <td>${utils.formatPhone(patient.phone)}</td>
                            <td>${patient.email || '-'}</td>
                            <td>
                                <span class="badge badge-info">${patient._count.appointments}</span>
                            </td>
                            <td>${utils.formatDate(patient.createdAt)}</td>
                            <td>
                                <div class="d-flex gap-2">
                                    <button class="btn btn-sm btn-outline" onclick="viewPatient('${patient.id}')" title="Visualizar">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="btn btn-sm btn-secondary" onclick="editPatient('${patient.id}')" title="Editar">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="deletePatient('${patient.id}')" title="Excluir">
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
    loadPatients();
}

function openPatientModal(patient = null) {
    const modal = document.getElementById('patientModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('patientForm');

    if (patient) {
        modalTitle.textContent = 'Editar Paciente';
        fillPatientForm(patient);
    } else {
        modalTitle.textContent = 'Novo Paciente';
        form.reset();
        document.getElementById('patientId').value = '';
    }

    modal.classList.add('active');
}

function closePatientModal() {
    const modal = document.getElementById('patientModal');
    modal.classList.remove('active');
}

function fillPatientForm(patient) {
    document.getElementById('patientId').value = patient.id;
    document.getElementById('patientName').value = patient.name || '';
    document.getElementById('patientPhone').value = patient.phone ? utils.formatPhone(patient.phone) : '';
    document.getElementById('patientEmail').value = patient.email || '';
    document.getElementById('patientCpf').value = patient.cpf ? utils.formatCPF(patient.cpf) : '';
    document.getElementById('patientBirthDate').value = patient.birthDate ? patient.birthDate.split('T')[0] : '';
    document.getElementById('patientEmergencyContact').value = patient.emergencyContact || '';
    document.getElementById('patientAddress').value = patient.address || '';
    document.getElementById('patientCity').value = patient.city || '';
    document.getElementById('patientState').value = patient.state || '';
    document.getElementById('patientZipCode').value = patient.zipCode || '';
    document.getElementById('patientAllergies').value = patient.allergies || '';
    document.getElementById('patientMedications').value = patient.medications || '';
    document.getElementById('patientNotes').value = patient.notes || '';
}

async function handlePatientSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const patientData = {
        name: formData.get('name'),
        phone: formData.get('phone').replace(/\D/g, ''),
        email: formData.get('email') || null,
        cpf: formData.get('cpf').replace(/\D/g, '') || null,
        birthDate: formData.get('birthDate') || null,
        emergencyContact: formData.get('emergencyContact') || null,
        address: formData.get('address') || null,
        city: formData.get('city') || null,
        state: formData.get('state') || null,
        zipCode: formData.get('zipCode').replace(/\D/g, '') || null,
        allergies: formData.get('allergies') || null,
        medications: formData.get('medications') || null,
        notes: formData.get('notes') || null
    };

    // Validation
    if (!patientData.name || !patientData.phone) {
        utils.showAlert('Nome e telefone são obrigatórios', 'error');
        return;
    }

    if (patientData.email && !utils.validateEmail(patientData.email)) {
        utils.showAlert('Email inválido', 'error');
        return;
    }

    if (patientData.cpf && !utils.validateCPF(patientData.cpf)) {
        utils.showAlert('CPF inválido', 'error');
        return;
    }

    try {
        utils.showLoading();

        const patientId = document.getElementById('patientId').value;
        const isEditing = !!patientId;

        if (isEditing) {
            await utils.apiRequest(`/patients/${patientId}`, {
                method: 'PUT',
                body: JSON.stringify(patientData)
            });
            utils.showAlert('Paciente atualizado com sucesso!', 'success');
        } else {
            await utils.apiRequest('/patients', {
                method: 'POST',
                body: JSON.stringify(patientData)
            });
            utils.showAlert('Paciente cadastrado com sucesso!', 'success');
        }

        closePatientModal();
        loadPatients();

    } catch (error) {
        utils.showAlert('Erro ao salvar paciente: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

async function viewPatient(patientId) {
    try {
        utils.showLoading();
        const patient = await utils.apiRequest(`/patients/${patientId}`);
        showPatientDetails(patient);
    } catch (error) {
        utils.showAlert('Erro ao carregar paciente: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

async function editPatient(patientId) {
    try {
        utils.showLoading();
        const patient = await utils.apiRequest(`/patients/${patientId}`);
        openPatientModal(patient);
    } catch (error) {
        utils.showAlert('Erro ao carregar paciente: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function deletePatient(patientId) {
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return;

    utils.confirmDialog(
        `Tem certeza que deseja excluir o paciente "${patient.name}"?\nEsta ação não pode ser desfeita.`,
        async function() {
            try {
                utils.showLoading();
                await utils.apiRequest(`/patients/${patientId}`, {
                    method: 'DELETE'
                });
                utils.showAlert('Paciente excluído com sucesso!', 'success');
                loadPatients();
            } catch (error) {
                utils.showAlert('Erro ao excluir paciente: ' + error.message, 'error');
            } finally {
                utils.hideLoading();
            }
        }
    );
}

function showPatientDetails(patient) {
    const detailsHtml = `
        <div style="padding: var(--spacing-xl); max-height: 80vh; overflow-y: auto;">
            <h3>Detalhes do Paciente</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-lg); margin-top: var(--spacing-lg);">
                <div>
                    <h4>Informações Pessoais</h4>
                    <p><strong>Nome:</strong> ${patient.name}</p>
                    <p><strong>Telefone:</strong> ${utils.formatPhone(patient.phone)}</p>
                    ${patient.email ? `<p><strong>Email:</strong> ${patient.email}</p>` : ''}
                    ${patient.cpf ? `<p><strong>CPF:</strong> ${utils.formatCPF(patient.cpf)}</p>` : ''}
                    ${patient.birthDate ? `<p><strong>Data de nascimento:</strong> ${utils.formatDate(patient.birthDate)}</p>` : ''}
                    ${patient.emergencyContact ? `<p><strong>Contato de emergência:</strong> ${patient.emergencyContact}</p>` : ''}
                </div>
                
                <div>
                    <h4>Endereço</h4>
                    ${patient.address ? `<p><strong>Endereço:</strong> ${patient.address}</p>` : ''}
                    ${patient.city ? `<p><strong>Cidade:</strong> ${patient.city}</p>` : ''}
                    ${patient.state ? `<p><strong>Estado:</strong> ${patient.state}</p>` : ''}
                    ${patient.zipCode ? `<p><strong>CEP:</strong> ${patient.zipCode}</p>` : ''}
                </div>
            </div>
            
            <div style="margin-top: var(--spacing-lg);">
                <h4>Informações Médicas</h4>
                ${patient.allergies ? `<p><strong>Alergias:</strong> ${patient.allergies}</p>` : ''}
                ${patient.medications ? `<p><strong>Medicamentos:</strong> ${patient.medications}</p>` : ''}
                ${patient.notes ? `<p><strong>Observações:</strong> ${patient.notes}</p>` : ''}
            </div>
            
            <div style="margin-top: var(--spacing-lg);">
                <h4>Histórico de Agendamentos</h4>
                ${patient.appointments && patient.appointments.length > 0 ? `
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Data</th>
                                    <th>Horário</th>
                                    <th>Status</th>
                                    <th>Tratamento</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${patient.appointments.map(appointment => `
                                    <tr>
                                        <td>${utils.formatDate(appointment.date)}</td>
                                        <td>${appointment.time}</td>
                                        <td>${utils.getStatusBadge(appointment.status)}</td>
                                        <td>${appointment.treatment || '-'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p>Nenhum agendamento encontrado</p>'}
            </div>
            
            <div style="margin-top: var(--spacing-xl); text-align: right;">
                <button class="btn btn-secondary" onclick="editPatient('${patient.id}')">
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
window.viewPatient = viewPatient;
window.editPatient = editPatient;
window.deletePatient = deletePatient;
window.openPatientModal = openPatientModal;
