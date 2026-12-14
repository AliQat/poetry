<script>
  import { app, saveSessions, poemCountOfSession } from './store.svelte.js';

  let { done } = $props();
  let list = $state(app.data.sessions.map((s) => ({ id: s.id, title: s.title })));
  let ready = $derived(list.every((s) => s.title.trim()));

  function move(i, step) {
    const to = i + step;
    if (to < 0 || to >= list.length) return;
    const [item] = list.splice(i, 1);
    list.splice(to, 0, item);
  }

  function remove(i) {
    const s = list[i];
    const n = s.id ? poemCountOfSession(s.id) : 0;
    const extra = n ? ` and the ${n} poem${n === 1 ? '' : 's'} in it` : '';
    if (!n || confirm(`Remove “${s.title}”${extra}?`)) list.splice(i, 1);
  }

  function submit(e) {
    e.preventDefault();
    if (!ready) return;
    saveSessions(list.map((s) => ({ id: s.id, title: s.title.trim() })));
    done();
  }
</script>

<form class="editor" onsubmit={submit}>
  <p class="hint">Sessions, earliest first. Each character's poems appear in this order.</p>
  {#each list as s, i (s)}
    <div class="session-row">
      <input bind:value={s.title} aria-label="Session title" placeholder="Session title" />
      <button type="button" class="btn" onclick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">↑</button>
      <button type="button" class="btn" onclick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move later">↓</button>
      <button type="button" class="btn danger" onclick={() => remove(i)}>Remove</button>
    </div>
  {/each}
  <div class="tools">
    <button type="button" class="btn" onclick={() => list.push({ id: null, title: '' })}>+ Add session</button>
  </div>
  <div class="tools">
    <button class="btn primary" disabled={!ready}>Done</button>
    <button type="button" class="btn" onclick={done}>Cancel</button>
  </div>
</form>
