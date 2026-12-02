<script lang="ts">
  import {
    Badge,
    ButtonGroup,
    GhostButton,
    Icon,
    IconButton,
    TonalButton,
    Tooltip,
    type ThemeConfig,
  } from '../lib'
  import LithoMark from './LithoMark.svelte'
  import ThemeWorkbench from './ThemeWorkbench.svelte'
  import { sectionById, type GallerySectionId } from './catalog'

  export type GalleryViewMode = 'focused' | 'all'
  export type GalleryDensityMode = 'compact' | 'comfortable'

  export interface GalleryHeaderProps {
    activeSection: GallerySectionId
    viewMode: GalleryViewMode
    density: GalleryDensityMode
    theme: ThemeConfig
    mobileCatalogOpen: boolean
    headerHeight?: number
    onToggleMobileCatalog: () => void
    onGoOverview: () => void
  }

  let {
    activeSection,
    viewMode = $bindable<GalleryViewMode>('focused'),
    density = $bindable<GalleryDensityMode>('compact'),
    theme,
    mobileCatalogOpen,
    headerHeight = $bindable(48),
    onToggleMobileCatalog,
    onGoOverview,
  }: GalleryHeaderProps = $props()

  let themeOpen = $state(false)
  let themeAnchor = $state<HTMLDivElement>()
  let themeTrigger = $state<HTMLDivElement>()

  let currentMeta = $derived(sectionById[activeSection])
  let modeIcon = $derived(
    theme.mode === 'light'
      ? 'sun'
      : theme.mode === 'dark'
        ? 'moon'
        : 'monitor',
  )

  function toggleThemePopover() {
    themeOpen = !themeOpen
  }

  function closeThemePopover(restoreFocus = false) {
    if (!themeOpen) return
    themeOpen = false

    if (restoreFocus) {
      queueMicrotask(() => {
        themeTrigger?.querySelector('button')?.focus()
      })
    }
  }

  function handleOpenTokenOverview() {
    closeThemePopover()
    onGoOverview()
  }

  $effect(() => {
    if (!themeOpen) return

    function handlePointerdown(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && themeAnchor?.contains(target)) {
        return
      }

      closeThemePopover(false)
    }

    function handleKeydown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return

      event.preventDefault()
      closeThemePopover(true)
    }

    window.addEventListener('pointerdown', handlePointerdown, true)
    window.addEventListener('keydown', handleKeydown)

    return () => {
      window.removeEventListener('pointerdown', handlePointerdown, true)
      window.removeEventListener('keydown', handleKeydown)
    }
  })
</script>

<header class="gallery-header" bind:offsetHeight={headerHeight}>
  <div class="gallery-header__left">
    <div class="gallery-mobile-catalog-btn">
      <Tooltip content={mobileCatalogOpen ? '收起目录' : '展开组件目录'}>
        <IconButton
          icon={mobileCatalogOpen ? 'close' : 'list-bulleted'}
          label={mobileCatalogOpen ? '收起组件目录' : '展开组件目录'}
          variant={mobileCatalogOpen ? 'tonal' : 'ghost'}
          aria-expanded={mobileCatalogOpen}
          onclick={onToggleMobileCatalog}
        />
      </Tooltip>
    </div>

    <button
      type="button"
      class="gallery-brand-btn"
      onclick={onGoOverview}
      aria-label="回到 Controls Gallery 概览"
    >
      <LithoMark size="1.75rem" />
      <span class="gallery-brand-btn__copy">
        <strong>Litho</strong>
        <small>Controls Gallery</small>
      </span>
    </button>

    <div class="gallery-header__breadcrumb" aria-label="当前位置">
      <span class="gallery-header__sep" aria-hidden="true">/</span>
      <Badge icon={currentMeta.icon} variant="outline">
        {viewMode === 'all'
          ? `全部 · ${currentMeta.navLabel}`
          : currentMeta.navLabel}
      </Badge>
    </div>
  </div>

  <div class="gallery-header__right">
    <div class="gallery-header__control">
      <ButtonGroup
        mode="options"
        bind:value={viewMode}
        aria-label="Gallery 浏览模式"
      >
        <Tooltip content="按单个页面聚焦浏览">
          <GhostButton value="focused">聚焦</GhostButton>
        </Tooltip>
        <Tooltip content="在一页内展开全部组件">
          <GhostButton value="all">全部</GhostButton>
        </Tooltip>
      </ButtonGroup>
    </div>

    <div class="gallery-header__control">
      <ButtonGroup
        mode="options"
        bind:value={density}
        aria-label="Gallery 密度"
      >
        <Tooltip content="紧凑密度 (2 / 1.75rem)">
          <GhostButton value="compact">紧凑</GhostButton>
        </Tooltip>
        <Tooltip content="舒适密度 (2.375 / 2rem)">
          <GhostButton value="comfortable">舒适</GhostButton>
        </Tooltip>
      </ButtonGroup>
    </div>

    <div bind:this={themeAnchor} class="gallery-theme-anchor">
      <div bind:this={themeTrigger}>
        <Tooltip content="打开主题与种子色工作台" disabled={themeOpen}>
          <TonalButton
            class="gallery-theme-trigger"
            aria-expanded={themeOpen}
            aria-controls="gallery-theme-workbench-popover"
            aria-label={`主题设置：${theme.seed}，外观 ${theme.mode}`}
            onclick={toggleThemePopover}
          >
            <span
              class="gallery-theme-trigger__dot"
              style={`background: ${theme.seed};`}
              aria-hidden="true"
            ></span>
            <code class="gallery-theme-trigger__hex">{theme.seed}</code>
            <Icon name={modeIcon} size={14} />
            <Icon
              name="chevron-down"
              size={12}
              class={`gallery-theme-trigger__chevron ${themeOpen ? 'gallery-theme-trigger__chevron--open' : ''}`}
            />
          </TonalButton>
        </Tooltip>
      </div>

      {#if themeOpen}
        <section
          id="gallery-theme-workbench-popover"
          class="gallery-theme-popover"
          aria-label="主题与动态配色工作台"
        >
          <header class="gallery-theme-popover__head">
            <div>
              <strong>动态配色</strong>
              <small>种子色与外观模式</small>
            </div>
            <IconButton
              icon="close"
              label="关闭主题工作台"
              onclick={() => closeThemePopover(true)}
            />
          </header>

          <ThemeWorkbench
            {theme}
            onOpenTokenOverview={handleOpenTokenOverview}
          />
        </section>
      {/if}
    </div>
  </div>
</header>

<style>
  .gallery-header {
    position: relative;
    z-index: 40;
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.45rem 0.75rem;
    border-block-end: 0.1rem solid var(--color-lds-group-divider);
    background: color-mix(
      in srgb,
      var(--md-sys-color-secondary) 2.5%,
      var(--md-sys-color-surface)
    );
  }

  .gallery-header__left,
  .gallery-header__right {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.5rem;
  }

  .gallery-mobile-catalog-btn {
    display: none;
  }

  .gallery-brand-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.2rem 0.35rem;
    border: 0;
    border-radius: var(--lds-shape-rest);
    background: transparent;
    color: var(--md-sys-color-on-surface);
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition:
      background-color var(--lds-motion-duration-fast) var(--lds-motion-easing-state),
      border-radius var(--lds-motion-duration-fast) var(--lds-motion-easing-shape);
  }

  .gallery-brand-btn:hover {
    border-radius: var(--lds-shape-hover-compact);
    background: var(--color-lds-state-hover);
  }

  .gallery-brand-btn:focus-visible {
    outline: 0.1rem solid var(--color-lds-selection-focus-ring);
    outline-offset: 0.1rem;
  }

  .gallery-brand-btn__copy {
    display: grid;
    line-height: 1.08;
  }

  .gallery-brand-btn__copy strong {
    font-family: var(--heading);
    font-size: 0.92rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .gallery-brand-btn__copy small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.65rem;
  }

  .gallery-header__breadcrumb {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .gallery-header__sep {
    color: var(--md-sys-color-outline-variant);
    font-size: 0.8rem;
  }

  .gallery-header__control :global(.lds-btn) {
    min-height: var(--lds-control-min-height-compact);
    padding-inline: 0.6rem;
    font-size: 0.78rem;
  }

  .gallery-theme-anchor {
    position: relative;
  }

  :global(.gallery-theme-trigger) {
    min-height: var(--lds-control-min-height-compact);
    padding-inline: 0.55rem;
    gap: 0.4rem;
    font-size: 0.78rem;
  }

  .gallery-theme-trigger__dot {
    width: 0.85rem;
    height: 0.85rem;
    border-radius: 0.2rem;
    box-shadow: inset 0 0 0 0.08rem rgba(0, 0, 0, 0.22);
  }

  .gallery-theme-trigger__hex {
    font-family: var(--mono);
    font-size: 0.74rem;
  }

  :global(.gallery-theme-trigger__chevron) {
    transition: transform var(--lds-motion-duration-settle)
      var(--lds-motion-easing-shape);
  }

  :global(.gallery-theme-trigger__chevron--open) {
    transform: rotate(180deg);
  }

  .gallery-theme-popover {
    position: absolute;
    z-index: 850;
    top: calc(100% + 0.45rem);
    right: 0;
    display: grid;
    width: min(23rem, calc(100vw - 1.25rem));
    gap: 0.75rem;
    padding: 0.9rem;
    border: 0.1rem solid var(--color-lds-tooltip-border);
    border-radius: var(--radius-lds-md);
    background: color-mix(
      in srgb,
      var(--md-sys-color-surface) 92%,
      var(--md-sys-color-secondary) 8%
    );
    box-shadow: 0 0.9rem 2.4rem var(--color-lds-dialog-shadow);
    -webkit-backdrop-filter: blur(var(--lds-tooltip-backdrop-blur));
    backdrop-filter: blur(var(--lds-tooltip-backdrop-blur));
  }

  .gallery-theme-popover__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .gallery-theme-popover__head > div {
    display: grid;
    gap: 0.08rem;
  }

  .gallery-theme-popover__head strong {
    font-size: 0.85rem;
    font-weight: 600;
    line-height: 1.25;
  }

  .gallery-theme-popover__head small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.7rem;
  }

  @media (max-width: 58rem) {
    .gallery-header {
      position: sticky;
      top: 0;
    }

    .gallery-mobile-catalog-btn {
      display: block;
    }

    .gallery-header__breadcrumb {
      display: none;
    }
  }

  @media (max-width: 40rem) {
    .gallery-header {
      padding: 0.4rem 0.55rem;
      gap: 0.4rem;
    }

    .gallery-brand-btn__copy small,
    .gallery-theme-trigger__hex {
      display: none;
    }

    .gallery-header__right {
      gap: 0.35rem;
    }

    .gallery-header__control :global(.lds-btn) {
      padding-inline: 0.45rem;
      font-size: 0.74rem;
    }
  }
</style>
