<script>
  import { app, saveSite } from './store.svelte.js';

  let { done } = $props();
  let title = $state(app.data.title);
  let subtitle = $state(app.data.subtitle);
  let note = $state(app.data.note);

  function submit(e) {
    e.preventDefault();
    saveSite({ title: title.trim(), subtitle: subtitle.trim(), note: note.trim() });
    done();
  }
</script>

<form class="editor" onsubmit={submit}>
  <label>Site title <input bind:value={title} /></label>
  <label>Line above the title <input bind:value={subtitle} /></label>
  <label>Note at the bottom of the page <input bind:value={note} /></label>
  <div class="tools">
    <button class="btn primary">Done</button>
    <button type="button" class="btn" onclick={done}>Cancel</button>
  </div>
</form>
