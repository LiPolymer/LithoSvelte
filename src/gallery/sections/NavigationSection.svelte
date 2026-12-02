<script lang="ts">
  import {
    Badge,
    NavigationRail,
    NavigationRailItem,
    NavigationTree,
    NavigationTreeItem,
    Tab,
    TabPanel,
    Tabs,
    type NavigationRailValue,
    type NavigationTreeValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let treePreview = $state<NavigationTreeValue | undefined>('tree-overview')
  let railPreview = $state<NavigationRailValue | undefined>('rail-overview')
  let railExpanded = $state(false)
  let horizontalTab = $state('overview')
  let verticalTab = $state('tokens')

  const railLabels: Record<string, string> = {
    'rail-workspace': '工作区（父级目标）',
    'rail-overview': '概览',
    'rail-activity': '动态',
    'rail-members': '成员',
    'rail-settings': '设置',
    'rail-integrations': '集成',
  }
</script>

<div class="section-stages">
  <div class="two-col">
    <DemoStage
      title="NavigationTree"
      hints={[
        { keys: '↑ ↓', label: '遍历可见项' },
        { keys: '← →', label: '展开/收起分支' },
        { keys: '输入字符', label: '首字母定位' },
      ]}
    >
      {#snippet meta()}
        <Badge icon="project" tone="primary">{String(treePreview ?? '未选')}</Badge>
      {/snippet}

      <NavigationTree
        label="工作区导航树示例"
        bind:value={treePreview}
      >
        <NavigationTreeItem label="工作区" icon="project" expanded>
          <NavigationTreeItem
            value="tree-overview"
            label="概览"
            icon="applications"
          />
          <NavigationTreeItem
            value="tree-activity"
            label="动态"
            icon="status-running"
          />
        </NavigationTreeItem>

        <NavigationTreeItem label="管理" icon="settings" expanded>
          <NavigationTreeItem
            value="tree-members"
            label="成员"
            icon="users"
          />
          <NavigationTreeItem
            value="tree-integrations"
            label="集成（禁用）"
            icon="link"
            disabled
          />
        </NavigationTreeItem>
      </NavigationTree>
    </DemoStage>

    <DemoStage
      title="NavigationRail"
      hints={[
        { keys: '← →', label: '展开/收起导航栏或分支' },
        { keys: '↑ ↓', label: '在可见目的地间移动' },
      ]}
    >
      {#snippet meta()}
        <Badge icon="sidebar" variant="outline">
          {railExpanded ? '已展开' : '仅图标'}
        </Badge>
      {/snippet}

      <div class="rail-demo">
        <NavigationRail
          label="工作区快速导航示例"
          bind:value={railPreview}
          bind:expanded={railExpanded}
          expandLabel="展开导航栏"
          collapseLabel="收起导航栏"
        >
          <NavigationRailItem
            value="rail-workspace"
            label="工作区"
            icon="project"
          >
            <NavigationRailItem
              value="rail-overview"
              label="概览"
              icon="applications"
            />
            <NavigationRailItem
              value="rail-activity"
              label="动态"
              icon="status-running"
            />
          </NavigationRailItem>
          <NavigationRailItem
            value="rail-members"
            label="成员"
            icon="users"
          />
          <NavigationRailItem
            value="rail-settings"
            label="设置"
            icon="settings"
          />
          <NavigationRailItem
            value="rail-integrations"
            label="集成不可用"
            icon="link"
            disabled
          />
        </NavigationRail>

        <div class="rail-demo__inspector">
          <small>当前目的地</small>
          <strong>{railLabels[String(railPreview)] ?? String(railPreview)}</strong>
          <p>{railExpanded ? '已展开的紧凑侧栏' : '已收起的纯图标导航栏'}</p>
        </div>
      </div>
    </DemoStage>
  </div>

  <div class="two-col">
    <DemoStage
      title="Tabs · 水平"
      hints={[
        { keys: '← →', label: '切换标签页' },
        { keys: 'Home / End', label: '跳到首尾页签' },
      ]}
    >
      <Tabs label="水平标签页示例" bind:value={horizontalTab}>
        {#snippet tabs()}
          <Tab value="overview" icon="project">概览</Tab>
          <Tab value="activity" icon="status-running">动态</Tab>
          <Tab value="notes" icon="comment">备注</Tab>
          <Tab value="locked" icon="entity-blocked" disabled>锁定</Tab>
        {/snippet}

        <TabPanel value="overview">
          <div class="tab-copy">
            <strong>概览</strong>
            <p>无需离开页面即可查看当前项目上下文。</p>
          </div>
        </TabPanel>
        <TabPanel value="activity">
          <div class="tab-copy">
            <strong>动态</strong>
            <p>最近工作区记录与变更概览。</p>
          </div>
        </TabPanel>
        <TabPanel value="notes">
          <div class="tab-copy">
            <strong>备注</strong>
            <p>当前工作区的补充信息。</p>
          </div>
        </TabPanel>
      </Tabs>
    </DemoStage>

    <DemoStage
      title="Tabs · 垂直"
      hints={[{ keys: '↑ ↓', label: '垂直切换标签页' }]}
    >
      <Tabs
        label="垂直标签页示例"
        orientation="vertical"
        bind:value={verticalTab}
      >
        {#snippet tabs()}
          <Tab value="tokens" icon="appearance">色彩令牌</Tab>
          <Tab value="motion" icon="play">动效参数</Tab>
          <Tab value="a11y" icon="keyboard">快捷键</Tab>
        {/snippet}

        <TabPanel value="tokens">
          <div class="tab-copy">
            <strong>色彩令牌</strong>
            <p>Material 种子色驱动全部语义表面与状态图层。</p>
          </div>
        </TabPanel>
        <TabPanel value="motion">
          <div class="tab-copy">
            <strong>动效参数</strong>
            <p>默认响应 prefers-reduced-motion 减少动态偏好。</p>
          </div>
        </TabPanel>
        <TabPanel value="a11y">
          <div class="tab-copy">
            <strong>快捷键</strong>
            <p>使用 ↑ / ↓ 切换页签，Home / End 跳转首尾。</p>
          </div>
        </TabPanel>
      </Tabs>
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

  .rail-demo {
    display: flex;
    min-width: 0;
    align-items: flex-start;
    gap: 1rem;
  }

  .rail-demo__inspector {
    display: grid;
    min-width: 0;
    gap: 0.25rem;
    padding: 0.65rem 0.75rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .rail-demo__inspector small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.7rem;
  }

  .rail-demo__inspector strong {
    font-size: 0.85rem;
    font-weight: 600;
  }

  .rail-demo__inspector p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.74rem;
    line-height: 1.5;
  }

  .tab-copy {
    display: grid;
    gap: 0.25rem;
  }

  .tab-copy strong {
    font-size: 0.84rem;
    font-weight: 600;
  }

  .tab-copy p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    line-height: 1.5;
  }

  @media (max-width: 52rem) {
    .two-col {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
