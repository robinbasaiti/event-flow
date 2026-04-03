const registerForm = document.getElementById('registerForm');
const registerButton = document.getElementById('registerButton');
const message = document.getElementById('message');

if (Auth.isLoggedIn()) {
	window.location.href = '/events';
}

registerForm.addEventListener('submit', async (e) => {
	e.preventDefault();

	registerButton.disabled = true;
	registerButton.textContent = 'Creating account...';
	message.classList.add('hidden');

	try {
		const data = await api.post('/auth/register', {
			fullName: document.getElementById('fullName').value.trim(),
			email: document.getElementById('email').value.trim(),
			password: document.getElementById('password').value,
			phone: document.getElementById('phone').value.trim() || undefined,
			role: document.getElementById('role').value,
		});

		Auth.save(data.token, data.user);
		showAlert(message, 'success', 'Account created. Redirecting...');

		const role = data.user.role;
		setTimeout(() => {
			if (role === 'Organizer') {
				window.location.href = '/organizer-dashboard';
			} else if (role === 'Validator') {
				window.location.href = '/scanner';
			} else {
				window.location.href = '/events';
			}
		}, 500);
	} catch (error) {
		showAlert(message, 'error', error.message);
		registerButton.disabled = false;
		registerButton.textContent = 'Create account';
	}
});
