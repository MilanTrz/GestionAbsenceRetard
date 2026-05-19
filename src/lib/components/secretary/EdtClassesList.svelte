<script lang="ts">
	type Group = {
		name: string;
		id: number;
	};

	let selectedGroup = '';
	let events: any[] = [];

	let loading = false;
	let error = '';

	// semaine courante (lundi)
	let currentWeekStart: Date = getMonday(new Date());

	export const GROUPS = [
		{ name: 'BUT3 AGED', id: 6048 },
		{ name: 'BUT3 DACS', id: 6136 },
		{ name: 'BUT3 RA1', id: 6159 },
		{ name: 'BUT3 RA1A', id: 6161 },
		{ name: 'BUT3 RA1B', id: 6163 },
		{ name: 'BUT3 RA2', id: 6160 },
		{ name: 'BUT3 RA2A', id: 6165 },
		{ name: 'BUT3 RA2B', id: 6168 },
		{ name: 'BUT3 RA3', id: 14043 },
		{ name: 'BUT3 RA3A', id: 14059 },
		{ name: 'BUT3 RA3B', id: 14064 }
	];

	async function loadGroup(groupName: string) {
		selectedGroup = groupName;

		loading = true;
		error = '';
		events = [];

		try {
			const res = await fetch(`/api/edt/${encodeURIComponent(groupName)}`);
			const data = await res.json();

			if (!res.ok) {
				error = data.error ?? 'Erreur';
				return;
			}

			events = data.events ?? [];
			currentWeekStart = getMonday(new Date());
		} catch (e: any) {
			error = String(e);
		} finally {
			loading = false;
		}
	}

	function formatHour(date: string) {
		return new Date(date).toLocaleTimeString('fr-FR', {
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function getMonday(date: Date) {
		const d = new Date(date);
		const day = d.getDay(); // 0 = dimanche
		const diff = d.getDate() - day + (day === 0 ? -6 : 1);
		return new Date(d.setDate(diff));
	}

	function addDays(date: Date, days: number) {
		const d = new Date(date);
		d.setDate(d.getDate() + days);
		return d;
	}

	function nextWeek() {
		currentWeekStart = addDays(currentWeekStart, 7);
	}

	function prevWeek() {
		currentWeekStart = addDays(currentWeekStart, -7);
	}

	function isSameDay(a: Date, b: Date) {
		return (
			a.getFullYear() === b.getFullYear() &&
			a.getMonth() === b.getMonth() &&
			a.getDate() === b.getDate()
		);
	}

	// events filtrés semaine
	$: weekEvents = events.filter(e => {
		const d = new Date(e.start);
		const weekEnd = addDays(currentWeekStart, 5);
		return d >= currentWeekStart && d <= weekEnd;
	});

	// groupement par jour (lun -> ven)
	$: weekDays = Array.from({ length: 5 }).map((_, i) => {
		const day = addDays(currentWeekStart, i);
		return {
			date: day,
			events: weekEvents.filter(e => isSameDay(new Date(e.start), day))
		};
	});
</script>

<div class="grid grid-cols-[260px_1fr] gap-6">

	<!-- SIDEBAR -->
	<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
		<h2 class="mb-4 text-lg font-semibold text-slate-900">
			Groupes
		</h2>

		<div class="space-y-2">
			{#each GROUPS as group}
				<button
					class="w-full rounded-lg border px-3 py-2 text-left text-sm hover:bg-slate-100"
					class:bg-indigo-100={selectedGroup === group.name}
					on:click={() => loadGroup(group.name)}
				>
					{group.name}
				</button>
			{/each}
		</div>
	</div>

	<!-- EDT -->
	<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

		{#if !selectedGroup}
			<p class="text-sm text-slate-500">Sélectionne un groupe.</p>

		{:else if loading}
			<p class="text-sm text-slate-500">Chargement...</p>

		{:else if error}
			<p class="text-sm text-red-600">{error}</p>

		{:else}

			<!-- NAV SEMAINE -->
			<div class="mb-4 flex items-center justify-between">
				<button class="rounded border px-3 py-1" on:click={prevWeek}>
					←
				</button>

				<h2 class="text-lg font-semibold">
					Semaine du {currentWeekStart.toLocaleDateString('fr-FR')}
				</h2>

				<button class="rounded border px-3 py-1" on:click={nextWeek}>
					→
				</button>
			</div>

			<!-- TABLE EDT -->
			<div class="grid grid-cols-5 gap-2">

				{#each weekDays as day}
					<div class="rounded-xl border p-2 min-h-[200px]">
						<div class="mb-2 text-sm font-semibold text-slate-700">
							{day.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
						</div>

						<div class="space-y-2">
							{#each day.events as event}
								<div class="rounded-lg border p-2 text-xs">
									<div class="font-medium">{event.title}</div>
									<div>{formatHour(event.start)}</div>
									<div class="text-slate-500">{event.location}</div>
								</div>
							{/each}

							{#if day.events.length === 0}
								<p class="text-xs text-slate-400">Aucun cours</p>
							{/if}
						</div>
					</div>
				{/each}
			</div>

		{/if}
	</div>
</div>	