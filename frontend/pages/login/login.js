const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const message = document.getElementById('message');

if (Auth.isLoggedIn()) {
	window.location.href = '/events';
}

loginForm.addEventListener('submit', async (e) => {
	e.preventDefault();

	loginButton.disabled = true;
	loginButton.textContent = 'Signing in...';
	message.classList.add('hidden');

	try {
		const data = await api.post('/auth/login', {
			email: emailInput.value.trim(),
			password: passwordInput.value,
		});

		Auth.save(data.token, data.user);
		showAlert(message, 'success', 'Signed in. Redirecting...');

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
		loginButton.disabled = false;
		loginButton.textContent = 'Sign in';
	}
});
