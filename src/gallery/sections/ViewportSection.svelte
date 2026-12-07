<script lang="ts">
  import {
    Badge,
    Card,
    Dialog,
    PanZoomStage,
    ScrollFadeRow,
    Tag,
    TonalButton,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  const topicTags = [
    'Typography',
    'Dynamic HCT',
    'Svelte 5 Runes',
    'Pan & Zoom',
    'ScrollFadeRow',
    'Keyboard A11y',
    'Compact Density',
    'Zero External Deps',
    'Popover Stack',
    'Tree & Rail',
  ]

  let tags = $state([...topicTags])
  let stageScale = $state(1)
  let stagePanX = $state(0)
  let stagePanY = $state(0)
  let lightboxOpen = $state(false)
</script>

<div class="section-stages">
  <DemoStage
    title="PanZoomStage · 平移缩放舞台"
    hints={[
      { keys: '滚轮 / 双指', label: '围绕指针缩放' },
      { keys: '拖拽 / 双击', label: '平移画布或切换 2×' },
    ]}
  >
    {#snippet meta()}
      <div class="stage-meta">
        <Badge icon="search-plus" variant="outline">
          {Math.round(stageScale * 100)}%
        </Badge>
        <TonalButton onclick={() => (lightboxOpen = true)}>
          在宽弹窗中预览
        </TonalButton>
      </div>
    {/snippet}

    <PanZoomStage
      class="viewport-demo-stage"
      bind:scale={stageScale}
      bind:panX={stagePanX}
      bind:panY={stagePanY}
      controlsLabel="画布平移与缩放控制"
      panUpLabel="向上平移"
      panDownLabel="向下平移"
      panLeftLabel="向左平移"
      panRightLabel="向右平移"
      zoomInLabel="放大"
      zoomOutLabel="缩小"
      resetLabel="复位视图"
    >
      <svg
        class="viewport-demo-svg"
        viewBox="0 0 560 280"
        fill="none"
        role="img"
        aria-label="Litho 架构示意图"
      >
        <defs>
          <pattern
            id="lds-panzoom-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="2"
              cy="2"
              r="1"
              fill="var(--md-sys-color-outline-variant)"
              opacity="0.55"
            />
          </pattern>
        </defs>

        <rect
          x="12"
          y="12"
          width="536"
          height="256"
          rx="14"
          fill="url(#lds-panzoom-grid)"
          stroke="var(--color-lds-card-outline)"
        />

        <g stroke="var(--color-lds-chart-1)" stroke-width="2">
          <path d="M172 140 H232" />
          <path d="M356 140 H416" />
          <path d="M294 84 V108" />
          <path d="M294 172 V196" />
        </g>

        <rect
          x="44"
          y="108"
          width="128"
          height="64"
          rx="10"
          fill="var(--color-lds-badge-primary)"
          stroke="var(--color-lds-badge-primary-border)"
        />
        <text
          x="108"
          y="136"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface)"
          font-size="13"
          font-weight="600"
        >
          Seed HCT
        </text>
        <text
          x="108"
          y="154"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface-variant)"
          font-size="11"
        >
          tokens.css
        </text>

        <rect
          x="232"
          y="108"
          width="124"
          height="64"
          rx="10"
          fill="var(--color-lds-badge-secondary)"
          stroke="var(--color-lds-badge-secondary-border)"
        />
        <text
          x="294"
          y="136"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface)"
          font-size="13"
          font-weight="600"
        >
          Primitives
        </text>
        <text
          x="294"
          y="154"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface-variant)"
          font-size="11"
        >
          Svelte 5 Runes
        </text>

        <rect
          x="416"
          y="108"
          width="104"
          height="64"
          rx="10"
          fill="var(--color-lds-badge-tertiary)"
          stroke="var(--color-lds-badge-tertiary-border)"
        />
        <text
          x="468"
          y="136"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface)"
          font-size="13"
          font-weight="600"
        >
          Gallery
        </text>
        <text
          x="468"
          y="154"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface-variant)"
          font-size="11"
        >
          site-dist
        </text>

        <rect
          x="232"
          y="36"
          width="124"
          height="48"
          rx="10"
          fill="var(--color-lds-card-filled)"
          stroke="var(--color-lds-card-outline)"
        />
        <text
          x="294"
          y="65"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface)"
          font-size="12"
          font-weight="500"
        >
          Overlay Stack
        </text>

        <rect
          x="232"
          y="196"
          width="124"
          height="48"
          rx="10"
          fill="var(--color-lds-card-filled)"
          stroke="var(--color-lds-card-outline)"
        />
        <text
          x="294"
          y="225"
          text-anchor="middle"
          fill="var(--md-sys-color-on-surface)"
          font-size="12"
          font-weight="500"
        >
          Density Context
        </text>
      </svg>
    </PanZoomStage>
  </DemoStage>

  <DemoStage
    title="ScrollFadeRow · 水平溢出渐隐容器"
    hints={[
      { keys: '左右滚动', label: '自动感应溢出并显隐边缘渐变遮罩' },
      { keys: 'MutationObserver', label: '子项增减时实时刷新状态' },
    ]}
  >
    {#snippet meta()}
      <div class="stage-meta">
        {#if tags.length < topicTags.length}
          <TonalButton onclick={() => (tags = [...topicTags])}>
            恢复全部标签
          </TonalButton>
        {/if}
      </div>
    {/snippet}

    <div class="scroll-fade-demos">
      <Card variant="outlined" class="scroll-fade-card">
        <div class="scroll-fade-card__bar">
          <span class="scroll-fade-card__label">主题标签栏</span>
          <ScrollFadeRow class="scroll-fade-card__row" gap="0.4rem">
            {#each tags as label (label)}
              <Tag
                icon="tag"
                variant="outline"
                removeLabel={`移除 ${label}`}
                onremove={() =>
                  (tags = tags.filter((item) => item !== label))}
              >
                {label}
              </Tag>
            {/each}
          </ScrollFadeRow>
        </div>
      </Card>

      <Card variant="subtle" class="scroll-fade-card scroll-fade-card--narrow">
        <div class="scroll-fade-card__bar">
          <span class="scroll-fade-card__label">窄容器徽标</span>
          <ScrollFadeRow
            class="scroll-fade-card__row"
            gap="0.35rem"
            fadeStart="1.25rem"
            fadeEnd="2rem"
          >
            {#each topicTags.slice(0, 7) as label (label)}
              <Badge icon="tag" variant="outline">{label}</Badge>
            {/each}
          </ScrollFadeRow>
        </div>
      </Card>
    </div>
  </DemoStage>
</div>

<Dialog
  bind:open={lightboxOpen}
  size="wide"
  closeLabel="关闭预览"
>
  {#snippet title()}
    <span>架构示意图全屏预览</span>
  {/snippet}

  <PanZoomStage
    open={lightboxOpen}
    class="viewport-modal-stage"
    controlsLabel="画布平移与缩放控制"
    panUpLabel="向上平移"
    panDownLabel="向下平移"
    panLeftLabel="向左平移"
    panRightLabel="向右平移"
    zoomInLabel="放大"
    zoomOutLabel="缩小"
    resetLabel="复位视图"
  >
    <svg
      class="viewport-demo-svg"
      viewBox="0 0 560 280"
      fill="none"
      role="img"
      aria-label="Litho 架构示意图放大预览"
    >
      <rect
        x="12"
        y="12"
        width="536"
        height="256"
        rx="14"
        fill="var(--color-lds-card-subtle)"
        stroke="var(--color-lds-card-outline)"
      />
      <g stroke="var(--color-lds-chart-1)" stroke-width="2">
        <path d="M172 140 H232" />
        <path d="M356 140 H416" />
      </g>
      <rect
        x="44"
        y="108"
        width="128"
        height="64"
        rx="10"
        fill="var(--color-lds-badge-primary)"
        stroke="var(--color-lds-badge-primary-border)"
      />
      <text
        x="108"
        y="144"
        text-anchor="middle"
        fill="var(--md-sys-color-on-surface)"
        font-size="13"
        font-weight="600"
      >
        Seed HCT
      </text>
      <rect
        x="232"
        y="108"
        width="124"
        height="64"
        rx="10"
        fill="var(--color-lds-badge-secondary)"
        stroke="var(--color-lds-badge-secondary-border)"
      />
      <text
        x="294"
        y="144"
        text-anchor="middle"
        fill="var(--md-sys-color-on-surface)"
        font-size="13"
        font-weight="600"
      >
        Primitives
      </text>
      <rect
        x="416"
        y="108"
        width="104"
        height="64"
        rx="10"
        fill="var(--color-lds-badge-tertiary)"
        stroke="var(--color-lds-badge-tertiary-border)"
      />
      <text
        x="468"
        y="144"
        text-anchor="middle"
        fill="var(--md-sys-color-on-surface)"
        font-size="13"
        font-weight="600"
      >
        Gallery
      </text>
    </svg>
  </PanZoomStage>
</Dialog>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .stage-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  :global(.viewport-demo-stage) {
    height: 19rem;
  }

  :global(.viewport-modal-stage) {
    height: min(62dvh, 32rem);
  }

  .viewport-demo-svg {
    width: min(100%, 34rem);
    height: auto;
    pointer-events: none;
  }

  .scroll-fade-demos {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
  }

  :global(.scroll-fade-card--narrow) {
    max-width: 24rem;
  }

  .scroll-fade-card__bar {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.75rem;
  }

  .scroll-fade-card__label {
    flex: none;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
    font-weight: 500;
  }

  :global(.scroll-fade-card__row) {
    flex: 1;
  }

  :global(.scroll-fade-card__row > *) {
    flex: none;
  }
</style>
