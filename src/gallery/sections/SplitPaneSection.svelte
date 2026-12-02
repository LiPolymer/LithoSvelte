<script lang="ts">
  import { Badge, SplitPane } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let workspaceSplit = $state(34)
  let inspectorSplit = $state(58)
</script>

<div class="split-grid">
  <DemoStage
    title="水平分割"
    hints={[
      { keys: '← →', label: '步进调整' },
      { keys: 'Shift + 方向键', label: '×5 快速步进' },
      { keys: '双击分隔条', label: '恢复 34%' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="sidebar" tone="primary">
        {Math.round(workspaceSplit)}%
      </Badge>
    {/snippet}

    <SplitPane
      bind:value={workspaceSplit}
      label="调整导航与工作区宽度"
      min={22}
      max={68}
      resetValue={34}
      class="split-demo-box"
    >
      {#snippet first()}
        <div class="split-panel split-panel--nav">
          <strong>工作区</strong>
          <span class="split-row split-row--selected">概览</span>
          <span class="split-row">动态</span>
          <span class="split-row">组件</span>
          <span class="split-row">设置</span>
        </div>
      {/snippet}

      {#snippet second()}
        <div class="split-panel split-panel--doc">
          <small>活动文档</small>
          <strong>设计系统笔记</strong>
          <p>
            拖动中间分隔条、聚焦分隔条后用左右方向键，或双击直接恢复 34% 默认宽度。
          </p>
        </div>
      {/snippet}
    </SplitPane>
  </DemoStage>

  <DemoStage
    title="垂直分割"
    hints={[
      { keys: '↑ ↓', label: '步进调整' },
      { keys: 'Home / End', label: '直达 30% / 76%' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="sidebar" tone="secondary">
        {Math.round(inspectorSplit)}%
      </Badge>
    {/snippet}

    <SplitPane
      bind:value={inspectorSplit}
      label="调整编辑器与检查器高度"
      direction="vertical"
      min={30}
      max={76}
      resetValue={58}
      class="split-demo-box split-demo-box--vertical"
    >
      {#snippet first()}
        <div class="split-panel split-panel--editor">
          <small>tokens.css</small>
          <code>--lds-control-min-height: 2.375rem;</code>
          <code>--lds-shape-rest: var(--radius-lds-sm);</code>
        </div>
      {/snippet}

      {#snippet second()}
        <div class="split-panel split-panel--inspector">
          <strong>检查器</strong>
          <div class="split-inspector-pills">
            <span>role: separator</span>
            <span>value: {Math.round(inspectorSplit)}%</span>
          </div>
        </div>
      {/snippet}
    </SplitPane>
  </DemoStage>
</div>

<style>
  .split-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  :global(.split-demo-box) {
    height: 16rem;
    min-height: 16rem;
  }

  .split-panel {
    display: grid;
    align-content: start;
    gap: 0.3rem;
    padding: 0.75rem;
  }

  .split-panel strong {
    font-size: 0.8rem;
    font-weight: 600;
  }

  .split-panel small,
  .split-panel p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.74rem;
    line-height: 1.45;
  }

  .split-row {
    padding: 0.3rem 0.5rem;
    border-radius: var(--lds-shape-rest);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.76rem;
  }

  .split-row--selected {
    color: var(--color-lds-primary-content);
    background: var(--color-lds-option-selected);
    font-weight: 500;
  }

  .split-panel--doc {
    align-content: center;
    min-height: 100%;
  }

  .split-panel--editor code {
    overflow: hidden;
    padding: 0.32rem 0.45rem;
    border-radius: var(--lds-shape-rest);
    color: var(--md-sys-color-on-surface);
    background: var(--color-lds-group-surface);
    font-family: var(--mono);
    font-size: 0.7rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .split-panel--inspector {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .split-inspector-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .split-inspector-pills span {
    padding: 0.15rem 0.45rem;
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-group-surface);
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.7rem;
  }

  @media (max-width: 52rem) {
    .split-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
