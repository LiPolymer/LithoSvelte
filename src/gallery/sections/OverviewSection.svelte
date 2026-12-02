<script lang="ts">
  import {
    Badge,
    ButtonGroup,
    Dialog,
    DialogClose,
    GhostButton,
    Icon,
    IconButton,
    List,
    ListItem,
    Menu,
    MenuItem,
    NavigationRail,
    NavigationRailItem,
    PrimaryButton,
    Switch,
    Tab,
    TabPanel,
    Tabs,
    Tag,
    TextField,
    TonalButton,
    Toolbar,
    ToolbarSeparator,
    Tooltip,
    type ListValue,
    type NavigationRailValue,
    type ThemeConfig,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'
  import ThemeWorkbench from '../ThemeWorkbench.svelte'
  import {
    galleryGroups,
    sectionById,
    type GallerySectionId,
  } from '../catalog'
  import type { GalleryDensityMode } from '../GalleryHeader.svelte'

  export interface OverviewSectionProps {
    theme: ThemeConfig
    density: GalleryDensityMode
    onNavigate: (id: GallerySectionId) => void
    onShowAll: () => void
  }

  let { theme, density, onNavigate, onShowAll }: OverviewSectionProps = $props()

  let railValue = $state<NavigationRailValue | undefined>('ws-tasks')
  let railExpanded = $state(false)
  let workspaceTab = $state('board')
  let onlyActive = $state(false)
  let selectedTask = $state<ListValue | undefined>('tokens')
  let newTaskTitle = $state('')
  let createDialogOpen = $state(false)
  let workspaceStatus = $state('就绪')

  interface MiniTask {
    id: string
    title: string
    meta: string
    time: string
    tone: 'primary' | 'secondary' | 'tertiary' | 'neutral'
    status: string
    active: boolean
    icon: string
  }

  let tasks = $state<MiniTask[]>([
    {
      id: 'tokens',
      title: '令牌密度校准',
      meta: 'tokens.css · 24 项尺寸令牌',
      time: '4 分钟',
      tone: 'primary',
      status: '进行中',
      active: true,
      icon: 'status-running',
    },
    {
      id: 'keyboard',
      title: '复合控件键盘漫游',
      meta: 'List · Toolbar · Tabs',
      time: '18 分钟',
      tone: 'tertiary',
      status: '评审中',
      active: true,
      icon: 'keyboard',
    },
    {
      id: 'overlay',
      title: '浮层堆叠与焦点恢复',
      meta: 'Dialog · Menu · Tooltip',
      time: '1 小时',
      tone: 'neutral',
      status: '已完成',
      active: false,
      icon: 'check-circle',
    },
  ])

  let visibleTasks = $derived(
    onlyActive ? tasks.filter((task) => task.active) : tasks,
  )

  let activeTask = $derived(
    tasks.find((task) => task.id === selectedTask) ?? visibleTasks[0],
  )

  function addMiniTask() {
    const title = newTaskTitle.trim()
    if (!title) return

    const id = `task-${Date.now()}`
    tasks = [
      {
        id,
        title,
        meta: '本地工作区 · 新建检查项',
        time: '刚刚',
        tone: 'secondary',
        status: '待处理',
        active: true,
        icon: 'star-o',
      },
      ...tasks,
    ]
    selectedTask = id
    workspaceStatus = `已添加「${title}」`
    newTaskTitle = ''
    createDialogOpen = false
  }

  const tokenSwatches = [
    {
      name: 'Primary',
      token: '--md-sys-color-primary',
      fg: '--md-sys-color-on-primary',
      note: '核心反馈与强调',
    },
    {
      name: 'Secondary',
      token: '--md-sys-color-secondary',
      fg: '--md-sys-color-on-secondary',
      note: 'Tonal 与浮层色调',
    },
    {
      name: 'Tertiary',
      token: '--md-sys-color-tertiary',
      fg: '--md-sys-color-on-tertiary',
      note: '辅助区分徽标',
    },
    {
      name: 'Error',
      token: '--md-sys-color-error',
      fg: '--md-sys-color-on-error',
      note: '校验与危险动作',
    },
    {
      name: 'Surface Variant',
      token: '--md-sys-color-surface-variant',
      fg: '--md-sys-color-on-surface-variant',
      note: '分组与次级容器',
    },
    {
      name: 'Option Selected',
      token: '--color-lds-option-selected',
      fg: '--color-lds-primary-content',
      note: '选中行低饱和高亮',
    },
  ] as const
</script>

<div class="overview-stack">
  <section class="overview-hero" aria-labelledby="overview-title">
    <div class="overview-hero__copy">
      <div class="overview-hero__eyebrow">
        <Badge icon="applications" tone="primary">16 组交互实验</Badge>
        <Badge icon="scale" variant="outline">
          {density === 'compact' ? '紧凑 · 2 / 1.75rem' : '舒适 · 2.375 / 2rem'}
        </Badge>
        <Badge icon="keyboard" tone="secondary">键盘优先</Badge>
      </div>

      <h1 id="overview-title">Litho Controls Gallery</h1>
      <p>Svelte 5 控件画廊 · 动态 Material 色彩与密度切换预览。</p>
    </div>

    <div class="overview-hero__actions">
      <PrimaryButton onclick={() => onNavigate('buttons')}>
        浏览控件
      </PrimaryButton>
      <TonalButton onclick={onShowAll}>
        <Icon name="expand" size={14} />
        全部展开
      </TonalButton>
    </div>
  </section>

  <DemoStage
    title="协同工作台"
    hints={[
      { keys: '↑ ↓', label: '导航列表或侧栏' },
      { keys: 'Tab', label: '在组件组间切换' },
    ]}
  >
    {#snippet meta()}
      <span class="overview-status-text">{workspaceStatus}</span>
    {/snippet}

    <div class="mini-app">
      <NavigationRail
        label="迷你工作台导航"
        bind:value={railValue}
        bind:expanded={railExpanded}
        expandLabel="展开侧栏"
        collapseLabel="收起侧栏"
      >
        <NavigationRailItem value="ws-root" label="工作区" icon="project">
          <NavigationRailItem value="ws-tasks" label="检查项" icon="list-bulleted" />
          <NavigationRailItem value="ws-tokens" label="令牌" icon="appearance" />
        </NavigationRailItem>
        <NavigationRailItem value="ws-team" label="成员" icon="users" />
        <NavigationRailItem value="ws-settings" label="偏好" icon="settings" />
      </NavigationRail>

      <div class="mini-app__main">
        <div class="mini-app__bar">
          <Toolbar aria-label="迷你工作台工具栏">
            <Tooltip content="新建检查项">
              <IconButton
                icon="plus"
                label="新建检查项"
                variant="tonal"
                onclick={() => (createDialogOpen = true)}
              />
            </Tooltip>
            <ToolbarSeparator />
            <ButtonGroup
              mode="options"
              bind:value={workspaceTab}
              aria-label="视图切换"
            >
              <Tooltip content="列表队列">
                <IconButton icon="list-bulleted" label="列表队列" value="board" />
              </Tooltip>
              <Tooltip content="规范说明">
                <IconButton icon="book" label="规范说明" value="notes" />
              </Tooltip>
            </ButtonGroup>
            <ToolbarSeparator />
            <Menu label="工作台选项" align="end">
              {#snippet trigger()}
                <IconButton icon="ellipsis_v" label="更多选项" />
              {/snippet}
              <MenuItem
                label="重置示例队列"
                onclick={() => {
                  onlyActive = false
                  selectedTask = 'tokens'
                  workspaceStatus = '已重置工作台状态'
                }}
              />
              <MenuItem
                label="前往数据表格样例"
                onclick={() => onNavigate('data-table')}
              />
            </Menu>
          </Toolbar>

          <Switch bind:checked={onlyActive}>仅看进行中</Switch>
        </div>

        <Tabs label="迷你工作台标签" bind:value={workspaceTab}>
          {#snippet tabs()}
            <Tab value="board" icon="list-bulleted">任务队列</Tab>
            <Tab value="notes" icon="book">设计准则</Tab>
          {/snippet}

          <TabPanel value="board">
            <div class="mini-app__split">
              <List
                selectionMode="single"
                bind:value={selectedTask}
                aria-label="检查任务列表"
              >
                {#each visibleTasks as item (item.id)}
                  <ListItem
                    value={item.id}
                    label={item.title}
                    description={item.meta}
                    metadata={item.time}
                    onclick={() => (workspaceStatus = `正在查看：${item.title}`)}
                  >
                    {#snippet leading()}
                      <Icon name={item.icon} />
                    {/snippet}
                  </ListItem>
                {/each}
              </List>

              {#if activeTask}
                <div class="mini-app__detail">
                  <div class="mini-app__detail-head">
                    <Badge tone={activeTask.tone} icon={activeTask.icon}>
                      {activeTask.status}
                    </Badge>
                    <small>{activeTask.time}</small>
                  </div>
                  <strong>{activeTask.title}</strong>
                  <p>{activeTask.meta}</p>
                  <div class="mini-app__detail-tags">
                    <Tag
                      icon="tag"
                      tone="primary"
                      removeLabel="跳到列表样例"
                      onremove={() => onNavigate('list')}
                    >
                      查看 List 样例
                    </Tag>
                  </div>
                </div>
              {/if}
            </div>
          </TabPanel>

          <TabPanel value="notes">
            <div class="mini-app__notes">
              <strong>工作区备注</strong>
              <p>
                当前工作区包含 24 项尺寸令牌，支持动态种子色与双密度切换。
              </p>
            </div>
          </TabPanel>
        </Tabs>
      </div>
    </div>

    <Dialog
      bind:open={createDialogOpen}
      size="compact"
      closeLabel="关闭新建弹窗"
    >
      {#snippet title()}新建检查项{/snippet}
      {#snippet description()}添加到当前工作台队列。{/snippet}

      <TextField
        label="检查项名称"
        placeholder="例如：调整列表间距"
        bind:value={newTaskTitle}
        data-lds-dialog-initial-focus=""
        commitOnEnter
        oncommit={addMiniTask}
      />

      {#snippet actions()}
        <DialogClose>
          <GhostButton>取消</GhostButton>
        </DialogClose>
        <PrimaryButton expressive={false} onclick={addMiniTask}>
          添加到队列
        </PrimaryButton>
      {/snippet}
    </Dialog>
  </DemoStage>

  <DemoStage title="Material 3 动态色板">
    <div class="theme-studio">
      <div class="theme-studio__picker">
        <ThemeWorkbench {theme} />
      </div>

      <div class="theme-studio__swatches" aria-label="实时生成的语义色板">
        {#each tokenSwatches as swatch (swatch.token)}
          <div class="token-swatch">
            <div
              class="token-swatch__chip"
              style={`background: var(${swatch.token}); color: var(${swatch.fg});`}
            >
              <span>Aa</span>
            </div>
            <div class="token-swatch__meta">
              <strong>{swatch.name}</strong>
              <code>{swatch.token}</code>
              <small>{swatch.note}</small>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </DemoStage>

  <section class="catalog-index" aria-labelledby="catalog-index-title">
    <div class="catalog-index__head">
      <h3 id="catalog-index-title">组件索引</h3>
    </div>

    <div class="catalog-index__groups">
      {#each galleryGroups as group (group.id)}
        <div class="catalog-group">
          <div class="catalog-group__title">
            <Icon name={group.icon} size={14} />
            <span>{group.label}</span>
          </div>

          <div class="catalog-group__cards">
            {#each group.items as sectionId (sectionId)}
              {@const meta = sectionById[sectionId]}
              <button
                type="button"
                class="catalog-tile"
                onclick={() => onNavigate(meta.id)}
              >
                <div class="catalog-tile__head">
                  <span class="catalog-tile__icon">
                    <Icon name={meta.icon} size={15} />
                  </span>
                  <span class="catalog-tile__index">{meta.index}</span>
                </div>
                <strong>{meta.title}</strong>
                <p>{meta.summary}</p>
                <div class="catalog-tile__apis">
                  {#each meta.components.slice(0, 3) as comp (comp)}
                    <span>{comp}</span>
                  {/each}
                  {#if meta.components.length > 3}
                    <span>+{meta.components.length - 3}</span>
                  {/if}
                </div>
              </button>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .overview-stack {
    display: grid;
    min-width: 0;
    gap: 1.5rem;
  }

  .overview-hero {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem 1.5rem;
    padding-bottom: 1.15rem;
    border-bottom: 0.1rem solid var(--color-lds-group-divider);
  }

  .overview-hero__copy {
    display: grid;
    max-width: 42rem;
    gap: 0.5rem;
  }

  .overview-hero__eyebrow {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .overview-hero__copy h1 {
    margin: 0;
    font-family: var(--heading);
    font-size: clamp(1.75rem, 3.2vw, 2.5rem);
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: -0.035em;
  }

  .overview-hero__copy p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.88rem;
    line-height: 1.55;
  }

  .overview-hero__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .overview-status-text {
    font-size: 0.75rem;
    color: var(--color-lds-primary-content);
  }

  .mini-app {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    min-width: 0;
    align-items: start;
    gap: 0.9rem;
  }

  .mini-app__main {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
  }

  .mini-app__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .mini-app__split {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    min-width: 0;
    align-items: start;
    gap: 0.75rem;
  }

  .mini-app__detail {
    display: grid;
    gap: 0.45rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--radius-lds-sm);
    background: var(--color-lds-group-surface);
  }

  .mini-app__detail-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .mini-app__detail-head small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
  }

  .mini-app__detail strong {
    font-size: 0.9rem;
    font-weight: 600;
  }

  .mini-app__detail p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
  }

  .mini-app__detail-tags {
    padding-top: 0.25rem;
  }

  .mini-app__notes {
    display: grid;
    gap: 0.25rem;
  }

  .mini-app__notes strong {
    font-size: 0.85rem;
  }

  .mini-app__notes p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.8rem;
  }

  .theme-studio {
    display: grid;
    grid-template-columns: minmax(18rem, 22rem) minmax(0, 1fr);
    align-items: start;
    gap: 1rem 1.25rem;
  }

  .theme-studio__swatches {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }

  .token-swatch {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.6rem;
    padding: 0.45rem 0.55rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .token-swatch__chip {
    display: grid;
    width: 2.15rem;
    height: 2.15rem;
    flex: 0 0 2.15rem;
    place-items: center;
    border-radius: var(--lds-shape-rest);
    box-shadow: inset 0 0 0 0.08rem rgba(0, 0, 0, 0.12);
    font-family: var(--heading);
    font-size: 0.78rem;
    font-weight: 600;
  }

  .token-swatch__meta {
    display: grid;
    min-width: 0;
    gap: 0.05rem;
  }

  .token-swatch__meta strong {
    font-size: 0.76rem;
    font-weight: 600;
    line-height: 1.2;
  }

  .token-swatch__meta code {
    overflow: hidden;
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.65rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .token-swatch__meta small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.68rem;
    line-height: 1.2;
  }

  .catalog-index {
    display: grid;
    gap: 1rem;
  }

  .catalog-index__head {
    display: grid;
    gap: 0.2rem;
  }

  .catalog-index__head h3 {
    margin: 0;
    font-family: var(--heading);
    font-size: 1.05rem;
    font-weight: 600;
  }

  .catalog-index__groups {
    display: grid;
    gap: 1.15rem;
  }

  .catalog-group {
    display: grid;
    gap: 0.55rem;
  }

  .catalog-group__title {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.03em;
  }

  .catalog-group__cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(14.5rem, 1fr));
    gap: 0.55rem;
  }

  .catalog-tile {
    display: grid;
    min-width: 0;
    align-content: start;
    gap: 0.35rem;
    padding: 0.8rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-group-surface);
    color: var(--md-sys-color-on-surface);
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition:
      border-color var(--lds-motion-duration-fast) var(--lds-motion-easing-state),
      border-radius var(--lds-motion-duration-fast) var(--lds-motion-easing-shape),
      background-color var(--lds-motion-duration-fast) var(--lds-motion-easing-state),
      transform var(--lds-motion-duration-fast) var(--lds-motion-easing-spring);
  }

  .catalog-tile:hover {
    border-radius: var(--lds-shape-hover-compact);
    border-color: color-mix(
      in srgb,
      var(--md-sys-color-primary) 35%,
      transparent
    );
    background: var(--color-lds-state-hover);
  }

  .catalog-tile:active {
    border-radius: var(--lds-shape-pressed);
    transform: scale(0.99);
  }

  .catalog-tile:focus-visible {
    outline: 0.1rem solid var(--color-lds-selection-focus-ring);
    outline-offset: 0.1rem;
  }

  .catalog-tile__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .catalog-tile__icon {
    display: grid;
    width: 1.75rem;
    height: 1.75rem;
    place-items: center;
    border-radius: var(--lds-shape-rest);
    color: var(--color-lds-primary-content);
    background: var(--color-lds-primary);
  }

  .catalog-tile__index {
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.7rem;
  }

  .catalog-tile strong {
    font-size: 0.88rem;
    font-weight: 600;
    line-height: 1.25;
  }

  .catalog-tile p {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.74rem;
    line-height: 1.45;
  }

  .catalog-tile__apis {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin-top: auto;
    padding-top: 0.2rem;
  }

  .catalog-tile__apis span {
    padding: 0.08rem 0.35rem;
    border-radius: var(--lds-shape-pressed);
    background: var(--md-sys-color-surface);
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.65rem;
  }

  @media (max-width: 52rem) {
    .theme-studio {
      grid-template-columns: minmax(0, 1fr);
    }

    .mini-app__split {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 36rem) {
    .mini-app {
      grid-template-columns: minmax(0, 1fr);
    }

    .theme-studio__swatches {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
