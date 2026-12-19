<script lang="ts">
  import { onMount } from 'svelte';
  import { LogIn, UserRound } from '@lucide/svelte';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import { scoreBand, scoreBandStyles } from '../lib/scores';
  import { withBase } from '../utils/base';

  onMount(() => {
    void loadProfile();
  });

  const student = $derived(sessionState.student);
  const problems = $derived(sessionState.problems);
  const totalAttempts = $derived(
    problems.reduce((sum, problem) => sum + problem.attempts, 0),
  );

  function initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
</script>

{#if !sessionState.loaded}
  <div class="jp-empty">Caricamento del profilo…</div>
{:else if sessionState.mode === 'student' && student}
  <section class="jp-profile-card" style="--hue: 200">
    <span class="jp-avatar" aria-hidden="true">{initials(student.name)}</span>
    <div class="min-w-0">
      <h2 class="jp-profile-name">{student.name}</h2>
      <p class="jp-profile-meta">
        {#if student.className}Classe {student.className} · {/if}
        {problems.length}
        {problems.length === 1 ? 'problema iniziato' : 'problemi iniziati'}
        {#if totalAttempts > 0}
          · {totalAttempts} {totalAttempts === 1 ? 'tentativo' : 'tentativi'}
        {/if}
      </p>
    </div>
  </section>

  <section class="jp-profile-section">
    <h2>I tuoi progressi</h2>
    <p>Miglior punteggio ottenuto in ogni problema a cui hai partecipato.</p>

    {#if problems.length === 0}
      <div class="jp-profile-empty">
        <p>Non hai ancora svolto nessun problema.</p>
        <a href={withBase('/')} class="o-btn-primary">Vai ai problemi</a>
      </div>
    {:else}
      <ul class="jp-progress-list">
        {#each problems as problem (problem.slug)}
          {@const band = scoreBand(problem.percent)}
          {@const styles = scoreBandStyles[band]}
          <li class="jp-progress-row">
            <div class="jp-progress-top">
              <a href={withBase(`/problems/${problem.slug}`)} class="jp-progress-title">
                {problem.title}
              </a>
              <span class="jp-progress-badges">
                {#if problem.hasOldTestSet}
                  <span
                    class="jp-badge is-warn"
                    title="Alcune sottomissioni usano una versione precedente dei testcase; il punteggio resta congelato."
                  >
                    Test precedenti
                  </span>
                {/if}
                <span class={`jp-badge ${styles.badge}`}>{problem.percent}%</span>
              </span>
            </div>
            <div class="jp-bar">
              <div
                class={`jp-bar-fill ${styles.bar}`}
                style={`width: ${problem.percent}%`}
              ></div>
            </div>
            <div class="jp-progress-foot">
              <span>Miglior punteggio: {problem.bestScore}/{problem.bestMaxScore}</span>
              <span>
                {problem.attempts}
                {problem.attempts === 1 ? 'tentativo' : 'tentativi'}
              </span>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{:else}
  <section class="m-auth-card" style="text-align:center">
    <UserRound class="mx-auto size-8 text-text-secondary" aria-hidden="true" />
    <h2 class="mt-3">Profilo non disponibile</h2>
    <p class="m-auth-lead" style="margin-top:0.5rem">
      Accedi con il tuo codice personale per vedere i tuoi progressi e salvare le
      sottomissioni.
    </p>
    <a href={withBase('/accedi/')} class="o-btn-primary" style="margin-top:1.1rem">
      <LogIn class="size-4" aria-hidden="true" />
      Accedi
    </a>
  </section>
{/if}
