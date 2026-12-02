<script lang="ts">
  import {
    Badge,
    ButtonGroup,
    GhostButton,
    IconButton,
    PrimaryButton,
    TonalButton,
    Tooltip,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let lastAction = $state('尚无操作')
  let viewMode = $state<string | number>('list')
  let textAlign = $state<string | number>('left')
  let expressiveCount = $state(0)
  let quietCount = $state(0)
</script>

<div class="section-stages">
  <DemoStage title="状态矩阵">
    <div class="state-matrix-wrap">
      <table class="state-matrix">
        <thead>
          <tr>
            <th scope="col">变种</th>
            <th scope="col">静止</th>
            <th scope="col">悬停</th>
            <th scope="col">聚焦</th>
            <th scope="col">按下</th>
            <th scope="col">禁用</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">主要</th>
            <td><PrimaryButton>主要</PrimaryButton></td>
            <td class="forced-state">
              <PrimaryButton data-demo-state="hover">主要</PrimaryButton>
            </td>
            <td class="forced-state">
              <PrimaryButton data-demo-state="focus">主要</PrimaryButton>
            </td>
            <td class="forced-state">
              <PrimaryButton data-demo-state="pressed">主要</PrimaryButton>
            </td>
            <td><PrimaryButton disabled>主要</PrimaryButton></td>
          </tr>
          <tr>
            <th scope="row">色调</th>
            <td><TonalButton>色调</TonalButton></td>
            <td class="forced-state">
              <TonalButton data-demo-state="hover">色调</TonalButton>
            </td>
            <td class="forced-state">
              <TonalButton data-demo-state="focus">色调</TonalButton>
            </td>
            <td class="forced-state">
              <TonalButton data-demo-state="pressed">色调</TonalButton>
            </td>
            <td><TonalButton disabled>色调</TonalButton></td>
          </tr>
          <tr>
            <th scope="row">幽灵</th>
            <td><GhostButton>幽灵</GhostButton></td>
            <td class="forced-state">
              <GhostButton data-demo-state="hover">幽灵</GhostButton>
            </td>
            <td class="forced-state">
              <GhostButton data-demo-state="focus">幽灵</GhostButton>
            </td>
            <td class="forced-state">
              <GhostButton data-demo-state="pressed">幽灵</GhostButton>
            </td>
            <td><GhostButton disabled>幽灵</GhostButton></td>
          </tr>
        </tbody>
      </table>
    </div>
  </DemoStage>

  <div class="two-col">
    <DemoStage title="Primary · expressive 开关">
      <div class="expressive-row">
        <div class="expressive-item">
          <PrimaryButton onclick={() => (expressiveCount += 1)}>
            表现型 Primary ({expressiveCount})
          </PrimaryButton>
          <small>expressive=true（默认）</small>
        </div>

        <div class="expressive-item">
          <PrimaryButton
            expressive={false}
            onclick={() => (quietCount += 1)}
          >
            安静型 Primary ({quietCount})
          </PrimaryButton>
          <small>expressive=false</small>
        </div>
      </div>
    </DemoStage>

    <DemoStage title="图标按钮">
      <div class="icon-btn-showcase">
        <div class="icon-btn-cluster" role="group" aria-label="图标按钮变种">
          <Tooltip content="编辑 (ghost)">
            <IconButton icon="pencil" label="编辑" />
          </Tooltip>
          <Tooltip content="下载 (tonal)">
            <IconButton icon="download" label="下载" variant="tonal" />
          </Tooltip>
          <Tooltip content="新建 (primary)">
            <IconButton icon="plus" label="新建" variant="primary" />
          </Tooltip>
          <Tooltip content="禁用状态">
            <IconButton icon="remove" label="移除" disabled />
          </Tooltip>
          <Tooltip content="标准尺寸 (default)">
            <IconButton icon="settings" label="设置" size="default" />
          </Tooltip>
        </div>

        <ButtonGroup
          mode="options"
          bind:value={textAlign}
          aria-label="对齐选项组"
        >
          <Tooltip content="左对齐">
            <IconButton icon="list-bulleted" label="左对齐" value="left" />
          </Tooltip>
          <Tooltip content="编号">
            <IconButton icon="list-numbered" label="编号" value="numbered" />
          </Tooltip>
          <Tooltip content="表格">
            <IconButton icon="table" label="表格" value="table" />
          </Tooltip>
        </ButtonGroup>
      </div>
    </DemoStage>
  </div>

  <div class="two-col">
    <DemoStage title="ButtonGroup · 命令">
      {#snippet meta()}
        <Badge icon="play" variant="outline">最近：{lastAction}</Badge>
      {/snippet}

      <ButtonGroup aria-label="文件操作">
        <PrimaryButton
          expressive={false}
          onclick={() => (lastAction = '下载')}
        >
          下载
        </PrimaryButton>
        <TonalButton onclick={() => (lastAction = '浏览')}>浏览</TonalButton>
        <GhostButton onclick={() => (lastAction = '删除')}>删除</GhostButton>
      </ButtonGroup>
    </DemoStage>

    <DemoStage
      title="ButtonGroup · 单选"
      hints={[
        { keys: '← →', label: '切换选项' },
        { keys: 'Home / End', label: '首尾项' },
      ]}
    >
      {#snippet meta()}
        <Badge icon="eye" tone="primary">
          {viewMode === 'list'
            ? '列表'
            : viewMode === 'board'
              ? '看板'
              : '时间线'}
        </Badge>
      {/snippet}

      <ButtonGroup
        mode="options"
        bind:value={viewMode}
        aria-label="视图模式"
      >
        <GhostButton value="list">列表</GhostButton>
        <GhostButton value="board">看板</GhostButton>
        <GhostButton value="timeline">时间线</GhostButton>
      </ButtonGroup>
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

  .state-matrix-wrap {
    overflow-x: auto;
    padding: 0.25rem;
    margin: -0.25rem;
  }

  .state-matrix {
    width: 100%;
    min-width: 30rem;
    border-spacing: 0;
    border-collapse: collapse;
  }

  .state-matrix th,
  .state-matrix td {
    padding: 0.6rem 0.5rem;
    border-bottom: 0.1rem solid var(--color-lds-group-divider);
    text-align: left;
    vertical-align: middle;
  }

  .state-matrix thead th,
  .state-matrix tbody th {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
    font-weight: 500;
  }

  .state-matrix tbody th {
    width: 3.5rem;
  }

  .state-matrix tbody tr:last-child th,
  .state-matrix tbody tr:last-child td {
    border-bottom: 0;
  }

  .forced-state :global([data-demo-state]) {
    pointer-events: none;
  }

  .expressive-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 1.5rem;
    align-items: flex-start;
  }

  .expressive-item {
    display: grid;
    justify-items: start;
    gap: 0.35rem;
  }

  .expressive-item small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
  }

  .icon-btn-showcase {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .icon-btn-cluster {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  @media (max-width: 48rem) {
    .two-col {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
