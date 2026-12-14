<script>
  import { app, savePoem, deletePoem, addSession } from './store.svelte.js';

  let { poem = null, character = '', done } = $props();

  const NEW = '__new__';
  // svelte-ignore state_referenced_locally
  let who = $state(poem?.character ?? (character || app.data.characters[0]?.id || ''));
  // svelte-ignore state_referenced_locally
  let where = $state(poem?.session ?? (app.data.sessions.at(-1)?.id || NEW));
  let newTitle = $state('');
  // svelte-ignore state_referenced_locally
  let text = $state(poem?.text ?? 'Stanza #1\n');

  let ready = $derived(who && text.trim() && (where !== NEW || newTitle.trim()));

  function submit(e) {
    e.preventDefault();
    if (!ready) return;
    const sessionId = where === NEW ? addSession(newTitle.trim()) : where;
    savePoem(poem, { character: who, session: sessionId, text: text.trim() });
    done();
  }

  function remove() {
    if (confirm('Delete this poem?')) {
      deletePoem(poem);
      done();
    }
  }
</script>

<form class="editor" onsubmit={submit}>
  <div class="row2">
    <label>Character
      <select bind:value={who}>
        {#each app.data.characters as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
      </select>
    </label>
    <label>Session
      <select bind:value={where}>
        {#each app.data.sessions as s (s.id)}<option value={s.id}>{s.title}</option>{/each}
        <option value={NEW}>+ New session…</option>
      </select>
    </label>
  </div>
  {#if where === NEW}
    <label>New session title
      <input bind:value={newTitle} placeholder="e.g. The Trial" />
    </label>
  {/if}
  <label>Poem
    <textarea bind:value={text} spellcheck="true"></textarea>
  </label>
  <p class="hint">
    Put “Stanza #1” on its own line to start a stanza. Wrap a word in *asterisks* for italics.
  </p>
  <div class="tools">
    <button class="btn primary" disabled={!ready}>Done</button>
    <button type="button" class="btn" onclick={done}>Cancel</button>
    {#if poem}<button type="button" class="btn danger" onclick={remove}>Delete poem</button>{/if}
  </div>
</form>
