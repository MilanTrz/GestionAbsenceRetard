<script lang="ts">
	import type { User } from '$lib/models/User';
	import Modal from '$lib/components/modal.svelte';
	import { onMount } from 'svelte';

	let totalUser = 0;
	let totalTeacher = 0;
	let totalManager = 0;
	let isModal = false;

	let userName = '';
	let userLastName = '';
	let userPassword = '';
	let userPhone = '';
	let userEmail = '';
	let userRole = '';

    let tabUser: User[];

	function handleClose() {
		isModal = false;
	}

	function addUser() {
		userRole = 'ETUDIANT';
		isModal = true;
	}

	async function handleSaveAddUser() {
        const year = new Date().getFullYear().toString().slice(-2);
        const randomPart = Math.floor(Math.random() * 100000)
        .toString()
        .padStart(5, "0");
        const userId = Number(`1${year}${randomPart}`);
		isModal = false;

        let user : User = {id : userId,name: userName, lastName: userLastName, password: userPassword, phone: userPhone, univEmail: userEmail, role : userRole}
        await fetch ('/api/User/createUser',{
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				data:user
			})
        });

	}
    async function getAllUser(){
        const response = await fetch('/api/User/findAll',{
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        })
        tabUser = await response.json();
    }
    onMount(() => {
        getAllUser();
    });
</script>

<section>
	<div>
		<div>
			<img
				src="/src/lib/assets/adminInterface/logoAdminInterfaceUserManager.png"
				alt="logoGestionUtilisateur"
			/>
			<h4>Gestion des utilisateurs</h4>
			<button on:click={addUser}>+Ajouter</button>
			<Modal
				openModal={isModal}
				onClose={handleClose}
				onSave={handleSaveAddUser}
				title="Ajouter un utilisateur"
			>
				<div class="flex flex-col gap-4">
					<div class="flex flex-col gap-1.5">
						<label for="name" class="text-sm font-medium text-gray-700">
							Prénom de l'utilisateur
						</label>
						<input
							id="name"
							type="email"
							bind:value={userName}
							placeholder="Jean"
							class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>

					<div class="flex flex-col gap-1.5">
						<label for="lastName" class="text-sm font-medium text-gray-700">
							Nom de l'utilisateur
						</label>
						<input
							id="lastName"
							type="text"
							bind:value={userLastName}
							placeholder="Dupont"
							class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>

					<div class="flex flex-col gap-1.5">
						<label for="email" class="text-sm font-medium text-gray-700">
							Email de l'utilisateur
						</label>
						<input
							id="email"
							type="text"
							bind:value={userEmail}
							placeholder="jeandupont@etu..."
							class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>

					<div class="flex flex-col gap-1.5">
						<label for="password" class="text-sm font-medium text-gray-700">
							Mot de passe de l'utilisateur
						</label>
						<input
							id="password"
							type="password"
							bind:value={userPassword}
							placeholder="••••••••"
							class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>

					<div class="flex flex-col gap-1.5">
						<label for="phone" class="text-sm font-medium text-gray-700">
							Téléphone de l'utilisateur
						</label>
						<input
							id="phone"
							type="tel"
							bind:value={userPhone}
							placeholder="+33 6 56 46 49 92"
							class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>
				</div>
			</Modal>
		</div>
        <div>
            {#each tabUser as  user}
            <div>
                <p>{user.name} + {user.lastName}</p>
            </div>
            {/each}
        </div>
		<div>
			<p>{totalUser}</p>
			<p>Étudiants</p>
			<p>{totalTeacher}</p>
			<p>Enseignants</p>
			<p>{totalManager}</p>
			<p>Responsables</p>
		</div>
	</div>
</section>
<section></section>
<section></section>
