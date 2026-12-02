<script lang="ts">
  import type { GallerySectionMeta } from './catalog'

  export interface SectionHeadingProps {
    section: GallerySectionMeta
    headingId?: string
    showComponents?: boolean
  }

  let {
    section,
    headingId = `${section.id}-title`,
    showComponents = true,
  }: SectionHeadingProps = $props()
</script>

<header class="gallery-section-head">
  <div class="gallery-section-head__main">
    <p class="gallery-section-head__eyebrow">
      <span>{section.index}</span>
      <span aria-hidden="true">/</span>
      <span>{section.groupLabel}</span>
    </p>
    <h2 id={headingId} class="gallery-section-head__title">{section.title}</h2>
    <p class="gallery-section-head__summary">{section.summary}</p>
  </div>

  {#if showComponents && section.components.length > 0}
    <ul class="gallery-section-head__apis" aria-label="包含组件">
      {#each section.components as name (name)}
        <li><code>{name}</code></li>
      {/each}
    </ul>
  {/if}
</header>

<style>
  .gallery-section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
  }

  .gallery-section-head__main {
    display: grid;
    min-width: 0;
    gap: 0.25rem;
  }

  .gallery-section-head__eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.72rem;
    letter-spacing: 0.04em;
  }

  .gallery-section-head__title {
    margin: 0;
    color: var(--md-sys-color-on-surface);
    font-family: var(--heading);
    font-size: clamp(1.4rem, 2.4vw, 1.85rem);
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.025em;
  }

  .gallery-section-head__summary {
    max-width: 44rem;
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.875rem;
    line-height: 1.5;
  }

  .gallery-section-head__apis {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .gallery-section-head__apis code {
    display: inline-block;
    padding: 0.16rem 0.45rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    color: var(--md-sys-color-on-surface-variant);
    background: var(--color-lds-group-surface);
    font-family: var(--mono);
    font-size: 0.7rem;
    line-height: 1.3;
  }
</style>
