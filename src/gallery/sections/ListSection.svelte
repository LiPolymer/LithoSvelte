<script lang="ts">
  import {
    Badge,
    ButtonGroup,
    Icon,
    IconButton,
    List,
    ListItem,
    Menu,
    MenuItem,
    MenuSeparator,
    Toolbar,
    ToolbarSeparator,
    Tooltip,
    type ListValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  interface WorkspaceEntry {
    value: string
    label: string
    branch: string
    description: string
    metadata: string
    icon: string
    tone: 'primary' | 'secondary' | 'tertiary' | 'neutral'
    status: string
    disabled?: boolean
  }

  const workspaces: readonly WorkspaceEntry[] = [
    {
      value: 'litho',
      label: 'Litho 设计系统',
      branch: 'prototype',
      description: 'prototype · 12 项本地更改',
      metadata: '4 分钟',
      icon: 'project',
      tone: 'primary',
      status: '活跃开发中',
    },
    {
      value: 'aurora',
      label: 'Aurora 研究',
      branch: 'feature/insights',
      description: 'feature/insights · 已请求评审',
      metadata: '18 分钟',
      icon: 'branch',
      tone: 'tertiary',
      status: '等待评审',
    },
    {
      value: 'atlas',
      label: 'Atlas 迁移',
      branch: 'release/2.4',
      description: 'release/2.4 · 流水线运行中',
      metadata: '1 小时',
      icon: 'status-running',
      tone: 'secondary',
      status: '构建进行中',
    },
    {
      value: 'legacy',
      label: '旧版导入',
      branch: 'archive/v0',
      description: '已归档工作区',
      metadata: '已归档',
      icon: 'archive',
      tone: 'neutral',
      status: '已锁定',
      disabled: true,
    },
  ]

  let selectedWorkspace = $state<ListValue | undefined>('litho')
  let workspaceLayout = $state<string | number>('list')
  let workspaceActivity = $state('就绪')

  let currentWorkspace = $derived(
    workspaces.find((w) => w.value === selectedWorkspace),
  )
</script>

<DemoStage
  title="工作区列表"
  hints={[
    { keys: '↑ ↓ / Home / End', label: '在列表行间移动' },
    { keys: 'Tab', label: '进入行尾工具栏' },
  ]}
>
  {#snippet meta()}
    <Badge icon="list-bulleted" tone="primary">
      {currentWorkspace?.label ?? '未选择'} · {workspaceActivity}
    </Badge>
  {/snippet}

  <div class="list-stage">
    <div class="list-stage__bar">
      <span class="list-stage__title">最近打开的工作区</span>
      <Toolbar aria-label="工作区列表控制">
        <Tooltip content="筛选工作区">
          <IconButton
            icon="filter"
            label="筛选工作区"
            onclick={() => (workspaceActivity = '已打开筛选器')}
          />
        </Tooltip>
        <Tooltip content="按最近活动排序">
          <IconButton
            icon="sort-highest"
            label="按最近活动排序"
            onclick={() => (workspaceActivity = '已按活动排序')}
          />
        </Tooltip>
        <ToolbarSeparator />
        <ButtonGroup
          mode="options"
          bind:value={workspaceLayout}
          aria-label="工作区布局"
        >
          <Tooltip content="列表视图">
            <IconButton icon="list-bulleted" label="列表视图" value="list" />
          </Tooltip>
          <Tooltip content="网格视图">
            <IconButton icon="dot-grid" label="网格视图" value="grid" />
          </Tooltip>
        </ButtonGroup>
      </Toolbar>
    </div>

    <div class="list-stage__split">
      <List
        selectionMode="single"
        bind:value={selectedWorkspace}
        aria-label="最近工作区"
      >
        {#each workspaces as ws (ws.value)}
          <ListItem
            value={ws.value}
            label={ws.label}
            description={ws.description}
            metadata={ws.metadata}
            disabled={ws.disabled}
            onclick={() => (workspaceActivity = `已切换到 ${ws.label}`)}
          >
            {#snippet leading()}
              <Icon name={ws.icon} />
            {/snippet}
            {#snippet actions()}
              {#if !ws.disabled}
                <Toolbar aria-label={`${ws.label}操作`}>
                  <Tooltip content="查看动态">
                    <IconButton
                      icon="eye"
                      label={`查看 ${ws.label} 动态`}
                      onclick={() => (workspaceActivity = `查看 ${ws.label} 动态`)}
                    />
                  </Tooltip>
                  <Menu label={`${ws.label}菜单`} align="end">
                    {#snippet trigger()}
                      <IconButton icon="ellipsis_v" label={`更多 ${ws.label} 操作`} />
                    {/snippet}
                    <MenuItem
                      label="打开仓库详情"
                      onclick={() => (workspaceActivity = `打开 ${ws.label} 详情`)}
                    />
                    <MenuItem
                      label="复制分支名"
                      onclick={() => (workspaceActivity = `已复制 ${ws.branch}`)}
                    />
                    <MenuSeparator />
                    <MenuItem
                      label="移出最近列表"
                      variant="danger"
                      onclick={() => (workspaceActivity = `请求移除 ${ws.label}`)}
                    />
                  </Menu>
                </Toolbar>
              {/if}
            {/snippet}
          </ListItem>
        {/each}
      </List>

      {#if currentWorkspace}
        <aside class="list-detail" aria-label="选中工作区摘要">
          <div class="list-detail__top">
            <Badge tone={currentWorkspace.tone} icon={currentWorkspace.icon}>
              {currentWorkspace.status}
            </Badge>
            <small>{currentWorkspace.metadata}前</small>
          </div>
          <h4>{currentWorkspace.label}</h4>
          <p>{currentWorkspace.description}</p>
          <div class="list-detail__meta">
            <span>分支</span>
            <code>{currentWorkspace.branch}</code>
          </div>
          <div class="list-detail__meta">
            <span>当前视图</span>
            <code>{workspaceLayout === 'list' ? '紧凑列表' : '网格视图'}</code>
          </div>
        </aside>
      {/if}
    </div>
  </div>
</DemoStage>

<style>
  .list-stage {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
  }

  .list-stage__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .list-stage__title {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    font-weight: 500;
  }

  .list-stage__split {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(13rem, 1fr);
    align-items: start;
    gap: 0.85rem;
  }

  .list-detail {
    display: grid;
    gap: 0.5rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-group-surface);
  }

  .list-detail__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .list-detail__top small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.7rem;
  }

  .list-detail h4 {
    margin: 0;
    font-size: 0.92rem;
    font-weight: 600;
  }

  .list-detail p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.76rem;
    line-height: 1.45;
  }

  .list-detail__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-top: 0.4rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
    font-size: 0.74rem;
  }

  .list-detail__meta span {
    color: var(--md-sys-color-on-surface-variant);
  }

  .list-detail__meta code {
    font-family: var(--mono);
    font-size: 0.72rem;
  }

  @media (max-width: 52rem) {
    .list-stage__split {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
