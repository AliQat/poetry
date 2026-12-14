<script>
  import {
    app, load, readHash, href, character, session,
    poemsOfCharacter, publish, signOut,
  } from './lib/store.svelte.js';
  import { opinionLevel } from './lib/opinion.js';
  import Verse from './lib/Verse.svelte';
  import PoemForm from './lib/PoemForm.svelte';
  import CharacterForm from './lib/CharacterForm.svelte';
  import SessionsForm from './lib/SessionsForm.svelte';
  import SiteForm from './lib/SiteForm.svelte';
  import SignIn from './lib/SignIn.svelte';

  let editing = $state(null);
  let showSignIn = $state(false);
  const done = () => (editing = null);

  readHash();
  load();

  let owner = $derived(!!app.auth);
  let who = $derived(app.data ? (character(app.route.id) ?? app.data.characters[0]) : null);
  let poems = $derived(who ? poemsOfCharacter(who.id) : []);

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00');
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  $effect(() => { if (app.data?.title) document.title = app.data.title; });

  function onhashchange() {
    readHash();
    editing = null;
    window.scrollTo(0, 0);
  }
  function onbeforeunload(e) {
    if (app.dirty) e.preventDefault();
  }
  function open(what) {
    editing = what;
    window.scrollTo(0, 0);
  }
  function leave() {
    if (!app.dirty || confirm('You have unpublished changes. Sign out and discard them?')) {
      signOut();
      editing = null;
      load();
    }
  }
</script>

<svelte:window {onhashchange} {onbeforeunload} />

<header class="masthead">
  {#if app.data?.subtitle}<p class="eyebrow">{app.data.subtitle}</p>{/if}
  <h1>{app.data?.title ?? 'Foody’s Notebook'}</h1>
</header>

{#if app.error}
  <p class="layout muted">{app.error}</p>
{:else if !app.data}
  <p class="layout muted">Loading the notebook…</p>
{:else}
  <div class="layout">
    <nav class="index" aria-label="Characters">
      <ul>
        {#each app.data.characters as c (c.id)}
          <li>
            <a href={href(c.id)} class="tinted {opinionLevel(c.opinion)}" class:on={c.id === who?.id}>
              <span>{c.name}</span><small>{c.opinion}</small>
            </a>
          </li>
        {/each}
      </ul>
      {#if owner}
        <div class="tools add">
          <button class="btn" onclick={() => open('new-character')}>+ Add character</button>
        </div>
      {/if}
    </nav>

    <main>
      {#if editing === 'site'}
        <SiteForm {done} />
      {:else if editing === 'sessions'}
        <SessionsForm {done} />
      {:else if editing === 'new-character'}
        <CharacterForm {done} />
      {/if}

      {#if who}
        <div class="page-head">
          <h2>{who.name}</h2>
          <p class="facts">
            {#if who.change}<span>Since last update <b>{who.change}</b></span>{/if}
            {#if who.updated}<span>Updated <b>{formatDate(who.updated)}</b></span>{/if}
          </p>
          {#if owner}
            <div class="tools">
              <button class="btn" onclick={() => (editing = 'character')}>Edit character</button>
              <button class="btn" onclick={() => (editing = 'new-poem')}>+ Add poem</button>
            </div>
          {/if}
        </div>
        {#if editing === 'character'}<CharacterForm character={who} {done} />{/if}
        {#if editing === 'new-poem'}<PoemForm character={who.id} {done} />{/if}
      {/if}

      {#each poems as poem (poem.id)}
        {#if editing === `poem:${poem.id}`}
          <PoemForm {poem} {done} />
        {:else}
          <article class="poem">
            <h3>{session(poem.session)?.title ?? 'Untitled'}</h3>
            <Verse text={poem.text} />
            {#if owner}
              <div class="tools">
                <button class="btn" onclick={() => (editing = `poem:${poem.id}`)}>Edit poem</button>
              </div>
            {/if}
          </article>
        {/if}
      {:else}
        <p class="empty">No verses here yet.</p>
      {/each}
    </main>
  </div>

  <footer class="foot">
    {#if app.data.note}<p class="note">{app.data.note}</p>{/if}
    {#if !owner}
      <p><button class="linkish" onclick={() => (showSignIn = true)}>Owner sign-in</button></p>
    {/if}
  </footer>
{/if}

{#if owner}
  <div class="ownerbar">
    <span class="status" class:dirty={app.dirty} role="status">
      {#if app.saving}Publishing…
      {:else if app.dirty}Unpublished changes
      {:else}{app.notice || `Editing ${app.auth.repo}`}{/if}
    </span>
    {#if app.dirty && app.notice}<span class="status err">{app.notice}</span>{/if}
    <button class="btn" onclick={() => open('sessions')}>Sessions</button>
    <button class="btn" onclick={() => open('site')}>Site text</button>
    <button class="btn primary" disabled={!app.dirty || app.saving} onclick={publish}>Publish changes</button>
    <button class="btn" onclick={leave}>Sign out</button>
  </div>
{/if}

{#if showSignIn}
  <SignIn close={() => (showSignIn = false)} />
{/if}
