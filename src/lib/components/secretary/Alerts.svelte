<script lang="ts">
	// Type pour les alertes
	export type Alert = {
		id: string;
		text: string;
		type: 'urgent' | 'attente' | 'info';
	};

	// Liste d'alertes injectée depuis la page parent ou API
	export let alerts: Alert[] = [];

	// Couleurs et icônes selon le type
	const alertStyles = {
		urgent: { bg: 'bg-red-100', text: 'text-red-700', icon: '⚠️' },
		attente: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: '⏰' },
		info: { bg: 'bg-blue-100', text: 'text-blue-700', icon: '🔔' }
	};
</script>

<div class="space-y-2 rounded bg-white p-4 shadow">
	<h2 class="mb-4 font-semibold text-gray-800">Alertes importantes</h2>

	{#each alerts as alert}
		<div
			class={`flex items-center rounded p-2 ${alertStyles[alert.type].bg} ${alertStyles[alert.type].text}`}
		>
			<span class="mr-2">{alertStyles[alert.type].icon}</span>
			<span>{alert.text}</span>
		</div>
	{/each}
</div>
