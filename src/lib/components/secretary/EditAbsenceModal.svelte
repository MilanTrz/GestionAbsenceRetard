<script context="module" lang="ts">
  export type AbsenceStatus = 'justifiee' | 'non_justifiee';
</script>

<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let open: boolean = false;

  export let absence: {
    idAbsence: string;
    date: string;
    heure?: string;
    motif: string;
    statut: AbsenceStatus;
  } | null = null;

  const dispatch = createEventDispatcher<{
    save: {
      idAbsence: string;
      date: string;
      heure: string;
      motif: string;
      statut: AbsenceStatus;
    };
    delete: {
		idAbsence: string;
	};
    close: void;
  }>();

  let form = {
    date: '',
    heure: '',
    motif: '',
    statut: 'non_justifiee' as AbsenceStatus
  };

  let saving = false;
  let animateIn = false;

  $: if (absence && open) {
    form = {
      date: absence.date ?? '',
      heure: absence.heure ?? '',
      motif: absence.motif ?? '',
      statut: absence.statut ?? 'non_justifiee'
    };
    setTimeout(() => (animateIn = true), 10);
  }

  $: if (!open) {
    animateIn = false;
  }

  function close() {
    animateIn = false;
    setTimeout(() => dispatch('close'), 180);
  }

  async function save() {
    if (!absence || saving) return;
    saving = true;
    await new Promise((r) => setTimeout(r, 180));
    dispatch('save', {
      idAbsence: absence.idAbsence,
      date: form.date,
      heure: form.heure,
      motif: form.motif,
      statut: form.statut
    });
    saving = false;
  }

  async function remove() {
	if (!absence || saving) return;

	const confirmed = confirm(
		'Supprimer cette absence ? Cette action est irréversible.'
	);

	if (!confirmed) return;

	dispatch('delete', {
		idAbsence: absence.idAbsence
	});
}

  function onOverlayClick() {
    close();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') close();
  }

  $: isJustifiee = form.statut === 'justifiee';
</script>

{#if open && absence}
  <!-- Overlay -->
  <div
    class="overlay"
    class:visible={animateIn}
    on:click={onOverlayClick}
    on:keydown={onKeyDown}
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-label="Modifier l'absence"
  >
    <!-- Panel -->
    <div
      class="panel"
      class:slide-in={animateIn}
      on:click|stopPropagation
      role="document"
    >
      <!-- Header -->
      <div class="panel-header">
        <div class="header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </div>
        <div class="header-text">
          <h2>Modifier l'absence</h2>
          <span class="absence-id">Réf. #{absence.idAbsence}</span>
        </div>
        <button class="close-btn" on:click={close} aria-label="Fermer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Body -->
      <div class="panel-body">

        <!-- Date + Heure -->
        <div class="field-row">
          <div class="field">
            <label for="edit-date">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Date
            </label>
            <input id="edit-date" type="date" bind:value={form.date} />
          </div>

          <div class="field">
            <label for="edit-heure">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              Heure
            </label>
            <input id="edit-heure" type="time" bind:value={form.heure} />
          </div>
        </div>

        <!-- Motif -->
        <div class="field">
          <label for="edit-motif">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
            </svg>
            Motif
          </label>
          <textarea id="edit-motif" rows="3" bind:value={form.motif} placeholder="Motif de l'absence…"></textarea>
        </div>

        <!-- Statut -->
        <div class="field">
          <label>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            Statut
          </label>
          <div class="statut-toggle">
            <button
              class="toggle-option"
              class:active={form.statut === 'non_justifiee'}
              class:danger={form.statut === 'non_justifiee'}
              on:click={() => (form.statut = 'non_justifiee')}
              type="button"
            >
              <span class="toggle-dot"></span>
              Non justifiée
            </button>
            <button
              class="toggle-option"
              class:active={form.statut === 'justifiee'}
              class:success={form.statut === 'justifiee'}
              on:click={() => (form.statut = 'justifiee')}
              type="button"
            >
              <span class="toggle-dot"></span>
              Justifiée
            </button>
          </div>
        </div>

      </div>
        <button
            class="btn-delete"
            on:click={remove}
            type="button"
            disabled={saving}
        >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6"/>
                <path d="M14 11v6"/>
                <path d="M9 6V4h6v2"/>
            </svg>

            Supprimer
        </button>
      <!-- Footer -->
      <div class="panel-footer">
        <button class="btn-cancel" on:click={close} type="button">
          Annuler
        </button>
        <button
          class="btn-save"
          class:loading={saving}
          on:click={save}
          type="button"
          disabled={saving}
        >
          {#if saving}
            <span class="spinner"></span>
            Enregistrement…
          {:else}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            Enregistrer
          {/if}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  /* ── Overlay ── */
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: rgba(15, 23, 42, 0);
    backdrop-filter: blur(0px);
    transition: background 0.2s ease, backdrop-filter 0.2s ease;
  }
  .overlay.visible {
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(4px);
  }

  /* ── Panel ── */
  .panel {
    width: 100%;
    max-width: 480px;
    background: #ffffff;
    border-radius: 20px;
    box-shadow:
      0 0 0 1px rgba(99, 102, 241, 0.08),
      0 8px 32px rgba(15, 23, 42, 0.14),
      0 2px 8px rgba(15, 23, 42, 0.06);
    overflow: hidden;
    opacity: 0;
    transform: translateY(18px) scale(0.97);
    transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .panel.slide-in {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  /* ── Header ── */
  .panel-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 18px 20px 16px;
    border-bottom: 1px solid #f1f5f9;
    background: linear-gradient(135deg, #f8faff 0%, #f1f5f9 100%);
  }

  .header-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
    color: white;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(99, 102, 241, 0.35);
  }

  .header-text {
    flex: 1;
    min-width: 0;
  }

  .header-text h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 650;
    color: #0f172a;
    line-height: 1.3;
    font-family: system-ui, -apple-system, sans-serif;
  }

  .absence-id {
    font-size: 11.5px;
    color: #94a3b8;
    font-family: 'SF Mono', 'Fira Code', monospace;
    letter-spacing: 0.02em;
  }

  .close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #94a3b8;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    flex-shrink: 0;
  }
  .close-btn:hover {
    background: #fee2e2;
    color: #ef4444;
  }

  /* ── Body ── */
  .panel-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .field label {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: system-ui, -apple-system, sans-serif;
  }

  .field input,
  .field textarea {
    width: 100%;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    padding: 9px 12px;
    font-size: 13.5px;
    color: #1e293b;
    background: #f8fafc;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
    font-family: system-ui, -apple-system, sans-serif;
    box-sizing: border-box;
    resize: none;
  }
  .field input:focus,
  .field textarea:focus {
    border-color: #6366f1;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
  }
  .field input::placeholder,
  .field textarea::placeholder {
    color: #cbd5e1;
  }

  /* ── Statut toggle ── */
  .statut-toggle {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .toggle-option {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 14px;
    border-radius: 10px;
    border: 1.5px solid #e2e8f0;
    background: #f8fafc;
    color: #64748b;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: system-ui, -apple-system, sans-serif;
    justify-content: center;
  }
  .toggle-option:hover:not(.active) {
    border-color: #cbd5e1;
    background: #f1f5f9;
  }

  .toggle-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #cbd5e1;
    flex-shrink: 0;
    transition: background 0.15s;
  }

  .toggle-option.active.danger {
    border-color: #fca5a5;
    background: #fff1f2;
    color: #dc2626;
  }
  .toggle-option.active.danger .toggle-dot {
    background: #ef4444;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
  }

  .toggle-option.active.success {
    border-color: #86efac;
    background: #f0fdf4;
    color: #16a34a;
  }
  .toggle-option.active.success .toggle-dot {
    background: #22c55e;
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2);
  }

  /* ── Footer ── */
  .panel-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 14px 20px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .btn-cancel {
    padding: 9px 18px;
    border-radius: 10px;
    border: 1.5px solid #e2e8f0;
    background: white;
    color: #475569;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    font-family: system-ui, -apple-system, sans-serif;
  }
  .btn-cancel:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #1e293b;
  }

  .btn-save {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 20px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
    color: white;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s, transform 0.1s, box-shadow 0.15s;
    font-family: system-ui, -apple-system, sans-serif;
    box-shadow: 0 2px 8px rgba(99, 102, 241, 0.35);
  }
  .btn-save:hover:not(:disabled) {
    opacity: 0.92;
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
  }
  .btn-save:active:not(:disabled) {
    transform: translateY(0);
  }
  .btn-save:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  .btn-delete {
	display: flex;
	align-items: center;
	gap: 7px;
	padding: 9px 16px;
	border-radius: 10px;
	border: 1.5px solid #fecaca;
	background: #fff1f2;
	color: #dc2626;
	font-size: 13.5px;
	font-weight: 600;
	cursor: pointer;
	transition:
		background 0.15s,
		border-color 0.15s,
		transform 0.1s;
	font-family: system-ui, -apple-system, sans-serif;
	margin-right: auto;
}

.btn-delete:hover:not(:disabled) {
	background: #ffe4e6;
	border-color: #fca5a5;
	transform: translateY(-1px);
}

.btn-delete:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}

  /* ── Spinner ── */
  .spinner {
    width: 13px;
    height: 13px;
    border: 2px solid rgba(255, 255, 255, 0.4);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    flex-shrink: 0;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* ── Mobile ── */
  @media (max-width: 480px) {
    .panel {
      border-radius: 16px;
    }
    .field-row {
      grid-template-columns: 1fr;
    }
  }
</style>