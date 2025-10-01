// login.js - Lógica de autenticación

// Toggle password visibility
document.getElementById('togglePassword').addEventListener('click', function () {
    const passwordInput = document.getElementById('password');
    const icon = this.querySelector('i');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
    }
});

// Form submission - Login
document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const remember = document.getElementById('remember').checked;
    const submitButton = this.querySelector('.btn-login');

    // Validaciones básicas
    if (!email || !password) {
        showNotification('Por favor completa todos los campos', 'error');
        return;
    }

    // Deshabilitar botón y mostrar loading
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Iniciando sesión...';

    try {
        // Llamada al backend
        const response = await fetch(`${HOST}${URL_LOGED}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                User_email: email,
                User_password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Login exitoso
            showNotification('¡Inicio de sesión exitoso!', 'success');

            // Guardar token y datos del usuario
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userId', data.user.id);
            localStorage.setItem('userName', data.user.name);
            localStorage.setItem('userRole', data.user.Role_fk);
            localStorage.setItem('userRoleName', data.user.role);

            // Si marcó "recordarme", guardar en localStorage
            if (remember) {
                localStorage.setItem('rememberMe', 'true');
                localStorage.setItem('userEmail', email);
            } else {
                localStorage.removeItem('rememberMe');
                localStorage.removeItem('userEmail');
            }

            // Redirigir según el rol
            setTimeout(() => {
                redirectByRole(data.user.Role_fk);
            }, 1000);

        } else {
            // Error de autenticación
            if (response.status === 401) {
                showNotification('Credenciales inválidas. Verifique su email y contraseña.', 'error');
            } else if (response.status === 500) {
                showNotification('Error interno del servidor. Intente más tarde.', 'error');
            } else {
                showNotification(data.error || 'Error al iniciar sesión', 'error');
            }
            submitButton.disabled = false;
            submitButton.innerHTML = '<span>Iniciar Sesión</span><i class="bi bi-arrow-right-circle"></i>';
        }

    } catch (error) {
        showNotification('Error al conectar con el servidor', 'error');
        submitButton.disabled = false;
        submitButton.innerHTML = '<span>Iniciar Sesión</span><i class="bi bi-arrow-right-circle"></i>';
    }
});

// Función para redirigir según el rol
function redirectByRole(roleId) {
    switch (roleId) {
        case 1: // Admin
            window.location.href = '/dashboard/homeDashboard';
            break;
        case 2: // Usuario
            window.location.href = '/generalViews/home';
            break;
        default:
            window.location.href = '/generalViews/home';
    }
}

// Función para mostrar notificaciones
function showNotification(message, type) {
    // Remover notificación existente si hay alguna
    const existingNotification = document.querySelector('.notification-toast');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} notification-toast`;
    notification.style.animation = 'slideInRight 0.5s ease-out';

    notification.innerHTML = `
    <div class="d-flex align-items-center">
    <i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-triangle-fill'} me-2" style="font-size: 1.5rem;"></i>
    <span style="font-weight: 500;">${message}</span>
    </div>
`;

    document.body.appendChild(notification);

    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Cargar email si "recordarme" está activado
window.addEventListener('DOMContentLoaded', () => {
    const rememberMe = localStorage.getItem('rememberMe');
    if (rememberMe === 'true') {
        const savedEmail = localStorage.getItem('userEmail');
        if (savedEmail) {
            document.getElementById('email').value = savedEmail;
            document.getElementById('remember').checked = true;
        }
    }

    // Verificar si ya hay un token válido
    checkExistingSession();
});

// Función para verificar sesión existente
function checkExistingSession() {
    const token = localStorage.getItem('authToken');
    const userRole = localStorage.getItem('userRole');

    if (token && userRole) {
        // Si ya hay una sesión activa, redirigir
        showNotification('Ya tienes una sesión activa', 'success');
        setTimeout(() => {
            redirectByRole(parseInt(userRole));
        }, 1000);
    }
}

// Función para logout (útil para otras páginas)
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userRoleName');
    window.location.href = '/generalViews/login';
}

// Exportar funciones si es necesario
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { logout, checkExistingSession };
}