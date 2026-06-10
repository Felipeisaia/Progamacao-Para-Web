
// Authentication functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already authenticated
    if (utils.isAuthenticated()) {
        window.location.href = '/dashboard.html';
        return;
    }

    // Get form elements
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginFormElement = document.getElementById('loginFormElement');
    const registerFormElement = document.getElementById('registerFormElement');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');

    // Switch between login and register forms
    showRegisterLink.addEventListener('click', function(e) {
        e.preventDefault();
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    });

    showLoginLink.addEventListener('click', function(e) {
        e.preventDefault();
        registerForm.classList.remove('active');
        loginForm.classList.add('active');
    });

    // Handle login form submission
    loginFormElement.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const loginData = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        // Basic validation
        if (!loginData.email || !loginData.password) {
            utils.showAlert('Por favor, preencha todos os campos', 'error');
            return;
        }

        if (!utils.validateEmail(loginData.email)) {
            utils.showAlert('Por favor, insira um email válido', 'error');
            return;
        }

        try {
            utils.showLoading();
            
            const response = await utils.apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify(loginData)
            });

            // Store auth data
            utils.setAuthToken(response.token);
            utils.setUserData(response.dentist);

            utils.showAlert('Login realizado com sucesso!', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 1000);

        } catch (error) {
            utils.showAlert(error.message || 'Erro ao fazer login', 'error');
        } finally {
            utils.hideLoading();
        }
    });

    // Handle register form submission
    registerFormElement.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const registerData = {
            name: formData.get('name'),
            email: formData.get('email'),
            cro: formData.get('cro'),
            phone: formData.get('phone'),
            password: formData.get('password')
        };

        // Basic validation
        if (!registerData.name || !registerData.email || !registerData.cro || !registerData.password) {
            utils.showAlert('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        if (!utils.validateEmail(registerData.email)) {
            utils.showAlert('Por favor, insira um email válido', 'error');
            return;
        }

        if (registerData.password.length < 6) {
            utils.showAlert('A senha deve ter pelo menos 6 caracteres', 'error');
            return;
        }

        try {
            utils.showLoading();
            
            const response = await utils.apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify(registerData)
            });

            // Store auth data
            utils.setAuthToken(response.token);
            utils.setUserData(response.dentist);

            utils.showAlert('Cadastro realizado com sucesso!', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 1000);

        } catch (error) {
            utils.showAlert(error.message || 'Erro ao fazer cadastro', 'error');
        } finally {
            utils.hideLoading();
        }
    });

    // Format phone input
    const phoneInput = document.getElementById('registerPhone');
    if (phoneInput) {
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
    }

    // Format CRO input
    const croInput = document.getElementById('registerCro');
    if (croInput) {
        croInput.addEventListener('input', function(e) {
            let value = e.target.value.toUpperCase();
            e.target.value = value;
        });
    }
});
