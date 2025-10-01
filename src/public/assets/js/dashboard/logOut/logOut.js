// Lógica de Cerrar Sesión para todos los módulos del dashboard
// Se adjunta a cualquier botón con id="logoutBtn" o clase .logout-button

(function () {
	function expireCookie(name) {
		try {
			document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;';
		} catch (e) {
			// Ignorar si no se puede manipular cookies (p.ej. httpOnly)
		}
	}

	function safeRedirect(url) {
		try {
			window.location.assign(url);
		} catch (e) {
			window.location.href = url;
		}
	}

	function clearClientSession() {
		try { sessionStorage.clear(); } catch (e) {}
		try {
			// Remover claves conocidas primero para evitar borrar otras preferencias del usuario
			var keys = [
				'authToken', 'token', 'refreshToken', 'userId', 'userName', 'user', 'role', 'roles'
			];
			for (var i = 0; i < keys.length; i++) {
				try { localStorage.removeItem(keys[i]); } catch (e2) {}
			}
			// Como respaldo, si aún queda algo sensible, limpia todo
			localStorage.clear();
		} catch (e3) {}

		// Intentar expirar cookies comunes de autenticación (si no son httpOnly)
		var cookieKeys = ['authToken', 'token', 'refreshToken'];
		for (var j = 0; j < cookieKeys.length; j++) {
			expireCookie(cookieKeys[j]);
		}
	}

	function handleLogout(ev) {
		if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();

		var btn = (ev && ev.currentTarget) ? ev.currentTarget : null;
		if (btn) {
			btn.disabled = true;
			btn.style.opacity = '0.7';
			btn.style.cursor = 'not-allowed';
		}

		var confirmMsg = '¿Estás seguro de que deseas cerrar sesión?';
		// Si no existe confirm (entornos restringidos), asumir confirmación
		var confirmed = (typeof confirm === 'function') ? confirm(confirmMsg) : true;
		if (!confirmed) {
			if (btn) {
				btn.disabled = false;
				btn.style.opacity = '';
				btn.style.cursor = '';
			}
			return;
		}

			// Intentar notificar al servidor para limpiar cookie httpOnly
			try {
				var controller = new AbortController();
				var t = setTimeout(function(){ try { controller.abort(); } catch(e){} }, 4000);
				fetch('/auth/logout', { method: 'POST', signal: controller.signal, credentials: 'include' })
					.catch(function(){})
					.finally(function(){ try { clearTimeout(t); } catch(e){} });
			} catch (e5) {}

			clearClientSession();

			try { alert('Sesión cerrada exitosamente'); } catch (e4) {}

			// Redirigir al login
			safeRedirect('/generalViews/login');
	}

	function attachHandlers() {
		// Permite múltiples selectores por robustez
		var nodeList = document.querySelectorAll('#logoutBtn, button.logout-button');
		if (!nodeList || !nodeList.length) return;

		for (var i = 0; i < nodeList.length; i++) {
			var btn = nodeList[i];
			// Evitar listeners duplicados
			try { btn.removeEventListener('click', handleLogout); } catch (e) {}
			btn.addEventListener('click', handleLogout);
		}
	}

	// Inicializar cuando el DOM esté listo
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', attachHandlers);
	} else {
		attachHandlers();
	}
})();

