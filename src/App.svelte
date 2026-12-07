<script lang="ts">
  import { onMount, tick } from 'svelte'
  import {
    GhostButton,
    Icon,
    NavigationTree,
    NavigationTreeItem,
    SplitPane,
    ToastRegion,
    type NavigationTreeValue,
    type ThemeConfig,
  } from './lib'
  import { getThemeConfig, subscribeThemeConfig } from './lib/theme'
  import {
    galleryGroups,
    gallerySections,
    sectionById,
    type GallerySectionId,
  } from './gallery/catalog'
  import GalleryFooter from './gallery/GalleryFooter.svelte'
  import GalleryHeader, {
    type GalleryDensityMode,
    type GalleryViewMode,
  } from './gallery/GalleryHeader.svelte'
  import SectionHeading from './gallery/SectionHeading.svelte'
  import BadgeTagSection from './gallery/sections/BadgeTagSection.svelte'
  import ButtonsSection from './gallery/sections/ButtonsSection.svelte'
  import CardSection from './gallery/sections/CardSection.svelte'
  import ChartsSection from './gallery/sections/ChartsSection.svelte'
  import ChoiceFieldsSection from './gallery/sections/ChoiceFieldsSection.svelte'
  import DataTableSection from './gallery/sections/DataTableSection.svelte'
  import DialogSection from './gallery/sections/DialogSection.svelte'
  import FeedbackSection from './gallery/sections/FeedbackSection.svelte'
  import FormCompositionSection from './gallery/sections/FormCompositionSection.svelte'
  import ListSection from './gallery/sections/ListSection.svelte'
  import MenuSection from './gallery/sections/MenuSection.svelte'
  import NavigationSection from './gallery/sections/NavigationSection.svelte'
  import OverviewSection from './gallery/sections/OverviewSection.svelte'
  import PopoverSection from './gallery/sections/PopoverSection.svelte'
  import ProseSection from './gallery/sections/ProseSection.svelte'
  import SelectionSection from './gallery/sections/SelectionSection.svelte'
  import SplitPaneSection from './gallery/sections/SplitPaneSection.svelte'
  import TextFieldSection from './gallery/sections/TextFieldSection.svelte'
  import ToolbarSection from './gallery/sections/ToolbarSection.svelte'
  import TooltipSection from './gallery/sections/TooltipSection.svelte'
  import ViewportSection from './gallery/sections/ViewportSection.svelte'

  function isGallerySectionId(value: string): value is GallerySectionId {
    return value in sectionById
  }

  const initialHash =
    typeof window !== 'undefined'
      ? window.location.hash.replace(/^#/, '')
      : ''
  const initialViewMode: GalleryViewMode =
    initialHash === 'all' ? 'all' : 'focused'

  let activeSection = $state<GallerySectionId>(
    isGallerySectionId(initialHash) ? initialHash : 'overview',
  )
  let viewMode = $state<GalleryViewMode>(initialViewMode)
  let density = $state<GalleryDensityMode>('compact')
  let gallerySplit = $state(20)
  let mobileCatalogOpen = $state(false)
  let headerHeight = $state(48)
  let theme = $state<ThemeConfig>(getThemeConfig())
  let mainElement = $state<HTMLElement>()
  let programmaticScrollTarget: GallerySectionId | undefined
  let programmaticScrollTimer: ReturnType<typeof setTimeout> | undefined
  let scrollRafId: number | undefined
  let previousViewMode: GalleryViewMode = initialViewMode

  let resolvedDensity = $derived(density === 'compact' ? 'compact' : 'default')
  let currentMeta = $derived(sectionById[activeSection])
  let activeIndex = $derived(
    gallerySections.findIndex((section) => section.id === activeSection),
  )
  let prevSection = $derived(
    activeIndex > 0 ? gallerySections[activeIndex - 1] : undefined,
  )
  let nextSection = $derived(
    activeIndex >= 0 && activeIndex < gallerySections.length - 1
      ? gallerySections[activeIndex + 1]
      : undefined,
  )

  function scrollBehavior(): ScrollBehavior {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth'
  }

  function getScrollContainer(): HTMLElement | null {
    const panel = mainElement?.closest<HTMLElement>('.lds-split-pane__panel')
    if (panel && getComputedStyle(panel).overflowY !== 'visible') {
      return panel
    }
    return null
  }

  function clearProgrammaticScroll() {
    programmaticScrollTarget = undefined
    if (programmaticScrollTimer !== undefined) {
      clearTimeout(programmaticScrollTimer)
      programmaticScrollTimer = undefined
    }
  }

  function startProgrammaticScroll(id: GallerySectionId) {
    clearProgrammaticScroll()
    programmaticScrollTarget = id
    programmaticScrollTimer = setTimeout(() => {
      programmaticScrollTarget = undefined
      programmaticScrollTimer = undefined
    }, 800)
  }

  function syncVisibleSection() {
    if (viewMode !== 'all') return

    const container = getScrollContainer()
    const containerRect = container?.getBoundingClientRect()
    const topEdge = containerRect ? containerRect.top : headerHeight
    const viewportHeight = container
      ? container.clientHeight
      : window.innerHeight
    const scrollTop = container ? container.scrollTop : window.scrollY
    const scrollHeight = container
      ? container.scrollHeight
      : document.documentElement.scrollHeight
    const maxScroll = Math.max(0, scrollHeight - viewportHeight)

    if (programmaticScrollTarget) {
      const targetEl = document.getElementById(
        `section-${programmaticScrollTarget}`,
      )
      if (
        targetEl &&
        Math.abs(targetEl.getBoundingClientRect().top - topEdge) <= 36
      ) {
        clearProgrammaticScroll()
      } else {
        return
      }
    }

    if (maxScroll > 0 && maxScroll - scrollTop <= 4) {
      const last = gallerySections.at(-1)
      if (last && activeSection !== last.id) {
        activeSection = last.id
      }
      return
    }

    const anchorY = topEdge + Math.min(140, viewportHeight * 0.25)
    let matched: GallerySectionId = gallerySections[0].id

    for (const section of gallerySections) {
      const el = document.getElementById(`section-${section.id}`)
      if (!el) continue

      if (el.getBoundingClientRect().top <= anchorY) {
        matched = section.id
      } else {
        break
      }
    }

    if (activeSection !== matched) {
      activeSection = matched
      keepSelectedNavVisible()
    }
  }

  function keepSelectedNavVisible() {
    void tick().then(() => {
      const sidebarPanel = document.querySelector<HTMLElement>(
        '.gallery-workspace > .lds-split-pane__first',
      )
      const selectedRow = sidebarPanel?.querySelector<HTMLElement>(
        '.lds-navigation-tree__item[data-selected="true"] > .lds-navigation-tree__row',
      )

      if (
        !sidebarPanel ||
        !selectedRow ||
        getComputedStyle(sidebarPanel).overflowY === 'visible' ||
        sidebarPanel.scrollHeight <= sidebarPanel.clientHeight
      ) {
        return
      }

      const panelRect = sidebarPanel.getBoundingClientRect()
      const rowRect = selectedRow.getBoundingClientRect()

      if (rowRect.top < panelRect.top + 8) {
        sidebarPanel.scrollTop -= panelRect.top + 8 - rowRect.top
      } else if (rowRect.bottom > panelRect.bottom - 8) {
        sidebarPanel.scrollTop += rowRect.bottom - (panelRect.bottom - 8)
      }
    })
  }

  function scheduleSyncVisibleSection() {
    if (scrollRafId !== undefined) return

    scrollRafId = requestAnimationFrame(() => {
      scrollRafId = undefined
      syncVisibleSection()
    })
  }

  async function navigateToSection(
    id: GallerySectionId,
    options?: { closeMobile?: boolean },
  ) {
    activeSection = id

    if (options?.closeMobile !== false) {
      mobileCatalogOpen = false
    }

    if (typeof history !== 'undefined') {
      const nextHash = viewMode === 'all' ? '#all' : `#${id}`
      if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash)
      }
    }

    await tick()

    if (viewMode === 'all') {
      startProgrammaticScroll(id)
      const target = document.getElementById(`section-${id}`)
      target?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
      return
    }

    const scrollParent = getScrollContainer()
    if (scrollParent) {
      scrollParent.scrollTo({ top: 0, behavior: 'auto' })
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }

  function handleTreeChange(value: NavigationTreeValue) {
    const id = String(value)
    if (isGallerySectionId(id)) {
      void navigateToSection(id)
    }
  }

  function showAllSections() {
    viewMode = 'all'
    mobileCatalogOpen = false
  }

  $effect(() => {
    const currentMode = viewMode
    if (previousViewMode === currentMode) return
    previousViewMode = currentMode

    if (currentMode !== 'all') {
      clearProgrammaticScroll()
      return
    }

    void tick().then(() => {
      if (activeSection !== 'overview') {
        startProgrammaticScroll(activeSection)
        document
          .getElementById(`section-${activeSection}`)
          ?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
      } else {
        syncVisibleSection()
      }
    })
  })

  $effect(() => {
    if (viewMode !== 'all' || !mainElement) return

    const panel = mainElement.closest<HTMLElement>('.lds-split-pane__panel')
    const handleUserScrollIntent = () => clearProgrammaticScroll()

    panel?.addEventListener('scroll', scheduleSyncVisibleSection, {
      passive: true,
    })
    panel?.addEventListener('wheel', handleUserScrollIntent, { passive: true })
    panel?.addEventListener('touchstart', handleUserScrollIntent, {
      passive: true,
    })
    window.addEventListener('scroll', scheduleSyncVisibleSection, {
      passive: true,
    })
    window.addEventListener('resize', scheduleSyncVisibleSection, {
      passive: true,
    })
    window.addEventListener('wheel', handleUserScrollIntent, { passive: true })
    window.addEventListener('touchstart', handleUserScrollIntent, {
      passive: true,
    })

    return () => {
      panel?.removeEventListener('scroll', scheduleSyncVisibleSection)
      panel?.removeEventListener('wheel', handleUserScrollIntent)
      panel?.removeEventListener('touchstart', handleUserScrollIntent)
      window.removeEventListener('scroll', scheduleSyncVisibleSection)
      window.removeEventListener('resize', scheduleSyncVisibleSection)
      window.removeEventListener('wheel', handleUserScrollIntent)
      window.removeEventListener('touchstart', handleUserScrollIntent)
      if (scrollRafId !== undefined) {
        cancelAnimationFrame(scrollRafId)
        scrollRafId = undefined
      }
      clearProgrammaticScroll()
    }
  })

  $effect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.setAttribute('data-lds-density', resolvedDensity)
  })

  $effect(() => {
    if (typeof history === 'undefined') return

    const nextHash = viewMode === 'all' ? '#all' : `#${activeSection}`
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash)
    }
  })

  onMount(() => {
    const previousDensity = document.documentElement.getAttribute('data-lds-density')

    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '')
      if (hash === 'all') {
        viewMode = 'all'
      } else if (isGallerySectionId(hash)) {
        viewMode = 'focused'
        void navigateToSection(hash)
      }
    }

    window.addEventListener('hashchange', handleHashChange)

    const unsubscribeTheme = subscribeThemeConfig((nextConfig) => {
      theme = nextConfig
    })

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      unsubscribeTheme()
      if (previousDensity === null) {
        document.documentElement.removeAttribute('data-lds-density')
      } else {
        document.documentElement.setAttribute('data-lds-density', previousDensity)
      }
    }
  })
</script>

<svelte:head>
  <title>
    {viewMode === 'all'
      ? 'Litho · Controls Gallery'
      : `${currentMeta.title} · Litho Controls Gallery`}
  </title>
</svelte:head>

{#snippet renderSectionBody(id: GallerySectionId)}
  {#if id === 'overview'}
    <OverviewSection
      {theme}
      onNavigate={(targetId) => void navigateToSection(targetId)}
      onShowAll={() => showAllSections()}
    />
  {:else if id === 'buttons'}
    <ButtonsSection />
  {:else if id === 'toolbar'}
    <ToolbarSection />
  {:else if id === 'tooltip'}
    <TooltipSection />
  {:else if id === 'selection-controls'}
    <SelectionSection />
  {:else if id === 'text-field'}
    <TextFieldSection />
  {:else if id === 'choice-fields'}
    <ChoiceFieldsSection />
  {:else if id === 'form-composition'}
    <FormCompositionSection />
  {:else if id === 'list'}
    <ListSection />
  {:else if id === 'data-table'}
    <DataTableSection />
  {:else if id === 'badge-tag'}
    <BadgeTagSection />
  {:else if id === 'card'}
    <CardSection />
  {:else if id === 'charts'}
    <ChartsSection />
  {:else if id === 'prose'}
    <ProseSection />
  {:else if id === 'navigation'}
    <NavigationSection />
  {:else if id === 'menu'}
    <MenuSection />
  {:else if id === 'popover'}
    <PopoverSection />
  {:else if id === 'dialog'}
    <DialogSection />
  {:else if id === 'feedback'}
    <FeedbackSection />
  {:else if id === 'split-pane'}
    <SplitPaneSection />
  {:else if id === 'viewport'}
    <ViewportSection />
  {/if}
{/snippet}

<div
  class="gallery-shell"
  style={`--gallery-header-height: ${headerHeight}px;`}
  data-lds-density={resolvedDensity}
  data-mobile-catalog-open={mobileCatalogOpen}
>
  <GalleryHeader
    {activeSection}
    bind:viewMode
    bind:density
    bind:headerHeight
    {theme}
    {mobileCatalogOpen}
    onToggleMobileCatalog={() => (mobileCatalogOpen = !mobileCatalogOpen)}
    onGoOverview={() => {
      if (viewMode === 'all') {
        viewMode = 'focused'
      }
      void navigateToSection('overview')
    }}
  />

  <SplitPane
    bind:value={gallerySplit}
    label="调整组件目录与展示画布宽度"
    min={16}
    max={30}
    step={1}
    resetValue={20}
    class="gallery-workspace"
  >
    {#snippet first()}
      <aside class="gallery-sidebar" aria-label="组件目录">
        <div class="gallery-sidebar__head">
          <span>组件目录</span>
          <small>{gallerySections.length} 项</small>
        </div>

        <NavigationTree
          label="Controls Gallery 目录"
          class="gallery-catalog-tree"
          value={activeSection}
          onvaluechange={handleTreeChange}
        >
          <NavigationTreeItem
            value="overview"
            label={sectionById.overview.navLabel}
            icon={sectionById.overview.icon}
            onclick={() => void navigateToSection('overview')}
          />

          {#each galleryGroups as group (group.id)}
            <NavigationTreeItem label={group.label} icon={group.icon} expanded>
              {#each group.items as sectionId (sectionId)}
                {@const meta = sectionById[sectionId]}
                <NavigationTreeItem
                  value={meta.id}
                  label={meta.navLabel}
                  icon={meta.icon}
                  onclick={() => void navigateToSection(meta.id)}
                />
              {/each}
            </NavigationTreeItem>
          {/each}
        </NavigationTree>

        <div class="gallery-sidebar__foot">
          <span>
            {resolvedDensity === 'compact' ? '紧凑密度' : '舒适密度'}
          </span>
          <kbd>↑ ↓</kbd>
        </div>
      </aside>
    {/snippet}

    {#snippet second()}
      <main
        bind:this={mainElement}
        class="gallery-canvas"
        aria-label="控件展示画布"
      >
        <div class="gallery-container">
          {#if viewMode === 'focused'}
            <article
              id={`section-${currentMeta.id}`}
              class="gallery-section gallery-section--focused"
              aria-labelledby={currentMeta.id === 'overview'
                ? 'overview-title'
                : `${currentMeta.id}-title`}
            >
              {#if currentMeta.id !== 'overview'}
                <SectionHeading section={currentMeta} />
              {/if}

              {@render renderSectionBody(currentMeta.id)}

              <nav class="gallery-pager" aria-label="上下章节导航">
                <div>
                  {#if prevSection}
                    <GhostButton
                      onclick={() => void navigateToSection(prevSection.id)}
                    >
                      <Icon name="chevron-right" size={14} class="gallery-pager__prev-icon" />
                      <span>上一节：{prevSection.navLabel}</span>
                    </GhostButton>
                  {/if}
                </div>

                <div>
                  {#if nextSection}
                    <GhostButton
                      onclick={() => void navigateToSection(nextSection.id)}
                    >
                      <span>下一节：{nextSection.navLabel}</span>
                      <Icon name="chevron-right" size={14} />
                    </GhostButton>
                  {/if}
                </div>
              </nav>
            </article>
          {:else}
            <div class="gallery-all-stack">
              {#each gallerySections as section, index (section.id)}
                <section
                  id={`section-${section.id}`}
                  class={`gallery-section ${index > 0 ? 'gallery-section--divided' : ''}`}
                  aria-labelledby={section.id === 'overview'
                    ? 'overview-title'
                    : `${section.id}-title`}
                >
                  {#if section.id !== 'overview'}
                    <SectionHeading {section} />
                  {/if}

                  {@render renderSectionBody(section.id)}
                </section>
              {/each}
            </div>
          {/if}

          <GalleryFooter />
        </div>
      </main>
    {/snippet}
  </SplitPane>

  <ToastRegion label="Controls Gallery 通知" />
</div>

<style>
  .gallery-shell {
    display: grid;
    width: 100%;
    height: 100dvh;
    grid-template-rows: auto minmax(0, 1fr);
    overflow: hidden;
    color: var(--md-sys-color-on-surface);
    background: var(--md-sys-color-surface);
  }

  :global(.gallery-workspace.lds-split-pane) {
    height: 100%;
    min-height: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }

  .gallery-sidebar {
    display: grid;
    min-height: 100%;
    grid-template-rows: auto 1fr auto;
    align-content: start;
    gap: 0.65rem;
    padding: 0.75rem 0.6rem;
    background: color-mix(
      in srgb,
      var(--md-sys-color-secondary) 2%,
      var(--md-sys-color-surface)
    );
  }

  .gallery-sidebar__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 0.35rem;
  }

  .gallery-sidebar__head span {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.03em;
  }

  .gallery-sidebar__head small {
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.68rem;
  }

  :global(.gallery-catalog-tree.lds-navigation-tree) {
    align-self: start;
    gap: 0.25rem;
    padding: 0;
    border: 0;
    background: transparent;
  }

  .gallery-sidebar__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.35rem 0;
    border-top: 0.1rem solid var(--color-lds-group-divider);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.68rem;
  }

  .gallery-sidebar__foot kbd {
    padding: 0.06rem 0.32rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
    font-size: 0.65rem;
  }

  .gallery-canvas {
    min-width: 0;
    min-height: 100%;
  }

  .gallery-container {
    width: 100%;
    max-width: 66rem;
    margin-inline: auto;
    padding: clamp(1rem, 2.5vw, 2rem) clamp(1rem, 3vw, 2.25rem) 2.5rem;
  }

  .gallery-all-stack {
    display: grid;
    min-width: 0;
    gap: 2.25rem;
  }

  .gallery-section {
    display: grid;
    min-width: 0;
    gap: 1.15rem;
    scroll-margin-block-start: 1.25rem;
  }

  .gallery-section--divided {
    padding-top: 2.25rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
  }

  .gallery-pager {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 0.5rem;
    padding-top: 1rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
  }

  :global(.gallery-pager__prev-icon) {
    transform: rotate(180deg);
  }

  @media (max-width: 58rem) {
    .gallery-shell {
      height: auto;
      min-height: 100dvh;
      overflow: visible;
    }

    :global(.gallery-workspace.lds-split-pane--horizontal) {
      display: grid;
      height: auto;
      min-height: 0;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto;
      overflow: visible;
    }

    :global(.gallery-workspace > .lds-split-pane__separator) {
      display: none;
    }

    :global(.gallery-workspace > .lds-split-pane__panel) {
      overflow: visible;
    }

    :global(.gallery-workspace > .lds-split-pane__first) {
      display: none;
    }

    .gallery-shell[data-mobile-catalog-open='true']
      :global(.gallery-workspace > .lds-split-pane__first) {
      position: fixed;
      z-index: 35;
      top: var(--gallery-header-height, 3rem);
      right: 0;
      left: 0;
      display: block;
      max-height: calc(100dvh - var(--gallery-header-height, 3rem));
      overflow-y: auto;
      overscroll-behavior: contain;
      background: var(--md-sys-color-surface);
      box-shadow: 0 0.85rem 2rem var(--color-lds-dialog-shadow);
    }

    .gallery-sidebar {
      min-height: 0;
      padding: 0.75rem;
      border-bottom: 0.1rem solid var(--color-lds-group-divider);
    }

    .gallery-section {
      scroll-margin-block-start: calc(var(--gallery-header-height, 3rem) + 0.75rem);
    }
  }

  @media (max-width: 40rem) {
    .gallery-container {
      padding: 0.9rem 0.75rem 2rem;
    }
  }
</style>
