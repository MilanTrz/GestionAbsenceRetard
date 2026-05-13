<script lang="ts">
	import { onMount } from 'svelte';
	import { sessionStore } from '$lib/store/sessionStore';
	const session = sessionStore.get();
	const studentId = session?.userId || 1;

	// User info from session (read-only)
	let fullName = session?.userName || '';
	let email = session?.userEmail || '';
	let phone = session?.userPhoneNumber || '';
	let classe = session?.userStudentClass || '';
	let role = session?.userRole || 'Étudiant';

	let isLoadingContacts = true;

	// Preferences toggles
	let notifEmail = true;
	let notifSms = false;
	let reminders = true;

	// Security
	let oldPassword = '';
	let newPassword = '';
	let confirmPassword = '';

	// Emergency contacts management
	interface EmergencyContact {
		id?: number;
		name: string;
		relation: string;
		phone: string;
		email: string;
	}

	let emergencyContacts: EmergencyContact[] = [];
	let currentContactIndex = 0;
	let isAddingContact = false;
	let newContactForm = { name: '', relation: '', phone: '', email: '' };
	let isEditingCurrentContact = false;

	// Fetch only emergency contacts and preferences
	const fetchContacts = async () => {
		try {
			isLoadingContacts = true;
			const response = await fetch(`/api/students/settings?studentId=${studentId}`);
			if (!response.ok) throw new Error('Failed to fetch settings');
			const data = await response.json();

			notifEmail = data.notificationPreferences?.emailNotifications ?? true;
			notifSms = data.notificationPreferences?.smsNotifications ?? false;
			reminders = data.notificationPreferences?.reminders ?? true;
			emergencyContacts = data.emergencyContacts || [];
		} catch (err) {
			console.error('Error fetching contacts:', err);
		} finally {
			isLoadingContacts = false;
		}
	};

	// Save preferences
	const savePreferences = async () => {
		try {
			const response = await fetch(`/api/students/settings?studentId=${studentId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					notificationPreferences: {
						emailNotifications: notifEmail,
						smsNotifications: notifSms,
						reminders
					}
				})
			});
			if (!response.ok) throw new Error('Failed to save preferences');
			alert('Préférences enregistrées avec succès');
		} catch (err) {
			console.error('Error saving preferences:', err);
			alert("Erreur lors de l'enregistrement des préférences");
		}
	};

	// Add emergency contact
	const addEmergencyContact = async () => {
		if (!newContactForm.name || !newContactForm.phone) {
			alert('Veuillez remplir au moins le nom et le téléphone');
			return;
		}

		try {
			const response = await fetch(`/api/students/settings?studentId=${studentId}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'add_contact',
					contact: newContactForm
				})
			});
			if (!response.ok) throw new Error('Failed to add contact');
			const data = await response.json();
			emergencyContacts = [...emergencyContacts, data.contact];
			newContactForm = { name: '', relation: '', phone: '', email: '' };
			isAddingContact = false;
			currentContactIndex = emergencyContacts.length - 1;
		} catch (err) {
			console.error('Error adding contact:', err);
			alert("Erreur lors de l'ajout du contact");
		}
	};

	// Update emergency contact
	const updateEmergencyContact = async () => {
		if (currentContactIndex < 0 || !emergencyContacts[currentContactIndex]) return;
		const contact = emergencyContacts[currentContactIndex];

		try {
			const response = await fetch(`/api/students/settings?studentId=${studentId}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'update_contact',
					contact: {
						id: contact.id,
						name: contact.name,
						relation: contact.relation,
						phone: contact.phone,
						email: contact.email
					}
				})
			});
			if (!response.ok) throw new Error('Failed to update contact');
			isEditingCurrentContact = false;
			alert('Contact mis à jour avec succès');
		} catch (err) {
			console.error('Error updating contact:', err);
			alert('Erreur lors de la mise à jour du contact');
		}
	};

	// Delete emergency contact
	const deleteEmergencyContact = async () => {
		if (currentContactIndex < 0 || !emergencyContacts[currentContactIndex]) return;
		const contact = emergencyContacts[currentContactIndex];

		if (!confirm('Êtes-vous sûr de vouloir supprimer ce contact ?')) return;

		try {
			const response = await fetch(`/api/students/settings?studentId=${studentId}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'delete_contact',
					contact: { id: contact.id }
				})
			});
			if (!response.ok) throw new Error('Failed to delete contact');
			emergencyContacts = emergencyContacts.filter((_, i) => i !== currentContactIndex);
			if (currentContactIndex >= emergencyContacts.length) {
				currentContactIndex = Math.max(0, emergencyContacts.length - 1);
			}
			alert('Contact supprimé avec succès');
		} catch (err) {
			console.error('Error deleting contact:', err);
			alert('Erreur lors de la suppression du contact');
		}
	};

	const goToPreviousContact = () => {
		if (currentContactIndex > 0) {
			currentContactIndex -= 1;
			isEditingCurrentContact = false;
		}
	};

	const goToNextContact = () => {
		if (currentContactIndex < emergencyContacts.length - 1) {
			currentContactIndex += 1;
			isEditingCurrentContact = false;
		}
	};

	// Change password
	const changePassword = async () => {
		if (!oldPassword || !newPassword || !confirmPassword) {
			alert('Veuillez remplir tous les champs');
			return;
		}

		if (newPassword !== confirmPassword) {
			alert('Les mots de passe ne correspondent pas');
			return;
		}

		if (newPassword.length < 8) {
			alert('Le nouveau mot de passe doit contenir au moins 8 caractères');
			return;
		}

		try {
			const response = await fetch(`/api/students/settings?studentId=${studentId}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'change_password',
					oldPassword,
					newPassword
				})
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.error || 'Erreur lors de la modification du mot de passe');
			}

			alert('Mot de passe modifié avec succès');
			oldPassword = '';
			newPassword = '';
			confirmPassword = '';
		} catch (err) {
			console.error('Error changing password:', err);
			alert(err instanceof Error ? err.message : 'Erreur lors de la modification du mot de passe');
		}
	};

	const getCurrentContact = () => {
		return emergencyContacts[currentContactIndex] || null;
	};

	const delteAccount = async () => {
		if (
			confirm(
				'Êtes-vous sûr de vouloir demander la suppression de votre compte ? Cette action est irréversible.'
			)
		) {
			await fetch(`/api/users?userId=${studentId}`, {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' }
			});
		}
	};

	onMount(() => {
		fetchContacts();
	});
</script>

<section class="space-y-8">
	<header class="space-y-2">
		<div class="flex flex-col justify-between gap-3 md:flex-row md:items-center">
			<div>
				<h1 class="text-3xl font-semibold text-slate-900">Paramètres</h1>
				<p class="mt-1 text-base text-slate-500">
					Gérez vos informations personnelles et préférences.
				</p>
			</div>
		</div>
	</header>

	<div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
		<div class="flex items-center gap-4">
			<div
				class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600"
			>
				<i class="fa-solid fa-user text-xl"></i>
			</div>
			<div class="flex-1">
				<p class="text-lg font-semibold text-slate-900">{fullName}</p>
				<p class="text-sm text-slate-500">{role} · Classe: {classe}</p>
				<p class="text-xs text-slate-400">ID: {studentId}</p>
			</div>
			<button
				type="button"
				class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
			>
				Changer la photo
			</button>
		</div>
	</div>

	<!-- Settings panels -->
	<div class="grid gap-6 lg:grid-cols-2">
		<!-- Haut gauche: Informations personnelles -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Informations personnelles</h2>
				<p class="mt-1 text-xs text-slate-500">
					Les informations personnelles ne peuvent pas être modifiées ici
				</p>
			</div>
			<div class="grid gap-4 px-6 py-5">
				<div class="space-y-2">
					<label for="fullName" class="text-sm font-semibold text-slate-700">Nom complet</label>
					<input
						id="fullName"
						type="text"
						value={fullName}
						disabled
						class="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
					/>
				</div>
				<div class="space-y-2">
					<label for="email" class="text-sm font-semibold text-slate-700">Email</label>
					<input
						id="email"
						type="email"
						value={email}
						disabled
						class="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
					/>
				</div>
				<div class="space-y-2">
					<label for="phone" class="text-sm font-semibold text-slate-700">Téléphone</label>
					<input
						id="phone"
						type="tel"
						value={phone}
						disabled
						class="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
					/>
				</div>
				<div class="space-y-2">
					<label for="classe" class="text-sm font-semibold text-slate-700">Classe</label>
					<input
						id="classe"
						type="text"
						value={classe}
						disabled
						class="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
					/>
				</div>
			</div>
			<button
				type="button"
				class="m-6 rounded-full border border-slate-200 bg-red-500 px-4 py-2 text-sm font-semibold text-slate-700 text-white hover:bg-red-600"
				on:click={delteAccount}
			>
				Supprimer le compte
			</button>
		</div>

		<!-- Haut droite: Préférences de notification -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Préférences de notification</h2>
			</div>
			<div class="space-y-4 px-6 py-5">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-semibold text-slate-700">Notifications email</p>
						<p class="text-xs text-slate-500">Recevoir les alertes par email</p>
					</div>
					<label class="relative inline-flex cursor-pointer items-center">
						<input type="checkbox" bind:checked={notifEmail} class="peer sr-only" />
						<span
							class="peer h-6 w-11 rounded-full bg-slate-200 peer-checked:bg-slate-900 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"
						></span>
					</label>
				</div>
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-semibold text-slate-700">Notifications SMS</p>
						<p class="text-xs text-slate-500">Recevoir les alertes par SMS</p>
					</div>
					<label class="relative inline-flex cursor-pointer items-center">
						<input type="checkbox" bind:checked={notifSms} class="peer sr-only" />
						<span
							class="peer h-6 w-11 rounded-full bg-slate-200 peer-checked:bg-slate-900 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"
						></span>
					</label>
				</div>
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-semibold text-slate-700">Rappels d'absence</p>
						<p class="text-xs text-slate-500">Rappel automatique pour justifier</p>
					</div>
					<label class="relative inline-flex cursor-pointer items-center">
						<input type="checkbox" bind:checked={reminders} class="peer sr-only" />
						<span
							class="peer h-6 w-11 rounded-full bg-slate-200 peer-checked:bg-slate-900 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"
						></span>
					</label>
				</div>
			</div>
		</div>

		<!-- Bas gauche: Sécurité -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Sécurité</h2>
			</div>
			<div class="grid gap-4 px-6 py-5">
				<div class="space-y-2">
					<label for="oldPassword" class="text-sm font-semibold text-slate-700"
						>Ancien mot de passe</label
					>
					<input
						id="oldPassword"
						type="password"
						bind:value={oldPassword}
						class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
						placeholder="Entrez votre ancien mot de passe"
					/>
				</div>
				<div class="space-y-2">
					<label for="newPassword" class="text-sm font-semibold text-slate-700"
						>Nouveau mot de passe</label
					>
					<input
						id="newPassword"
						type="password"
						bind:value={newPassword}
						class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
						placeholder="Entrez votre nouveau mot de passe"
					/>
				</div>
				<div class="space-y-2">
					<label for="confirmPassword" class="text-sm font-semibold text-slate-700"
						>Confirmer nouveau mot de passe</label
					>
					<input
						id="confirmPassword"
						type="password"
						bind:value={confirmPassword}
						class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
						placeholder="Confirmez votre nouveau mot de passe"
					/>
				</div>
				<div class="flex items-center justify-end">
					<button
						type="button"
						on:click={changePassword}
						class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
					>
						Modifier le mot de passe
					</button>
				</div>
			</div>
		</div>

		<!-- Bas droite: Contact d'urgence -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<div class="flex items-center justify-between">
					<div>
						<h2 class="text-sm font-semibold text-slate-700">
							Contact{emergencyContacts.length > 1 ? 's' : ''} d'urgence
						</h2>
						{#if emergencyContacts.length > 0}
							<p class="mt-1 text-xs text-slate-500">
								Contact {currentContactIndex + 1} sur {emergencyContacts.length}
							</p>
						{/if}
					</div>
				</div>
			</div>

			{#if isLoadingContacts}
				<div class="px-6 py-8 text-center">
					<p class="text-slate-500">Chargement...</p>
				</div>
			{:else if emergencyContacts.length === 0 && !isAddingContact}
				<div class="px-6 py-8 text-center">
					<p class="mb-4 text-slate-500">Aucun contact d'urgence enregistré</p>
					<button
						type="button"
						class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
						on:click={() => (isAddingContact = true)}
					>
						<i class="fa-solid fa-plus mr-2"></i>Ajouter un contact
					</button>
				</div>
			{:else if isAddingContact}
				<div class="grid gap-4 px-6 py-5">
					<div class="space-y-2">
						<label for="newName" class="text-sm font-semibold text-slate-700">Nom du contact</label>
						<input
							id="newName"
							type="text"
							bind:value={newContactForm.name}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
						/>
					</div>
					<div class="space-y-2">
						<label for="newRelation" class="text-sm font-semibold text-slate-700">Relation</label>
						<input
							id="newRelation"
							type="text"
							bind:value={newContactForm.relation}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
							placeholder="ex: Père, Mère, Frère..."
						/>
					</div>
					<div class="space-y-2">
						<label for="newPhone" class="text-sm font-semibold text-slate-700">Téléphone</label>
						<input
							id="newPhone"
							type="tel"
							bind:value={newContactForm.phone}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
						/>
					</div>
					<div class="space-y-2">
						<label for="newEmail" class="text-sm font-semibold text-slate-700">Email</label>
						<input
							id="newEmail"
							type="email"
							bind:value={newContactForm.email}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
						/>
					</div>
					<div class="flex items-center justify-end gap-2">
						<button
							type="button"
							class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
							on:click={() => (isAddingContact = false)}
						>
							Annuler
						</button>
						<button
							type="button"
							class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
							on:click={addEmergencyContact}
						>
							<i class="fa-solid fa-plus mr-2"></i>Ajouter
						</button>
					</div>
				</div>
			{:else}
				{@const currentContact = getCurrentContact()}
				{#if currentContact}
					<div class="grid gap-4 px-6 py-5">
						{#if isEditingCurrentContact}
							<div class="space-y-2">
								<label for="editName" class="text-sm font-semibold text-slate-700"
									>Nom du contact</label
								>
								<input
									id="editName"
									type="text"
									bind:value={currentContact.name}
									class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
								/>
							</div>
							<div class="space-y-2">
								<label for="editRelation" class="text-sm font-semibold text-slate-700"
									>Relation</label
								>
								<input
									id="editRelation"
									type="text"
									bind:value={currentContact.relation}
									class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
								/>
							</div>
							<div class="space-y-2">
								<label for="editPhone" class="text-sm font-semibold text-slate-700">Téléphone</label
								>
								<input
									id="editPhone"
									type="tel"
									bind:value={currentContact.phone}
									class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
								/>
							</div>
							<div class="space-y-2">
								<label for="editEmail" class="text-sm font-semibold text-slate-700">Email</label>
								<input
									id="editEmail"
									type="email"
									bind:value={currentContact.email}
									class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
								/>
							</div>
							<div class="flex items-center justify-end gap-2">
								<button
									type="button"
									class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
									on:click={() => (isEditingCurrentContact = false)}
								>
									Annuler
								</button>
								<button
									type="button"
									class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
									on:click={updateEmergencyContact}
								>
									<i class="fa-solid fa-check mr-2"></i>Enregistrer
								</button>
							</div>
						{:else}
							<div class="space-y-2">
								<p class="text-sm font-semibold text-slate-700">Nom du contact</p>
								<p class="text-sm text-slate-900">{currentContact.name}</p>
							</div>
							<div class="space-y-2">
								<p class="text-sm font-semibold text-slate-700">Relation</p>
								<p class="text-sm text-slate-900">{currentContact.relation}</p>
							</div>
							<div class="space-y-2">
								<p class="text-sm font-semibold text-slate-700">Téléphone</p>
								<p class="text-sm text-slate-900">{currentContact.phone}</p>
							</div>
							<div class="space-y-2">
								<p class="text-sm font-semibold text-slate-700">Email</p>
								<p class="text-sm text-slate-900">{currentContact.email}</p>
							</div>

							<!-- Navigation and actions -->
							<div class="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
								<div class="flex items-center gap-2">
									{#if emergencyContacts.length > 1}
										<button
											type="button"
											disabled={currentContactIndex === 0}
											class="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
											on:click={goToPreviousContact}
											aria-label="Contact précédent"
										>
											<i class="fa-solid fa-chevron-left"></i>
										</button>
										<button
											type="button"
											disabled={currentContactIndex === emergencyContacts.length - 1}
											class="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
											on:click={goToNextContact}
											aria-label="Contact suivant"
										>
											<i class="fa-solid fa-chevron-right"></i>
										</button>
									{/if}
								</div>
								<div class="flex flex-wrap items-center gap-2">
									<button
										type="button"
										class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
										on:click={() => (isAddingContact = true)}
									>
										<i class="fa-solid fa-plus mr-2"></i>Ajouter un contact
									</button>
									<button
										type="button"
										class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
										on:click={() => (isEditingCurrentContact = true)}
									>
										<i class="fa-solid fa-pen mr-2"></i>Modifier
									</button>
									<button
										type="button"
										class="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
										on:click={deleteEmergencyContact}
									>
										<i class="fa-solid fa-trash mr-2"></i>Supprimer
									</button>
								</div>
							</div>
						{/if}
					</div>
				{/if}
			{/if}
		</div>
	</div>

	<!-- Footer actions -->
	<div class="flex items-center justify-end gap-3">
		<button
			type="button"
			class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
		>
			Annuler
		</button>
		<button
			type="button"
			class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
			on:click={savePreferences}
		>
			<i class="fa-solid fa-floppy-disk"></i>
			Enregistrer les modifications
		</button>
	</div>
</section>
