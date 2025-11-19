<script lang="ts">
	import type { User } from '$lib/models/User';
	import Modal from '$lib/components/modal.svelte';
	import { onMount } from 'svelte';
	import type { Formation } from '$lib/models/Formation';

	let totalUser = 0;
	let totalTeacher = 0;
	let totalManager = 0;
	let isModal = false;
	let isModalAffectUser = false;

	let userName = '';
	let userLastName = '';
	let userPassword = '';
	let userPhone = '';
	let userEmail = '';
	let userRole = '';

    let tabUser: User[];
	let tabFormations: Formation[] = [];

	function handleClose() {
		isModal = false;
		isModalAffectUser = false;
	}

	function addUser() {
		userRole = 'ETUDIANT';
		isModal = true;
	}
	function affectStudent(){
		isModalAffectUser = true;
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
        const result = await response.json();
		tabUser = result.userTab
    }
	async function getStatsUserCount(){
		const response = await fetch('/api/Statistics/UserCount',{
			method: 'GET',
			headers: { 'Content-Type': 'application/json' },
		})
		const result = await response.json();
		totalUser = result.totalStudent ?? 0;
		totalTeacher = result.totalTeacher ?? 0;
		totalManager = result.totalManager ?? 0;
	}

	async function getStudentFormation(){
		const response = await fetch('/api/Statistics/StudentFormationCount',{
			method: 'GET',
			headers: { 'Content-Type': 'application/json' },
		})
		const result = await response.json();
		console.log(result)
		tabFormations = result.formations;

	}
    onMount(() => {
        getAllUser();
		getStatsUserCount();
		getStudentFormation();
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
<section>
	<div>
		<img src="/src/lib/assets/adminInterface/logoAdminInterfaceStudentAffect.png" alt="logoStudentAffect"/>
		<h4>Affectation Etudiants</h4>
		<button on:click={affectStudent}>Affecter</button>
	</div>
	<div>
		 {#each tabFormations as formation}
    <div class="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div class="flex justify-between items-center mb-3">
            <h3 class="text-base font-semibold text-gray-900">{formation.nom}</h3>
            <span class="text-sm text-gray-500">{formation.annee}-{formation.annee + 1}</span>
        </div>
        
        <div class="space-y-2">
            {#each formation.groupes as groupe}
            <div class="flex items-center gap-2 text-sm text-gray-600">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/>
                </svg>
                <span>{groupe.nom}: {groupe.nombreEtudiants} étudiants</span>
            </div>
            {/each}
        </div>
    </div>
    {/each}
	</div>
</section>
<section></section>
