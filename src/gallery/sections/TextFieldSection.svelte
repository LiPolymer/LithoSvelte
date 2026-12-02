<script lang="ts">
  import { Badge, TextField } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let displayName = $state('')
  let email = $state('fish@lipoly.ink')
  let lastCommitted = $state('尚未按 Enter 提交')
</script>

<div class="section-stages">
  <DemoStage
    title="字段状态"
    hints={[{ keys: 'Enter', label: '提交并失焦' }]}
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
