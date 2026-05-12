<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/stores';

	let token: string = '';
	let password: string = '';
	let confirmPassword: string = '';
	let loading: boolean = true;
	let tokenValid: boolean = false;
	let errorMessage: string = '';
	let successMessage: string = '';
	let isSubmitting: boolean = false;
	let showPassword: boolean = false;

	onMount(async () => {
		token = $page.url.searchParams.get('token') || '';

		if (!token) {
			errorMessage = 'Token manquant. Vérifiez votre lien de réinitialisation.';
			loading = false;
			return;
		}

		// Validate token
		try {
			const response = await fetch(`/api/password-init?token=${token}`);
			if (response.ok) {
				tokenValid = true;
			} else {
				const data = await response.json();
				errorMessage = data.message || 'Token invalide ou expiré.';
			}
		} catch (error) {
			errorMessage = 'Erreur lors de la validation du token.';
			console.error(error);
		} finally {
			loading = false;
		}
	});

	async function handleSubmit() {
		// Validation client-side
		if (!password || !confirmPassword) {
			errorMessage = 'Veuillez remplir tous les champs.';
			return;
		}

		if (password !== confirmPassword) {
			errorMessage = 'Les mots de passe ne correspondent pas.';
			return;
		}

		if (password.length < 8) {
			errorMessage = 'Le mot de passe doit contenir au moins 8 caractères.';
			return;
		}

		isSubmitting = true;
		errorMessage = '';
		successMessage = '';

		try {
			const response = await fetch('/api/password-init', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					token,
					password
				})
			});

			const data = await response.json();

			if (response.ok) {
				successMessage = data.message;
				// Redirect to login after 2 seconds
				setTimeout(() => {
					goto(resolve('/login'));
				}, 2000);
			} else {
				errorMessage = data.message || 'Erreur lors de la définition du mot de passe.';
			}
		} catch (error) {
			errorMessage = 'Erreur serveur lors de la définition du mot de passe.';
			console.error(error);
		} finally {
			isSubmitting = false;
		}
	}
</script>

<svelte:head>
	<title>Initialiser votre mot de passe</title>
</svelte:head>

<div class="password-init-container">
	<div class="password-init-card">
		<h1>Définir votre mot de passe</h1>

		{#if loading}
			<p class="loading">Vérification du lien...</p>
		{:else if errorMessage && !tokenValid}
			<div class="error-box">
				<p class="error-icon">❌</p>
				<p class="error-message">{errorMessage}</p>
				<a href={resolve('/login')} class="link">Retourner à la connexion</a>
			</div>
		{:else if tokenValid}
			<form on:submit|preventDefault={handleSubmit}>
				<div class="form-group">
					<label for="password">Mot de passe</label>
					<div class="password-input-wrapper">
						<input
							id="password"
							type={showPassword ? 'text' : 'password'}
							bind:value={password}
							placeholder="Au moins 8 caractères"
							disabled={isSubmitting}
						/>
						<button
							type="button"
							class="toggle-password"
							on:click={() => (showPassword = !showPassword)}
							disabled={isSubmitting}
						>
							{showPassword ? '👁️' : '👁️‍🗨️'}
						</button>
					</div>
				</div>

				<div class="form-group">
					<label for="confirmPassword">Confirmer le mot de passe</label>
					<input
						id="confirmPassword"
						type={showPassword ? 'text' : 'password'}
						bind:value={confirmPassword}
						placeholder="Confirmez votre mot de passe"
						disabled={isSubmitting}
					/>
				</div>

				{#if errorMessage}
					<div class="error-message-form">
						<p>{errorMessage}</p>
					</div>
				{/if}

				{#if successMessage}
					<div class="success-message">
						<p>{successMessage}</p>
					</div>
				{/if}

				<button type="submit" class="submit-btn" disabled={isSubmitting}>
					{isSubmitting ? 'Traitement...' : 'Définir le mot de passe'}
				</button>
			</form>
		{/if}
	</div>
</div>

<style>
	.password-init-container {
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 100vh;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		padding: 20px;
	}

	.password-init-card {
		background: white;
		border-radius: 12px;
		box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
		padding: 40px;
		max-width: 400px;
		width: 100%;
	}

	h1 {
		margin: 0 0 30px 0;
		font-size: 24px;
		color: #333;
		text-align: center;
	}

	.form-group {
		margin-bottom: 20px;
	}

	label {
		display: block;
		margin-bottom: 8px;
		font-weight: 500;
		color: #555;
		font-size: 14px;
	}

	input {
		width: 100%;
		padding: 12px;
		border: 1px solid #ddd;
		border-radius: 6px;
		font-size: 14px;
		transition: border-color 0.3s;
		box-sizing: border-box;
	}

	input:focus {
		outline: none;
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
	}

	input:disabled {
		background-color: #f5f5f5;
		cursor: not-allowed;
	}

	.password-input-wrapper {
		position: relative;
		display: flex;
	}

	.password-input-wrapper input {
		flex: 1;
	}

	.toggle-password {
		position: absolute;
		right: 12px;
		top: 50%;
		transform: translateY(-50%);
		background: none;
		border: none;
		cursor: pointer;
		font-size: 16px;
		padding: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.toggle-password:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}

	.error-box {
		text-align: center;
		padding: 20px;
		background-color: #fee;
		border-radius: 6px;
		margin-bottom: 20px;
	}

	.error-icon {
		font-size: 32px;
		margin: 0 0 10px 0;
	}

	.error-message {
		color: #d32f2f;
		margin: 0 0 15px 0;
		font-size: 14px;
	}

	.error-message-form {
		background-color: #fee;
		color: #d32f2f;
		padding: 10px;
		border-radius: 6px;
		margin-bottom: 15px;
		font-size: 14px;
	}

	.error-message-form p {
		margin: 0;
	}

	.success-message {
		background-color: #efe;
		color: #2e7d32;
		padding: 10px;
		border-radius: 6px;
		margin-bottom: 15px;
		font-size: 14px;
	}

	.success-message p {
		margin: 0;
	}

	.loading {
		text-align: center;
		color: #999;
		font-size: 14px;
	}

	.submit-btn {
		width: 100%;
		padding: 12px;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border: none;
		border-radius: 6px;
		font-size: 16px;
		font-weight: 600;
		cursor: pointer;
		transition:
			transform 0.2s,
			box-shadow 0.2s;
	}

	.submit-btn:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
	}

	.submit-btn:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}

	.link {
		color: #667eea;
		text-decoration: none;
		font-size: 14px;
		transition: color 0.3s;
	}

	.link:hover {
		color: #764ba2;
		text-decoration: underline;
	}
</style>
