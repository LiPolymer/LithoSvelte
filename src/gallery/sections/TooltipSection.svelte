<script lang="ts">
  import {
    Badge,
    GhostButton,
    IconButton,
    TonalButton,
    Tooltip,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'
</script>

<div class="section-stages">
  <div class="two-col">
    <DemoStage
      title="四向锚点"
      hints={[
        { keys: 'Tab', label: '聚焦显示' },
        { keys: 'Esc', label: '关闭提示' },
      ]}
    >
      <div class="placement-compass">
        <div class="placement-compass__top">
          <Tooltip content="位于触发器上方 (top)" placement="top">
            <TonalButton>上方 Top</TonalButton>
          </Tooltip>
        </div>
        <div class="placement-compass__middle">
          <Tooltip content="位于触发器左侧 (left)" placement="left">
            <TonalButton>左侧 Left</TonalButton>
          </Tooltip>
          <Tooltip content="位于触发器右侧 (right)" placement="right">
            <TonalButton>右侧 Right</TonalButton>
          </Tooltip>
        </div>
        <div class="placement-compass__bottom">
          <Tooltip content="位于触发器下方 (bottom)" placement="bottom">
            <TonalButton>下方 Bottom</TonalButton>
          </Tooltip>
        </div>
      </div>
    </DemoStage>

    <DemoStage title="延时与连续接力">
      {#snippet meta()}
        <Badge icon="clock" variant="outline">delay 500ms · skip 300ms</Badge>
      {/snippet}

      <div class="tooltip-behaviors">
        <div class="tooltip-scrub-row" role="group" aria-label="相邻快速提示工具栏">
          <Tooltip content="搜索文件">
            <IconButton icon="search" label="搜索文件" variant="tonal" />
          </Tooltip>
          <Tooltip content="筛选条件">
            <IconButton icon="filter" label="筛选条件" variant="tonal" />
          </Tooltip>
          <Tooltip content="排序规则">
            <IconButton icon="sort-highest" label="排序规则" variant="tonal" />
          </Tooltip>
          <Tooltip content="复制链接">
            <IconButton icon="copy-to-clipboard" label="复制链接" variant="tonal" />
          </Tooltip>
          <Tooltip content="查看历史">
            <IconButton icon="history" label="查看历史" variant="tonal" />
          </Tooltip>
        </div>

        <div class="tooltip-edge-row">
          <Tooltip content="无延迟即刻展示 (delay=0)" delay={0}>
            <GhostButton>零延迟提示</GhostButton>
          </Tooltip>
          <Tooltip content="这条提示已被 disabled 禁用" disabled>
            <GhostButton>已禁用提示</GhostButton>
          </Tooltip>
        </div>
      </div>
    </DemoStage>
  </div>
</div>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .placement-compass {
    display: grid;
    justify-items: center;
    gap: 0.65rem;
    padding-block: 0.35rem;
  }

  .placement-compass__middle {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem 2.25rem;
  }

  .tooltip-behaviors {
    display: grid;
    gap: 0.9rem;
  }

  .tooltip-scrub-row,
  .tooltip-edge-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  @media (max-width: 48rem) {
    .two-col {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
