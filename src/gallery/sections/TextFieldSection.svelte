<script lang="ts">
  import { Badge, Icon, Textarea, TextField } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let displayName = $state('')
  let email = $state('fish@lipoly.ink')
  let searchQuery = $state('lds-popover')
  let timeoutMs = $state('300')
  let releaseNotes = $state(
    '本版本新增 Popover、Textarea、反馈提示与嵌套子菜单，并统一浮层裁切展开动效。',
  )
  let lastCommitted = $state('尚未提交')
</script>

<div class="section-stages">
  <DemoStage
    title="单行字段与前后缀"
    hints={[
      { keys: 'Enter', label: '提交并失焦' },
      { keys: '点击 ×', label: '一键清空并保持焦点' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="pencil" variant="outline">{lastCommitted}</Badge>
    {/snippet}

    <div class="field-grid">
      <TextField
        label="显示名称"
        placeholder="LiPolymer"
        helperText="按 Enter 提交。"
        commitOnEnter
        bind:value={displayName}
        oncommit={(val) =>
          (lastCommitted = `已提交：${String(val || '（空）')}`)}
      />

      <TextField
        label="搜索过滤"
        placeholder="输入组件名或 token"
        helperText="支持前置图标与可清空按钮。"
        clearable
        clearLabel="清空搜索词"
        bind:value={searchQuery}
        onclear={() => (lastCommitted = '已清空搜索词')}
      >
        {#snippet leading()}
          <Icon name="search" size="var(--lds-field-icon-size)" />
        {/snippet}
      </TextField>

      <TextField
        label="超时阈值"
        type="number"
        helperText="后置单位槽位。"
        bind:value={timeoutMs}
      >
        {#snippet trailing()}
          <span>ms</span>
        {/snippet}
      </TextField>

      <TextField
        label="电子邮箱"
        type="email"
        helperText="用于接收通知。"
        bind:value={email}
      />

      <TextField
        label="电子邮箱（错误）"
        type="email"
        value="not-an-email"
        error="请输入有效的电子邮箱地址。"
        required
      />

      <TextField
        label="主题来源（只读）"
        value="Material 种子颜色"
        helperText="由当前主题生成。"
        readonly
      />

      <TextField
        label="生成的标识符"
        value="无效标识符"
        error="生成的值无法发布。"
        readonly
      />

      <TextField
        label="工作区（禁用）"
        value="不可用"
        helperText="此字段无法编辑。"
        disabled
      />
    </div>
  </DemoStage>

  <DemoStage
    title="多行文本域 (Textarea)"
    hints={[{ keys: 'Ctrl / ⌘ + Enter', label: '快捷提交' }]}
  >
    <div class="field-grid">
      <Textarea
        label="变更说明"
        placeholder="描述本次改动要点..."
        helperText="支持字数统计与快捷键提交"
        rows={3}
        maxlength={160}
        showCount
        commitOnModEnter
        bind:value={releaseNotes}
        oncommit={() => (lastCommitted = `已提交说明 (${releaseNotes.length} 字)`)}
      />

      <Textarea
        label="回滚预案（错误示例）"
        value=""
        placeholder="请填写回滚步骤"
        error="发布前必须提供回滚步骤。"
        required
        rows={3}
      />
    </div>
  </DemoStage>

  <DemoStage title="状态探针">
    <div class="probe-grid forced-state">
      <TextField
        label="悬停 (hover)"
        value="litho/design-system"
        data-demo-state="hover"
      />
      <TextField
        label="聚焦 (focus)"
        value="main"
        data-demo-state="focus"
      />
      <TextField
        label="按下 (pressed)"
        value="commitOnEnter"
        data-demo-state="pressed"
      />
    </div>
  </DemoStage>
</div>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 1rem 1.25rem;
  }

  .probe-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: 1rem;
  }

  .forced-state :global([data-demo-state]) {
    pointer-events: none;
  }

  @media (max-width: 48rem) {
    .field-grid,
    .probe-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
