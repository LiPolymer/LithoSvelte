<script lang="ts">
  import {
    Badge,
    GhostButton,
    Icon,
    IconButton,
    Menu,
    MenuCheckboxItem,
    MenuItem,
    MenuLabel,
    MenuRadioGroup,
    MenuRadioItem,
    MenuSeparator,
    MenuSub,
    TonalButton,
    type MenuValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let menuActivity = $state('就绪')
  let showArchived = $state(false)
  let compactMetadata = $state(true)
  let sortOrder = $state<MenuValue>('recent')
</script>

<DemoStage
  title="命令菜单与对齐方向"
  hints={[
    { keys: '↑ ↓ / Home / End', label: '移动菜单项' },
    { keys: '→ / ←', label: '展开与收起子菜单' },
    { keys: '键入文字', label: '快速检索' },
    { keys: 'Esc / Tab', label: '关闭菜单' },
  ]}
>
  {#snippet meta()}
    <Badge icon="ellipsis_v" tone="primary">{menuActivity}</Badge>
  {/snippet}

  <div class="menu-grid">
    <div class="menu-box">
      <div class="menu-box__copy">
        <strong>命令 + 持久选项</strong>
        <p>
          排序：{String(sortOrder)} · 归档：{showArchived ? '显示' : '隐藏'} · 紧凑：{compactMetadata ? '开' : '关'}
        </p>
      </div>

      <Menu label="工作区操作">
        {#snippet trigger()}
          <TonalButton>
            工作区菜单
            <Icon name="chevron-down" size={14} />
          </TonalButton>
        {/snippet}

        <MenuLabel>工作区</MenuLabel>
        <MenuItem
          label="打开工作区"
          shortcut="↵"
          onclick={() => (menuActivity = '已打开工作区')}
        >
          {#snippet leading()}
            <Icon name="project" size={14} />
          {/snippet}
        </MenuItem>
        <MenuItem
          label="重命名"
          shortcut="F2"
          onclick={() => (menuActivity = '已请求重命名')}
        >
          {#snippet leading()}
            <Icon name="pencil" size={14} />
          {/snippet}
        </MenuItem>
        <MenuSub label="导出为">
          {#snippet leading()}
            <Icon name="download" size={14} />
          {/snippet}
          <MenuItem
            label="JSON 配置"
            onclick={() => (menuActivity = '已导出 JSON')}
          />
          <MenuItem
            label="CSV 表格"
            onclick={() => (menuActivity = '已导出 CSV')}
          />
          <MenuSeparator />
          <MenuSub label="设计令牌">
            <MenuItem
              label="CSS 变量"
              onclick={() => (menuActivity = '已导出 CSS 变量')}
            />
            <MenuItem
              label="Tailwind v4 主题"
              onclick={() => (menuActivity = '已导出 Tailwind 主题')}
            />
          </MenuSub>
        </MenuSub>

        <MenuSub label="移动到" disabled>
          {#snippet leading()}
            <Icon name="folder-o" size={14} />
          {/snippet}
          <MenuItem label="不会显示" />
        </MenuSub>

        <MenuSeparator />
        <MenuLabel>显示选项</MenuLabel>
        <MenuCheckboxItem label="显示已归档项" bind:checked={showArchived} />
        <MenuCheckboxItem label="紧凑元数据" bind:checked={compactMetadata} />

        <MenuSeparator />
        <MenuLabel>排序方式</MenuLabel>
        <MenuRadioGroup label="工作区排序" bind:value={sortOrder}>
          <MenuRadioItem value="recent" label="最近活动" />
          <MenuRadioItem value="name" label="名称" />
          <MenuRadioItem value="created" label="创建日期" />
        </MenuRadioGroup>

        <MenuSeparator />
        <MenuItem
          label="归档工作区"
          variant="danger"
          onclick={() => (menuActivity = '已请求归档')}
        >
          {#snippet leading()}
            <Icon name="archive" size={14} />
          {/snippet}
        </MenuItem>
      </Menu>
    </div>

    <div class="menu-box">
      <div class="menu-box__copy">
        <strong>对齐与放置方位</strong>
        <p>上方展开与末端对齐上下文菜单。</p>
      </div>

      <div class="menu-box__triggers">
        <Menu label="上方展开菜单" placement="top">
          {#snippet trigger()}
            <GhostButton>上方展开</GhostButton>
          {/snippet}
          <MenuItem
            label="复制令牌路径"
            onclick={() => (menuActivity = '已复制令牌路径')}
          />
          <MenuItem
            label="重置配置"
            onclick={() => (menuActivity = '已重置配置')}
          />
        </Menu>

        <Menu label="末端上下文菜单" align="end">
          {#snippet trigger()}
            <IconButton
              icon="ellipsis_v"
              label="打开上下文菜单"
              variant="tonal"
            />
          {/snippet}
          <MenuItem
            label="编辑"
            shortcut="E"
            onclick={() => (menuActivity = '已请求编辑')}
          >
            {#snippet leading()}
              <Icon name="pencil" size={14} />
            {/snippet}
          </MenuItem>
          <MenuItem
            label="下载"
            shortcut="D"
            onclick={() => (menuActivity = '已请求下载')}
          >
            {#snippet leading()}
              <Icon name="download" size={14} />
            {/snippet}
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            label="移除"
            variant="danger"
            onclick={() => (menuActivity = '已请求移除')}
          >
            {#snippet leading()}
              <Icon name="remove" size={14} />
            {/snippet}
          </MenuItem>
        </Menu>
      </div>
    </div>
  </div>
</DemoStage>

<style>
  .menu-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .menu-box {
    display: flex;
    flex-wrap: wrap;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .menu-box__copy {
    display: grid;
    min-width: 0;
    gap: 0.18rem;
  }

  .menu-box__copy strong {
    font-size: 0.82rem;
    font-weight: 600;
  }

  .menu-box__copy p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.74rem;
    line-height: 1.45;
  }

  .menu-box__triggers {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  @media (max-width: 52rem) {
    .menu-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
