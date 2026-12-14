<script>
  import { app, go, saveCharacter, deleteCharacter, poemsOfCharacter } from './store.svelte.js';

  let { character = null, done } = $props();

  // Copying a prop into $state is apparently a crime now, so runes make us
  // apologise with a svelte-ignore on every single line. Three of them. For a form.
  // svelte-ignore state_referenced_locally
  let name = $state(character?.name ?? '');
  // svelte-ignore state_referenced_locally
  let opinion = $state(character?.opinion ?? 'Neutral');
  // svelte-ignore state_referenced_locally
  let change = $state(character?.change ?? 'Never Met');

  const used = (key, basics) => [...new Set([...basics, ...app.data.characters.map((c) => c[key])])].filter(Boolean);
  const opinions = used('opinion', ['Adore', 'Really Like', 'Like', 'Acquaintance', 'Neutral', 'Dislike', 'Abhor']);
  const changes = used('change', ['Improved', 'No Change', 'Worsened', 'Never Met']);

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const id = saveCharacter(character, { name: name.trim(), opinion: opinion.trim(), change: change.trim() });
    done();
    go(id);
  }

  function remove() {
    const n = poemsOfCharacter(character.id).length;
    const extra = n ? ` and their ${n} poem${n === 1 ? '' : 's'}` : '';
    if (confirm(`Delete ${character.name}${extra}?`)) {
      deleteCharacter(character);
      done();
      go();
    }
  }
</script>

<form class="editor" onsubmit={submit}>
  <label>Name <input bind:value={name} /></label>
  <div class="row2">
    <label>Opinion
      <input bind:value={opinion} list="opinions" />
      <datalist id="opinions">{#each opinions as o}<option value={o}></option>{/each}</datalist>
    </label>
    <label>Change since last update
      <input bind:value={change} list="changes" />
      <datalist id="changes">{#each changes as c}<option value={c}></option>{/each}</datalist>
    </label>
  </div>
  <p class="hint">“Last updated” is set to today automatically whenever you change a character or their poems.</p>
  <div class="tools">
    <button class="btn primary" disabled={!name.trim()}>Done</button>
    <button type="button" class="btn" onclick={done}>Cancel</button>
    {#if character}<button type="button" class="btn danger" onclick={remove}>Delete character</button>{/if}
  </div>
</form>
