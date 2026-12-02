<script lang="ts">
  import {
    Badge,
    Checkbox,
    Combobox,
    GhostButton,
    Icon,
    PrimaryButton,
    Radio,
    RadioGroup,
    Select,
    Switch,
    Tag,
    TextField,
    type ListboxOption,
    type ListboxValue,
    type RadioValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  const roleOptions: readonly ListboxOption[] = [
    { value: 'viewer', label: '只读访客' },
    { value: 'developer', label: '开发者' },
    { value: 'maintainer', label: '维护者' },
    { value: 'owner', label: '所有者', disabled: true },
  ]

  const reviewerOptions: readonly ListboxOption[] = [
    { value: 'lipo', label: 'LiPolymer', keywords: ['设计', 'design'] },
    { value: '1107', label: '1107', keywords: ['前端', 'frontend'] },
    { value: 'tsxc', label: '星澜曦光', keywords: ['硬件', 'hardware'] },
    { value: 'haraguchi', label: '正来', keywords: ['前端', 'frontend'] },
    { value: 'dbi', label: '徒壁先生', keywords: ['研究', 'research'] },
  ]

  const availableTechTags: Array<{
    label: string
    tone: 'primary' | 'secondary' | 'tertiary' | 'neutral'
  }> = [
    { label: 'Svelte 5', tone: 'primary' },
    { label: 'TypeScript', tone: 'secondary' },
    { label: 'Material 3', tone: 'tertiary' },
    { label: 'A11y', tone: 'neutral' },
  ]

  let projectName = $state('Litho Workbench')
  let contactEmail = $state('fish@lipoly.ink')
  let defaultRole = $state<ListboxValue | undefined>('maintainer')
  let reviewer = $state<ListboxValue | undefined>('lipo')
  let visibility = $state<RadioValue | undefined>('internal')
  let compactDefault = $state(true)
  let autoSync = $state(false)
  let agreedPolicy = $state(true)
  let selectedTags = $state<typeof availableTechTags>([
    availableTechTags[0],
    availableTechTags[1],
    availableTechTags[2],
  ])
  let submitCount = $state(0)
  let attempted = $state(false)

  let nameError = $derived(
    attempted && projectName.trim().length === 0
      ? '请输入工作区名称。'
      : undefined,
  )
  let emailError = $derived(
    attempted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())
      ? '请输入有效的邮箱地址。'
      : undefined,
  )
  let reviewerError = $derived(
    attempted && reviewer === undefined ? '请指派至少一名评审者。' : undefined,
  )

  function toggleTechTag(tag: (typeof availableTechTags)[number]) {
    if (selectedTags.some((item) => item.label === tag.label)) {
      selectedTags = selectedTags.filter((item) => item.label !== tag.label)
    } else {
      selectedTags = [...selectedTags, tag]
    }
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    attempted = true

    if (
      projectName.trim().length === 0 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()) ||
      reviewer === undefined ||
      !agreedPolicy
    ) {
      return
    }

    submitCount += 1
  }

  function resetForm() {
    projectName = 'Litho Workbench'
    contactEmail = 'fish@lipoly.ink'
    defaultRole = 'maintainer'
    reviewer = 'lipo'
    visibility = 'internal'
    compactDefault = true
    autoSync = false
    agreedPolicy = true
    selectedTags = [
      availableTechTags[0],
      availableTechTags[1],
      availableTechTags[2],
    ]
    attempted = false
    submitCount = 0
  }
</script>

<DemoStage
  title="工作区初始化表单"
  hints={[
    { keys: 'Enter', label: '提交字段 / 选中候选项' },
    { keys: 'Tab', label: '切换字段' },
  ]}
>
  {#snippet meta()}
    {#if submitCount > 0}
      <Badge icon="status_success" tone="primary">
        已提交 {submitCount} 次
      </Badge>
    {:else}
      <Badge icon="pencil" variant="outline">实时表单校验</Badge>
    {/if}
  {/snippet}

  <div class="form-scene">
    <form class="form-scene__form" onsubmit={handleSubmit} novalidate>
      <div class="form-scene__row">
        <TextField
          label="工作区名称"
          placeholder="例如：Litho Design System"
          required
          commitOnEnter
          error={nameError}
          bind:value={projectName}
        />

        <TextField
          label="维护者邮箱"
          type="email"
          placeholder="name@example.com"
          required
          error={emailError}
          bind:value={contactEmail}
        />
      </div>

      <div class="form-scene__row">
        <Select
          label="默认成员权限"
          options={roleOptions}
          helperText="所有者仅支持工作区创建后移交。"
          bind:value={defaultRole}
        />

        <Combobox
          label="首任评审人"
          options={reviewerOptions}
          placeholder="搜索成员姓名或方向"
          emptyText="没有匹配成员"
          toggleLabel="切换评审人列表"
          required
          error={reviewerError}
          bind:value={reviewer}
        />
      </div>

      <div class="form-scene__row">
        <RadioGroup
          legend="可见性策略"
          orientation="horizontal"
          bind:value={visibility}
        >
          <Radio value="private">私有</Radio>
          <Radio value="internal">组织内部</Radio>
          <Radio value="public">公开</Radio>
        </RadioGroup>

        <div class="form-scene__switches">
          <Switch bind:checked={compactDefault}>默认启用紧凑密度</Switch>
          <Switch bind:checked={autoSync}>自动同步令牌更改</Switch>
        </div>
      </div>

      <div class="form-scene__tags">
        <span class="form-scene__field-label">技术栈标签</span>
        <div class="form-scene__tag-bar">
          {#each selectedTags as tag (tag.label)}
            <Tag
              icon="tag"
              tone={tag.tone}
              removeLabel={`移除 ${tag.label}`}
              onremove={() => toggleTechTag(tag)}
            >
              {tag.label}
            </Tag>
          {:else}
            <small>未选择标签，可点击右侧恢复</small>
          {/each}

          {#each availableTechTags.filter((t) => !selectedTags.some((s) => s.label === t.label)) as missing (missing.label)}
            <button
              type="button"
              class="form-scene__add-tag"
              onclick={() => toggleTechTag(missing)}
            >
              <Icon name="plus" size={11} />
              <span>{missing.label}</span>
            </button>
          {/each}
        </div>
      </div>

      <div class="form-scene__footer">
        <Checkbox bind:checked={agreedPolicy}>
          创建时初始化默认成员权限
        </Checkbox>

        <div class="form-scene__actions">
          <GhostButton type="button" onclick={resetForm}>重置</GhostButton>
          <PrimaryButton type="submit" disabled={!agreedPolicy}>
            创建工作区
          </PrimaryButton>
        </div>
      </div>
    </form>

    <aside class="form-scene__preview" aria-label="表单状态实时快照">
      <span class="form-scene__preview-title">实时状态快照</span>
      <dl>
        <div>
          <dt>名称</dt>
          <dd>{projectName.trim() || '（空）'}</dd>
        </div>
        <div>
          <dt>邮箱</dt>
          <dd>{contactEmail.trim() || '（空）'}</dd>
        </div>
        <div>
          <dt>权限 / 可见性</dt>
          <dd>{String(defaultRole ?? '未选')} · {String(visibility ?? '未选')}</dd>
        </div>
        <div>
          <dt>评审人</dt>
          <dd>
            {reviewerOptions.find((o) => o.value === reviewer)?.label ?? '未分配'}
          </dd>
        </div>
        <div>
          <dt>选项开关</dt>
          <dd>
            {compactDefault ? '紧凑默认' : '常规默认'} ·
            {autoSync ? '自动同步' : '手动同步'}
          </dd>
        </div>
      </dl>
    </aside>
  </div>
</DemoStage>

<style>
  .form-scene {
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) minmax(13rem, 1fr);
    align-items: start;
    gap: 1.25rem;
  }

  .form-scene__form {
    display: grid;
    min-width: 0;
    gap: 0.9rem;
  }

  .form-scene__row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 0.75rem;
  }

  .form-scene__switches {
    display: grid;
    align-content: start;
    gap: 0.15rem;
  }

  .form-scene__tags {
    display: grid;
    gap: 0.35rem;
  }

  .form-scene__field-label {
    color: var(--md-sys-color-on-surface-variant);
    font-size: var(--lds-field-meta-font-size);
    font-weight: 500;
  }

  .form-scene__tag-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .form-scene__tag-bar small {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
  }

  .form-scene__add-tag {
    display: inline-flex;
    min-height: 1.4rem;
    align-items: center;
    gap: 0.2rem;
    padding: 0.1rem 0.45rem;
    border: 0.1rem dashed var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: transparent;
    color: var(--md-sys-color-on-surface-variant);
    font: inherit;
    font-size: 0.68rem;
    cursor: pointer;
  }

  .form-scene__add-tag:hover {
    color: var(--color-lds-primary-content);
    border-color: var(--md-sys-color-primary);
  }

  .form-scene__footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
    padding-top: 0.75rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
  }

  .form-scene__actions {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .form-scene__preview {
    display: grid;
    gap: 0.6rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-group-surface);
  }

  .form-scene__preview-title {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .form-scene__preview dl {
    display: grid;
    gap: 0.45rem;
    margin: 0;
  }

  .form-scene__preview dl > div {
    display: grid;
    gap: 0.05rem;
  }

  .form-scene__preview dt {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.68rem;
  }

  .form-scene__preview dd {
    margin: 0;
    overflow: hidden;
    font-size: 0.78rem;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 52rem) {
    .form-scene {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 36rem) {
    .form-scene__row {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
