<script lang="ts">
  import { onMount } from 'svelte';

  type LogFile = {
	  date: string;
	  filename: string;
	  content: string;
	  lines: string[];
  };

  let logs: LogFile[] = [];
  let loading = true;
  let error = '';
  let search = '';
  let currentPage = 1;
  const pageSize = 4;

  const LOGS_API = '/api/admin/logs';

  function getErrorMessage(error: unknown) {
	  return error instanceof Error ? error.message : 'Erreur inconnue lors du chargement des logs';
  }

  function normalize(value: string) {
    return value.trim().toLowerCase();
  }

  $: normalizedSearch = normalize(search);
  $: filteredLogs = logs.filter((logFile) => {
    const searchableText = `${logFile.date} ${logFile.filename} ${logFile.content}`.toLowerCase();
    return searchableText.includes(normalizedSearch);
  });
  $: totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  $: if (currentPage > totalPages) {
    currentPage = totalPages;
  }
  $: startIndex = (currentPage - 1) * pageSize;
  $: paginatedLogs = filteredLogs.slice(startIndex, startIndex + pageSize);
  $: visibleStart = filteredLogs.length === 0 ? 0 : startIndex + 1;
  $: visibleEnd = Math.min(startIndex + pageSize, filteredLogs.length);

  function resetPagination() {
    currentPage = 1;
  }

  function handleSearchInput(event: Event) {
    const target = event.currentTarget as HTMLInputElement | null;
    search = target?.value ?? '';
    currentPage = 1;
  }

  function goToPreviousPage() {
    currentPage = Math.max(1, currentPage - 1);
  }

  function goToNextPage() {
    currentPage = Math.min(totalPages, currentPage + 1);
  }

  onMount(async () => {
	  try {
		  const res = await fetch(LOGS_API);
		  const data: { logs?: LogFile[]; message?: string } = await res.json();

		  if (!res.ok) {
			  throw new Error(data.message ?? 'Erreur lors du chargement des logs');
		  }

		  logs = data.logs ?? [];
		  currentPage = 1;
    } catch (caught: unknown) {
      error = getErrorMessage(caught);
	  } finally {
		  loading = false;
	  }
  });
</script>



<section class="h-full w-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
  <div class="mb-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div class="space-y-1">
      <h4 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2a2 2 0 012-2h2a2 2 0 012 2v2m-6 4h6a2 2 0 002-2v-6a2 2 0 00-2-2h-2a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
        Logs du système
      </h4>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label class="relative w-full sm:w-[22rem]">
        <span class="sr-only">Filtrer les logs</span>
        <input
          type="text"
          value={search}
          on:input={handleSearchInput}
          placeholder="Filtrer par date, nom de fichier ou contenu"
          class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {#if search}
          <button
            type="button"
            class="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition hover:text-gray-600"
            on:click={() => {
			search = '';
			resetPagination();
		  }}
            aria-label="Effacer le filtre"
          >
            ✕
          </button>
        {/if}
      </label>
    </div>
  </div>

  {#if loading}
    <div class="flex items-center gap-2 text-gray-500 animate-pulse">
      <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg>
      Chargement...
    </div>
  {:else if error}
    <div class="my-4 rounded-lg border border-red-300 bg-red-100 px-4 py-2 text-red-500">
      {error}
    </div>
  {:else}
    <div class="space-y-4">
      {#if logs.length === 0}
        <div class="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-sm text-gray-600">
          Aucun fichier de log trouvé dans le dossier `logs`.
        </div>
      {:else if filteredLogs.length === 0}
        <div class="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-sm text-gray-600">
          Aucun log ne correspond au filtre actuel.
        </div>
      {:else}
        <div class="grid gap-4 xl:grid-cols-2">
          {#each paginatedLogs as logFile (logFile.filename)}
          <section class="rounded-lg border border-gray-200 bg-gray-50 shadow-sm">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3">
                <div>
                  <h3 class="text-sm font-semibold text-gray-900">{logFile.date}</h3>
                </div>
                <span class="rounded-md bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700">
                  {logFile.lines.length} ligne{logFile.lines.length > 1 ? 's' : ''}
                </span>
              </div>

              <pre class="max-h-[360px] overflow-auto whitespace-pre-wrap bg-white px-4 py-3 font-mono text-sm leading-6 text-gray-800">{logFile.content}</pre>
            </section>
          {/each}
        </div>

        <div class="flex flex-col gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div class="text-sm text-gray-600">
            Affichage de {visibleStart} à {visibleEnd} sur {filteredLogs.length} fichier{filteredLogs.length > 1 ? 's' : ''}
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
              on:click={goToPreviousPage}
              disabled={currentPage === 1}
            >
              Précédent
            </button>

            <span class="min-w-20 text-center text-sm font-medium text-gray-700">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              class="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
              on:click={goToNextPage}
              disabled={currentPage === totalPages}
            >
              Suivant
            </button>
          </div>
        </div>
      {/if}
    </div>
  {/if}
</section>
