<script>
  let { text } = $props();

  const STANZA = /^\s*stanza\s*#?\s*\d+\s*$/i;
  const EMPHASIS = /\*([^*\n]+)\*|(?<=^|[\s(])_([^_\n]+)_(?=[\s.,;:!?)]|$)/g;

  function pieces(line) {
    const out = [];
    let last = 0;
    for (const m of line.matchAll(EMPHASIS)) {
      if (m.index > last) out.push({ text: line.slice(last, m.index) });
      out.push({ text: m[1] ?? m[2], em: true });
      last = m.index + m[0].length;
    }
    if (last < line.length) out.push({ text: line.slice(last) });
    return out;
  }

  let lines = $derived(
    text.split('\n').map((line) =>
      STANZA.test(line)
        ? { kind: 'label', text: line.trim().replace('#', '') }
        : line.trim()
          ? { kind: 'line', pieces: pieces(line) }
          : { kind: 'gap' }
    )
  );
</script>

<div class="verse">
  {#each lines as line}
    {#if line.kind === 'label'}
      <div class="stanza-label">{line.text}</div>
    {:else if line.kind === 'gap'}
      <div class="gap"></div>
    {:else}
      <div class="line">{#each line.pieces as p}{#if p.em}<em>{p.text}</em>{:else}{p.text}{/if}{/each}</div>
    {/if}
  {/each}
</div>
