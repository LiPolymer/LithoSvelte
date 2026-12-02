<script lang="ts">
  import type { Snippet } from 'svelte'

  export interface DemoStageProps {
    title: string
    description?: string
    meta?: Snippet
    hints?: readonly { keys: string; label: string }[]
    children: Snippet
    flush?: boolean
    class?: string
  }

  let {
    title,
    description,
    meta,
    hints,
    children,
    flush = false,
    class: className = '',
  }: DemoStageProps = $props()
</script>

<section class={`gallery-stage ${flush ? 'gallery-stage--flush' : ''} ${className}`}>
  <header class="gallery-stage__header">
    <div class="gallery-stage__title-group">
      <h3 class="gallery-stage__title">{title}</h3>
      {#if description}
        <p class="gallery-stage__description">{description}</p>
      {/if}
    </div>

    {#if meta}
      <div class="gallery-stage__meta">
        {@render meta()}
      </div>
    {/if}
  </header>

  <div class="gallery-stage__body">
    {@render children()}
  </div>

  {#if hints && hints.length > 0}
    <footer class="gallery-stage__hints" aria-label="交互与键盘提示">
      {#each hints as hint (hint.keys + hint.label)}
        <span class="gallery-stage__hint">
          <kbd>{hint.keys}</kbd>
          <span>{hint.label}</span>
        </span>
      {/each}
    </footer>
  {/if}
</section>

<style>
  .gallery-stage {
    display: grid;
    min-width: 0;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--radius-lds-md);
    background: color-mix(
      in srgb,
      var(--md-sys-color-secondary) 1.5%,
      var(--md-sys-color-surface)
    );
  }

  .gallery-stage__header {
    display: flex;
    flex-wrap: wrap;
    min-width: 0;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.4rem 1rem;
    padding: 0.75rem 1rem;
    border-block-end: 0.1rem solid var(--color-lds-group-divider);
  }

  .gallery-stage__title-group {
    display: grid;
    min-width: 0;
    gap: 0.12rem;
  }

  .gallery-stage__title {
    margin: 0;
    color: var(--md-sys-color-on-surface);
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .gallery-stage__description {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    line-height: 1.4;
  }

  .gallery-stage__meta {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.4rem;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
  }

  .gallery-stage__body {
    min-width: 0;
    padding: 1rem;
  }

  .gallery-stage--flush .gallery-stage__body {
    padding: 0;
  }

  .gallery-stage__hints {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.9rem;
    padding: 0.55rem 1rem;
    border-block-start: 0.1rem solid var(--color-lds-group-divider);
    background: var(--color-lds-group-surface);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
  }

  .gallery-stage__hint {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .gallery-stage__hint kbd {
    display: inline-block;
    padding: 0.08rem 0.35rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
    color: var(--md-sys-color-on-surface);
    font-size: 0.68rem;
    line-height: 1.35;
  }

  :global(:root[data-lds-density='compact']) .gallery-stage__header {
    padding: 0.6rem 0.85rem;
  }

  :global(:root[data-lds-density='compact']) .gallery-stage__body {
    padding: 0.85rem;
  }

  :global(:root[data-lds-density='compact']) .gallery-stage--flush .gallery-stage__body {
    padding: 0;
  }

  :global(:root[data-lds-density='compact']) .gallery-stage__hints {
    padding: 0.45rem 0.85rem;
  }
</style>
