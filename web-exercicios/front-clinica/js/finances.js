
// Finances page functionality

let currentPage = 1;
let currentFilters = {};
let financeRecords = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!utils.requireAuth()) return;

    // Initialize page
    initializePage();
    loadFinancialSummary();
    loadFinanceRecords();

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

    // Set default date range (current month)
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    document.getElementById('startDateFilter').value = firstDay.toISOString().split('T')[0];
    document.getElementById('endDateFilter').value = lastDay.toISOString().split('T')[0];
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
    document.getElementById('newIncomeBtn').addEventListener('click', function() {
        openFinanceModal('INCOME');
    });

    document.getElementById('newExpenseBtn').addEventListener('click', function() {
        openFinanceModal('EXPENSE');
    });

    // Filters
    document.getElementById('startDateFilter').addEventListener('change', applyFilters);
    document.getElementById('endDateFilter').addEventListener('change', applyFilters);
    document.getElementById('typeFilter').addEventListener('change', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);

    // Modal events
    setupModalEvents();
}

function setupModalEvents() {
    const modal = document.getElementById('financeModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const financeForm = document.getElementById('financeForm');

    // Close modal events
    closeModal.addEventListener('click', closeFinanceModal);
    cancelBtn.addEventListener('click', closeFinanceModal);

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeFinanceModal();
        }
    });

    // Form submission
    financeForm.addEventListener('submit', handleFinanceSubmit);
}

function applyFilters() {
    currentFilters = {
        startDate: document.getElementById('startDateFilter').value,
        endDate: document.getElementById('endDateFilter').value,
        type: document.getElementById('typeFilter').value,
        status: document.getElementById('statusFilter').value
    };
    currentPage = 1;
    loadFinanceRecords();
    loadFinancialSummary();
}

async function loadFinancialSummary() {
    try {
        const params = new URLSearchParams(currentFilters);
        const response = await utils.apiRequest(`/finances/summary?${params}`);
        renderFinancialSummary(response.summary);
    } catch (error) {
        console.error('Error loading financial summary:', error);
    }
}

function renderFinancialSummary(summary) {
    const container = document.getElementById('financialSummary');
    
    const stats = [
        {
            title: 'Total de Receitas',
            value: utils.formatCurrency(summary.totalIncome),
            icon: 'fas fa-arrow-up',
            class: 'income'
        },
        {
            title: 'Total de Despesas',
            value: utils.formatCurrency(summary.totalExpense),
            icon: 'fas fa-arrow-down',
            class: 'expense'
        },
        {
            title: 'Saldo',
            value: utils.formatCurrency(summary.balance),
            icon: 'fas fa-chart-line',
            class: summary.balance >= 0 ? 'income' : 'expense'
        },
        {
            title: 'Total de Registros',
            value: summary.totalRecords,
            icon: 'fas fa-file-invoice',
            class: 'patients'
        }
    ];

    container.innerHTML = stats.map(stat => `
        <div class="stat-card ${stat.class}">
            <div class="stat-icon">
                <i class="${stat.icon}"></i>
            </div>
            <div class="stat-value">${stat.value}</div>
            <div class="stat-label">${stat.title}</div>
        </div>
    `).join('');
}

async function loadFinanceRecords() {
    try {
        utils.showLoading();

        const params = new URLSearchParams({
            page: currentPage,
            limit: 20,
            ...currentFilters
        });

        const response = await utils.apiRequest(`/finances?${params}`);
        financeRecords = response.records;

        renderFinanceRecords(response.records);
        renderPagination(response.pagination);

    } catch (error) {
        utils.showAlert('Erro ao carregar registros financeiros: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function renderFinanceRecords(records) {
    const container = document.getElementById('financialRecordsContainer');

    if (!records || records.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-2xl); color: var(--medium-gray);">
                <i class="fas fa-chart-line" style="font-size: var(--font-size-3xl); margin-bottom: var(--spacing-lg);"></i>
                <h3>Nenhum registro financeiro encontrado</h3>
                <p>Comece adicionando suas receitas e despesas</p>
                <div class="d-flex gap-3 justify-center mt-3">
                    <button class="btn btn-success" onclick="openFinanceModal('INCOME')">
                        <i class="fas fa-plus-circle"></i>
                        Nova Receita
                    </button>
                    <button class="btn btn-danger" onclick="openFinanceModal('EXPENSE')">
                        <i class="fas fa-minus-circle"></i>
                        Nova Despesa
                    </button>
                </div>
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
                        <th>Tipo</th>
                        <th>Descrição</th>
                        <th>Categoria</th>
                        <th>Valor</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${records.map(record => `
                        <tr>
                            <td>${utils.formatDate(record.date)}</td>
                            <td>
                                <span class="badge ${record.type === 'INCOME' ? 'badge-success' : 'badge-danger'}">
                                    ${record.type === 'INCOME' ? 'Receita' : 'Despesa'}
                                </span>
                            </td>
                            <td>${record.description}</td>
                            <td>${record.category || '-'}</td>
                            <td>
                                <strong class="${record.type === 'INCOME' ? 'text-success' : 'text-danger'}">
                                    ${record.type === 'INCOME' ? '+' : '-'} ${utils.formatCurrency(record.amount)}
                                </strong>
                            </td>
                            <td>${utils.getPaymentStatusBadge(record.status)}</td>
                            <td>
                                <div class="d-flex gap-2">
                                    <button class="btn btn-sm btn-secondary" onclick="editFinanceRecord('${record.id}')" title="Editar">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="deleteFinanceRecord('${record.id}')" title="Excluir">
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
    loadFinanceRecords();
}

function openFinanceModal(type = 'INCOME', record = null) {
    const modal = document.getElementById('financeModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('financeForm');

    if (record) {
        modalTitle.textContent = 'Editar Registro';
        fillFinanceForm(record);
    } else {
        modalTitle.textContent = type === 'INCOME' ? 'Nova Receita' : 'Nova Despesa';
        form.reset();
        document.getElementById('financeId').value = '';
        document.getElementById('financeType').value = type;
        
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('financeDate').value = today;
    }

    modal.classList.add('active');
}

function closeFinanceModal() {
    const modal = document.getElementById('financeModal');
    modal.classList.remove('active');
}

function fillFinanceForm(record) {
    document.getElementById('financeId').value = record.id;
    document.getElementById('financeType').value = record.type;
    document.getElementById('financeAmount').value = record.amount;
    document.getElementById('financeDescription').value = record.description;
    document.getElementById('financeCategory').value = record.category || '';
    document.getElementById('financeStatus').value = record.status;
    document.getElementById('financeDate').value = record.date.split('T')[0];
}

async function handleFinanceSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const financeData = {
        type: formData.get('type'),
        amount: parseFloat(formData.get('amount')),
        description: formData.get('description'),
        category: formData.get('category') || null,
        status: formData.get('status') || 'PENDING',
        date: formData.get('date') || new Date().toISOString().split('T')[0]
    };

    // Validation
    if (!financeData.type || !financeData.amount || !financeData.description) {
        utils.showAlert('Tipo, valor e descrição são obrigatórios', 'error');
        return;
    }

    if (financeData.amount <= 0) {
        utils.showAlert('O valor deve ser maior que zero', 'error');
        return;
    }

    try {
        utils.showLoading();

        const financeId = document.getElementById('financeId').value;
        const isEditing = !!financeId;

        if (isEditing) {
            await utils.apiRequest(`/finances/${financeId}`, {
                method: 'PUT',
                body: JSON.stringify(financeData)
            });
            utils.showAlert('Registro atualizado com sucesso!', 'success');
        } else {
            await utils.apiRequest('/finances', {
                method: 'POST',
                body: JSON.stringify(financeData)
            });
            utils.showAlert('Registro criado com sucesso!', 'success');
        }

        closeFinanceModal();
        loadFinanceRecords();
        loadFinancialSummary();

    } catch (error) {
        utils.showAlert('Erro ao salvar registro: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

async function editFinanceRecord(recordId) {
    try {
        utils.showLoading();
        const record = await utils.apiRequest(`/finances/${recordId}`);
        openFinanceModal(record.type, record);
    } catch (error) {
        utils.showAlert('Erro ao carregar registro: ' + error.message, 'error');
    } finally {
        utils.hideLoading();
    }
}

function deleteFinanceRecord(recordId) {
    const record = financeRecords.find(r => r.id === recordId);
    if (!record) return;

    utils.confirmDialog(
        `Tem certeza que deseja excluir o registro "${record.description}"?\nEsta ação não pode ser desfeita.`,
        async function() {
            try {
                utils.showLoading();
                await utils.apiRequest(`/finances/${recordId}`, {
                    method: 'DELETE'
                });
                utils.showAlert('Registro excluído com sucesso!', 'success');
                loadFinanceRecords();
                loadFinancialSummary();
            } catch (error) {
                utils.showAlert('Erro ao excluir registro: ' + error.message, 'error');
            } finally {
                utils.hideLoading();
            }
        }
    );
}

// Global functions for inline event handlers
window.changePage = changePage;
window.editFinanceRecord = editFinanceRecord;
window.deleteFinanceRecord = deleteFinanceRecord;
window.openFinanceModal = openFinanceModal;
