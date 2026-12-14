<script>
  import { signIn } from './store.svelte.js';
  import { guessRepo } from './github.js';

  let { close } = $props();

  let dialog;
  let repo = $state(guessRepo());
  let branch = $state('main');
  let token = $state('');
  let remember = $state(true);
  let busy = $state(false);
  let error = $state('');

  $effect(() => { dialog.showModal(); });

  async function submit(e) {
    e.preventDefault();
    busy = true;
    error = '';
    try {
      await signIn({ token: token.trim(), repo: repo.trim(), branch: branch.trim() || 'main' }, remember);
      close();
    } catch (err) {
      error = err.message;
    } finally {
      busy = false;
    }
  }
</script>

<dialog bind:this={dialog} onclose={close}>
  <form onsubmit={submit}>
    <h2>Owner sign-in</h2>
    <p class="muted">
      Editing saves straight to the GitHub repository, so it needs a GitHub access token that can
      write to it. The README explains how to make one.
    </p>
    <label>Repository (owner/name)
      <input bind:value={repo} placeholder="your-name/poetry" required />
    </label>
    <label>Branch
      <input bind:value={branch} required />
    </label>
    <label>GitHub access token
      <input type="password" bind:value={token} autocomplete="off" required />
    </label>
    <label class="check">
      <input type="checkbox" bind:checked={remember} /> Remember me on this device
    </label>
    <p class="err" role="alert">{error}</p>
    <div class="tools">
      <button class="btn primary" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
      <button type="button" class="btn" onclick={() => dialog.close()}>Cancel</button>
    </div>
  </form>
</dialog>
