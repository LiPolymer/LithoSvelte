<script lang="ts">
  import { Icon, ThemeSeedPicker, updateTheme, type ThemeConfig } from '../lib'
  import { seedPresets } from './catalog'

  export interface ThemeWorkbenchProps {
    theme: ThemeConfig
    onOpenTokenOverview?: () => void
  }

  let { theme, onOpenTokenOverview }: ThemeWorkbenchProps = $props()

  function selectPreset(seed: `#${string}`) {
    updateTheme({ seed })
  }
</script>

<div class="gallery-workbench">
  <ThemeSeedPicker />

  <div class="gallery-workbench__presets">
    <span class="gallery-workbench__label">预设种子色</span>
    <div class="gallery-workbench__preset-row" role="group" aria-label="预设种子颜色">
      {#each seedPresets as preset (preset.seed)}
        {@const active = theme.seed === preset.seed}
        <button
          type="button"
          class={`gallery-preset-chip ${active ? 'gallery-preset-chip--active' : ''}`}
          aria-pressed={active}
          title={`${preset.name} (${preset.seed})`}
          onclick={() => selectPreset(preset.seed)}
        >
          <span
            class="gallery-preset-chip__swatch"
            style={`background: ${preset.seed};`}
            aria-hidden="true"
          ></span>
          <span>{preset.name}</span>
          {#if active}
            <Icon name="check-sm" size={12} />
          {/if}
        </button>
      {/each}
    </div>
  </div>

  {#if onOpenTokenOverview}
    <div class="gallery-workbench__footer">
      <button
        type="button"
        class="gallery-workbench__link"
        onclick={onOpenTokenOverview}
      >
        查看色板
        <Icon name="chevron-right" size={12} />
      </button>
    </div>
  {/if}
</div>

<style>
  .gallery-workbench {
    display: grid;
    gap: 0.75rem;
  }

  .gallery-workbench :global(.theme-seed-picker) {
    width: 100%;
  }

  .gallery-workbench__presets {
    display: grid;
    gap: 0.4rem;
  }

  .gallery-workbench__label {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
    font-weight: 500;
  }

  .gallery-workbench__preset-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .gallery-preset-chip {
    display: inline-flex;
    min-height: 1.75rem;
    align-items: center;
    gap: 0.35rem;
    padding: 0.15rem 0.5rem 0.15rem 0.35rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-group-surface);
    color: var(--md-sys-color-on-surface);
    font: inherit;
    font-size: 0.72rem;
    cursor: pointer;
    transition:
      border-color var(--lds-motion-duration-fast) var(--lds-motion-easing-state),
      border-radius var(--lds-motion-duration-fast) var(--lds-motion-easing-shape),
      background-color var(--lds-motion-duration-fast) var(--lds-motion-easing-state),
      transform var(--lds-motion-duration-fast) var(--lds-motion-easing-spring);
  }

  .gallery-preset-chip:hover {
    border-radius: var(--lds-shape-hover-compact);
    background: var(--color-lds-state-hover);
  }

  .gallery-preset-chip:active {
    border-radius: var(--lds-shape-pressed);
    transform: scale(0.97);
  }

  .gallery-preset-chip:focus-visible {
    outline: 0.1rem solid var(--color-lds-selection-focus-ring);
    outline-offset: 0.1rem;
  }

  .gallery-preset-chip--active {
    border-color: color-mix(
      in srgb,
      var(--md-sys-color-primary) 45%,
      transparent
    );
    color: var(--color-lds-primary-content);
    background: var(--color-lds-option-selected);
    font-weight: 500;
  }

  .gallery-preset-chip__swatch {
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 0.18rem;
    box-shadow: inset 0 0 0 0.06rem rgba(0, 0, 0, 0.18);
  }

  .gallery-workbench__footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-top: 0.45rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
  }

  .gallery-workbench__link {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.2rem 0.45rem;
    border: 0;
    border-radius: var(--lds-shape-rest);
    background: transparent;
    color: var(--color-lds-primary-content);
    font: inherit;
    font-size: 0.72rem;
    font-weight: 500;
    cursor: pointer;
  }

  .gallery-workbench__link:hover {
    background: var(--color-lds-state-hover);
  }

  .gallery-workbench__link:focus-visible {
    outline: 0.1rem solid var(--color-lds-selection-focus-ring);
    outline-offset: 0.1rem;
  }
</style>
