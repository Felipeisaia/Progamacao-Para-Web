
// Utility functions for the application

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Get auth token from localStorage
function getAuthToken() {
    return localStorage.getItem('dental_token');
}

// Set auth token in localStorage
function setAuthToken(token) {
    localStorage.setItem('dental_token', token);
}

// Remove auth token from localStorage
function removeAuthToken() {
    localStorage.removeItem('dental_token');
}

// Get user data from localStorage
function getUserData() {
    const userData = localStorage.getItem('dental_user');
    return userData ? JSON.parse(userData) : null;
}

// Set user data in localStorage
function setUserData(user) {
    localStorage.setItem('dental_user', JSON.stringify(user));
}

// Remove user data from localStorage
function removeUserData() {
    localStorage.removeItem('dental_user');
}

// Check if user is authenticated
function isAuthenticated() {
    return !!getAuthToken();
}

// Redirect to login if not authenticated
function requireAuth() {
    if (!isAuthenticated()) {
        window.location.href = '/';
        return false;
    }
    return true;
}

// Logout user
function logout() {
    removeAuthToken();
    removeUserData();
    window.location.href = '/';
}

// Make API request with authentication
async function apiRequest(endpoint, options = {}) {
    const token = getAuthToken();
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        },
        ...options
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Erro na requisição');
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        
        // If unauthorized, redirect to login
        if (error.message.includes('Token') || error.message.includes('401')) {
            logout();
        }
        
        throw error;
    }
}

// Show loading overlay
function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.add('active');
    }
}

// Hide loading overlay
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

// Show alert message
function showAlert(message, type = 'info', duration = 5000) {
    const container = document.getElementById('alertContainer');
    if (!container) return;

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: inherit; cursor: pointer; font-size: 1.2em;">&times;</button>
        </div>
    `;

    container.appendChild(alert);

    // Auto remove after duration
    if (duration > 0) {
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, duration);
    }
}

// Format currency (Brazilian Real)
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Format date (Brazilian format)
function formatDate(date, includeTime = false) {
    const options = {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        ...(includeTime && {
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    return new Date(date).toLocaleDateString('pt-BR', options);
}

// Format phone number (Brazilian format)
function formatPhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length === 11) {
        return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (cleaned.length === 10) {
        return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    
    return phone;
}

// Format CPF
function formatCPF(cpf) {
    const cleaned = cpf.replace(/\D/g, '');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate CPF
function validateCPF(cpf) {
    const cleaned = cpf.replace(/\D/g, '');
    
    if (cleaned.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cleaned)) return false;
    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cleaned.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleaned.charAt(9))) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cleaned.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleaned.charAt(10))) return false;
    
    return true;
}

// Get appointment status badge
function getStatusBadge(status) {
    const statusMap = {
        'SCHEDULED': { class: 'badge-info', text: 'Agendado' },
        'CONFIRMED': { class: 'badge-success', text: 'Confirmado' },
        'IN_PROGRESS': { class: 'badge-warning', text: 'Em Andamento' },
        'COMPLETED': { class: 'badge-success', text: 'Concluído' },
        'CANCELLED': { class: 'badge-danger', text: 'Cancelado' },
        'NO_SHOW': { class: 'badge-danger', text: 'Faltou' }
    };
    
    const statusInfo = statusMap[status] || { class: 'badge-info', text: status };
    return `<span class="badge ${statusInfo.class}">${statusInfo.text}</span>`;
}

// Get payment status badge
function getPaymentStatusBadge(status) {
    const statusMap = {
        'PENDING': { class: 'badge-warning', text: 'Pendente' },
        'PAID': { class: 'badge-success', text: 'Pago' },
        'OVERDUE': { class: 'badge-danger', text: 'Vencido' },
        'CANCELLED': { class: 'badge-danger', text: 'Cancelado' }
    };
    
    const statusInfo = statusMap[status] || { class: 'badge-info', text: status };
    return `<span class="badge ${statusInfo.class}">${statusInfo.text}</span>`;
}

// Debounce function for search inputs
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Get user initials for avatar
function getUserInitials(name) {
    return name
        .split(' ')
        .map(word => word.charAt(0))
        .join('')
        .toUpperCase()
        .substring(0, 2);
}

// Confirm dialog
function confirmDialog(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showAlert('Copiado para a área de transferência!', 'success', 2000);
    } catch (err) {
        console.error('Failed to copy: ', err);
        showAlert('Erro ao copiar para a área de transferência', 'error');
    }
}

// Export functions for use in other scripts
window.utils = {
    getAuthToken,
    setAuthToken,
    removeAuthToken,
    getUserData,
    setUserData,
    removeUserData,
    isAuthenticated,
    requireAuth,
    logout,
    apiRequest,
    showLoading,
    hideLoading,
    showAlert,
    formatCurrency,
    formatDate,
    formatPhone,
    formatCPF,
    validateEmail,
    validateCPF,
    getStatusBadge,
    getPaymentStatusBadge,
    debounce,
    getUserInitials,
    confirmDialog,
    copyToClipboard
};
