<script lang="ts">
  import {
    Badge,
    Combobox,
    Select,
    type ListboxOption,
    type ListboxValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  const accessOptions: readonly ListboxOption[] = [
    { value: 'guest', label: '访客' },
    { value: 'reporter', label: '报告者' },
    { value: 'developer', label: '开发者' },
    { value: 'maintainer', label: '维护者' },
    { value: 'owner', label: '所有者', disabled: true },
  ]

  const peopleOptions: readonly ListboxOption[] = [
    {
      value: 'lipo',
      label: 'LiPolymer',
      keywords: ['设计', 'design', '中国', 'china'],
    },
    {
      value: '1107',
      label: '1107',
      keywords: ['前端', 'frontend', '英国', 'uk'],
    },
    {
      value: 'tsxc',
      label: '星澜曦光',
      keywords: ['硬件', 'hardware', '中国', 'china'],
    },
    {
      value: 'haraguchi',
      label: '正来',
      keywords: ['前端', 'frontend', '中国', 'china'],
    },
    {
      value: 'dbi',
      label: '徒壁先生',
      keywords: ['研究', 'research', '中国', 'china'],
    },
    {
      value: 'archived',
      label: '已归档账户',
      disabled: true,
    },
  ]

  let accessLevel = $state<ListboxValue | undefined>('maintainer')
  let invalidAccessLevel = $state<ListboxValue | undefined>()
  let reviewer = $state<ListboxValue | undefined>('lipo')
  let missingReviewer = $state<ListboxValue | undefined>()
  let owner = $state<ListboxValue | undefined>('lipo')
</script>

<div class="section-stages">
  <DemoStage
    title="Select"
    hints={[
      { keys: '↑ ↓', label: '移动选项' },
      { keys: 'Enter / Space', label: '确认' },
      { keys: 'Esc', label: '收起' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="chevron-down" variant="outline">
        当前：{String(accessLevel ?? '未选')}
      </Badge>
    {/snippet}

    <div class="choice-grid">
      <Select
        label="访问级别"
        options={accessOptions}
        placeholder="请选择访问级别"
        requiredMessage="请选择一个选项。"
        helperText="当前策略下无法选择所有者。"
        bind:value={accessLevel}
      />

      <Select
        label="默认访问级别"
        options={accessOptions}
        placeholder="选择一个级别"
        error={invalidAccessLevel === undefined
          ? '请选择默认访问级别。'
          : undefined}
        requiredMessage="请选择一个选项。"
        required
        bind:value={invalidAccessLevel}
      />

      <Select
        label="工作流（禁用）"
        options={accessOptions}
        value="developer"
        placeholder="请选择工作流"
        requiredMessage="请选择一个选项。"
        helperText="由组织管理。"
        disabled
      />
    </div>
  </DemoStage>

  <DemoStage
    title="Combobox"
    hints={[
      { keys: '输入字符', label: '按姓名或关键词过滤' },
      { keys: '↑ ↓ / Home / End', label: '选择候选项' },
      { keys: 'Esc', label: '恢复原值' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="users" tone="primary">
        评审者：{peopleOptions.find((p) => p.value === reviewer)?.label ?? '未分配'}
      </Badge>
    {/snippet}

    <div class="choice-grid">
      <Combobox
        label="评审者"
        options={peopleOptions}
        placeholder="按姓名、团队或地区搜索"
        helperText="可尝试输入“前端”或“硬件”。"
        emptyText="没有匹配结果"
        toggleLabel="展开或收起选项"
        requiredMessage="请选择一个选项。"
        bind:value={reviewer}
      />

      <Combobox
        label="必选评审者"
        options={peopleOptions}
        placeholder="搜索人员"
        error={missingReviewer === undefined ? '请至少分配一名评审者。' : undefined}
        emptyText="没有匹配结果"
        toggleLabel="展开或收起选项"
        requiredMessage="请选择一个选项。"
        required
        bind:value={missingReviewer}
      />

      <Combobox
        label="所有者（只读）"
        options={peopleOptions}
        helperText="继承自上级工作区。"
        emptyText="没有匹配结果"
        toggleLabel="展开或收起选项"
        requiredMessage="请选择一个选项。"
        readonly
        bind:value={owner}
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

  .choice-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: 1rem;
  }

  @media (max-width: 56rem) {
    .choice-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
