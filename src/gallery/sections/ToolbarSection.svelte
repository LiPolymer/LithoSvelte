<script lang="ts">
  import {
    Badge,
    ButtonGroup,
    IconButton,
    Toolbar,
    ToolbarSeparator,
    Tooltip,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let boldActive = $state(true)
  let italicActive = $state(false)
  let underlineActive = $state(false)
  let commentsOpen = $state(false)
  let verticalTool = $state('select')
  let toolbarLog = $state('就绪')
</script>

<div class="section-stages">
  <DemoStage
    title="文档格式工具栏"
    hints={[
      { keys: '← →', label: '移动焦点' },
      { keys: 'Home / End', label: '跳至首尾' },
      { keys: 'Tab', label: '离开工具栏' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="settings" variant="outline">{toolbarLog}</Badge>
    {/snippet}

    <div class="toolbar-demo">
      <Toolbar aria-label="文档格式工具栏">
        <Tooltip content="撤销">
          <IconButton
            icon="redo"
            label="撤销"
            class="toolbar-undo"
            onclick={() => (toolbarLog = '触发撤销')}
          />
        </Tooltip>
        <Tooltip content="重做（当前不可用）">
          <IconButton icon="redo" label="重做" disabled />
        </Tooltip>

        <ToolbarSeparator />

        <ButtonGroup aria-label="文本格式">
          <Tooltip content="粗体">
            <IconButton
              icon="bold"
              label="粗体"
              aria-pressed={boldActive}
              onclick={() => {
                boldActive = !boldActive
                toolbarLog = `粗体：${boldActive ? '开启' : '关闭'}`
              }}
            />
          </Tooltip>
          <Tooltip content="斜体">
            <IconButton
              icon="italic"
              label="斜体"
              aria-pressed={italicActive}
              onclick={() => {
                italicActive = !italicActive
                toolbarLog = `斜体：${italicActive ? '开启' : '关闭'}`
              }}
            />
          </Tooltip>
          <Tooltip content="下划线">
            <IconButton
              icon="underline"
              label="下划线"
              aria-pressed={underlineActive}
              onclick={() => {
                underlineActive = !underlineActive
                toolbarLog = `下划线：${underlineActive ? '开启' : '关闭'}`
              }}
            />
          </Tooltip>
        </ButtonGroup>

        <ToolbarSeparator />

        <Tooltip content="插入链接">
          <IconButton
            icon="link"
            label="插入链接"
            onclick={() => (toolbarLog = '请求插入链接')}
          />
        </Tooltip>
        <Tooltip content="批注高亮">
          <IconButton
            icon="comment"
            label="批注高亮"
            aria-pressed={commentsOpen}
            onclick={() => {
              commentsOpen = !commentsOpen
              toolbarLog = commentsOpen ? '已开启批注' : '已关闭批注'
            }}
          />
        </Tooltip>
      </Toolbar>

      <div class="toolbar-preview-surface">
        <p
          class="toolbar-preview-text"
          style={`font-weight: ${boldActive ? '600' : '400'}; font-style: ${italicActive ? 'italic' : 'normal'}; text-decoration: ${underlineActive ? 'underline' : 'none'};`}
        >
          Litho 文本格式与批注联动预览。
        </p>
        {#if commentsOpen}
          <Badge icon="comment" tone="secondary">1 条审阅批注</Badge>
        {/if}
      </div>
    </div>
  </DemoStage>

  <DemoStage
    title="垂直工具栏"
    hints={[
      { keys: '↑ ↓', label: '移动焦点' },
      { keys: 'Home / End', label: '跳至首尾' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="pencil" tone="primary">当前工具：{verticalTool}</Badge>
    {/snippet}

    <div class="vertical-toolbar-demo">
      <Toolbar orientation="vertical" aria-label="画布垂直工具栏">
        <Tooltip content="选择工具" placement="right">
          <IconButton
            icon="applications"
            label="选择工具"
            aria-pressed={verticalTool === 'select'}
            onclick={() => (verticalTool = 'select')}
          />
        </Tooltip>
        <Tooltip content="绘制编辑" placement="right">
          <IconButton
            icon="pencil"
            label="绘制编辑"
            aria-pressed={verticalTool === 'edit'}
            onclick={() => (verticalTool = 'edit')}
          />
        </Tooltip>

        <ToolbarSeparator />

        <Tooltip content="添加批注" placement="right">
          <IconButton
            icon="comment"
            label="添加批注"
            aria-pressed={verticalTool === 'comment'}
            onclick={() => (verticalTool = 'comment')}
          />
        </Tooltip>
        <Tooltip content="查看源码" placement="right">
          <IconButton
            icon="code"
            label="查看源码"
            aria-pressed={verticalTool === 'code'}
            onclick={() => (verticalTool = 'code')}
          />
        </Tooltip>
      </Toolbar>

      <div class="vertical-toolbar-note">
        <strong>当前工具：{verticalTool}</strong>
        <p>orientation="vertical" 下的工具项与水平分隔线。</p>
      </div>
    </div>
  </DemoStage>
</div>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .toolbar-demo {
    display: grid;
    gap: 0.75rem;
  }

  :global(.toolbar-undo .lds-icon) {
    transform: scaleX(-1);
  }

  .toolbar-preview-surface {
    display: flex;
    flex-wrap: wrap;
    min-height: 3.25rem;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 0.9rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .toolbar-preview-text {
    margin: 0;
    color: var(--md-sys-color-on-surface);
    font-size: 0.875rem;
  }

  .vertical-toolbar-demo {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
  }

  .vertical-toolbar-note {
    display: grid;
    gap: 0.25rem;
    padding-top: 0.25rem;
  }

  .vertical-toolbar-note strong {
    font-size: 0.84rem;
    font-weight: 600;
  }

  .vertical-toolbar-note p {
    max-width: 30rem;
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    line-height: 1.5;
  }
</style>
