<script lang="ts">
  import {
    Badge,
    DataTable,
    DataTableRow,
    DataTableSelectAll,
    IconButton,
    Menu,
    MenuItem,
    MenuSeparator,
    Toolbar,
    ToolbarSeparator,
    Tooltip,
    type DataTableValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let selectedWorkItems = $state<DataTableValue[]>(['keyboard'])
  let workItemActivity = $state('就绪')

  const workItems = [
    {
      value: 'tokens',
      title: '令牌分类审查',
      meta: '#42 · 设计系统',
      status: '评审中',
      tone: 'tertiary' as const,
      variant: 'soft' as const,
      icon: 'review-list',
      owner: '陈米拉',
      updated: '4 分钟',
      disabled: false,
    },
    {
      value: 'keyboard',
      title: '数据表格键盘导航',
      meta: '#38 · 无障碍',
      status: '进行中',
      tone: 'primary' as const,
      variant: 'soft' as const,
      icon: 'status-running',
      owner: '金索拉',
      updated: '18 分钟',
      disabled: false,
    },
    {
      value: 'tooltip',
      title: '工具提示碰撞处理',
      meta: '#31 · 交互',
      status: '就绪',
      tone: 'neutral' as const,
      variant: 'outline' as const,
      icon: 'check-circle',
      owner: '萨姆·里维拉',
      updated: '1 小时',
      disabled: false,
    },
    {
      value: 'legacy',
      title: '旧版导入器清理',
      meta: '#12 · 已归档',
      status: '受阻',
      tone: 'error' as const,
      variant: 'soft' as const,
      icon: 'entity-blocked',
      owner: '尼科·彼得罗娃',
      updated: '2 天',
      disabled: true,
    },
  ]
</script>

<DemoStage
  title="进行中的工作项"
  hints={[
    { keys: '↑ ↓ / Home / End', label: '在行间移动' },
    { keys: 'Space', label: '选中或取消行' },
    { keys: 'Tab', label: '全选框 / 行尾操作' },
  ]}
>
  {#snippet meta()}
    <Badge icon="table" tone="primary">
      已选 {selectedWorkItems.length} 项 · {workItemActivity}
    </Badge>
  {/snippet}

  <div class="table-stage">
    <div class="table-stage__bar">
      <span class="table-stage__caption">多选与行级操作</span>

      <Toolbar aria-label="工作项表格控制">
        <Tooltip content="筛选工作项">
          <IconButton
            icon="filter"
            label="筛选工作项"
            onclick={() => (workItemActivity = '已打开筛选器')}
          />
        </Tooltip>
        <Tooltip content="清空选中">
          <IconButton
            icon="clear-all"
            label="清空选中"
            disabled={selectedWorkItems.length === 0}
            onclick={() => {
              selectedWorkItems = []
              workItemActivity = '已清空选中行'
            }}
          />
        </Tooltip>
        <ToolbarSeparator />
        <Tooltip content="导出工作项">
          <IconButton
            icon="download"
            label="导出工作项"
            variant="tonal"
            onclick={() => (workItemActivity = '已请求导出')}
          />
        </Tooltip>
      </Toolbar>
    </div>

    <DataTable
      selectionMode="multiple"
      bind:selected={selectedWorkItems}
      aria-label="进行中的工作项"
      onselectionchange={(selection) =>
        (workItemActivity = `已选择 ${selection.length} 行`)}
    >
      <thead>
        <tr>
          <DataTableSelectAll label="选择所有行" />
          <th scope="col">工作项</th>
          <th scope="col">状态</th>
          <th scope="col">负责人</th>
          <th scope="col" class="lds-data-table__cell--numeric">更新时间</th>
          <th scope="col">
            <span class="sr-only">操作</span>
          </th>
        </tr>
      </thead>

      <tbody>
        {#each workItems as item (item.value)}
          <DataTableRow
            value={item.value}
            selectionLabel={`选择${item.title}`}
            disabled={item.disabled}
          >
            <td>
              <div class="lds-data-table__cell-stack">
                <span class="lds-data-table__primary">{item.title}</span>
                <span class="lds-data-table__secondary">{item.meta}</span>
              </div>
            </td>
            <td>
              <Badge tone={item.tone} variant={item.variant} icon={item.icon}>
                {item.status}
              </Badge>
            </td>
            <td>{item.owner}</td>
            <td class="lds-data-table__cell--numeric">{item.updated}</td>
            <td class="lds-data-table__actions-cell">
              {#if !item.disabled}
                <Toolbar aria-label={`${item.title}操作`}>
                  <Tooltip content="查看详情">
                    <IconButton
                      icon="eye"
                      label={`查看 ${item.title}`}
                      onclick={() => (workItemActivity = `正在查看：${item.title}`)}
                    />
                  </Tooltip>
                  <Menu label={`${item.title}操作菜单`} align="end">
                    {#snippet trigger()}
                      <IconButton icon="ellipsis_v" label={`更多 ${item.title} 操作`} />
                    {/snippet}
                    <MenuItem
                      label="编辑工作项"
                      onclick={() => (workItemActivity = `编辑：${item.title}`)}
                    />
                    <MenuItem
                      label="指派负责人"
                      onclick={() => (workItemActivity = `指派：${item.title}`)}
                    />
                    <MenuSeparator />
                    <MenuItem
                      label="归档"
                      variant="danger"
                      onclick={() => (workItemActivity = `请求归档：${item.title}`)}
                    />
                  </Menu>
                </Toolbar>
              {/if}
            </td>
          </DataTableRow>
        {/each}
      </tbody>
    </DataTable>
  </div>
</DemoStage>

<style>
  .table-stage {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
  }

  .table-stage__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .table-stage__caption {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    font-weight: 500;
  }
</style>
