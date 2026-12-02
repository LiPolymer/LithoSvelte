<script lang="ts">
  import {
    Badge,
    Checkbox,
    Radio,
    RadioGroup,
    Switch,
    type RadioValue,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let featureKeyboard = $state(true)
  let featureTheme = $state(true)
  let featureTouch = $state(false)

  let allFeaturesChecked = $derived(
    featureKeyboard && featureTheme && featureTouch,
  )
  let someFeaturesChecked = $derived(
    (featureKeyboard || featureTheme || featureTouch) && !allFeaturesChecked,
  )

  function toggleAllFeatures(event: Event & { currentTarget: HTMLInputElement }) {
    const next = event.currentTarget.checked
    featureKeyboard = next
    featureTheme = next
    featureTouch = next
  }

  let themeMode = $state<RadioValue | undefined>('system')
  let defaultVisibility = $state<RadioValue | undefined>()
  let compactRows = $state(true)
  let liveSync = $state(false)
</script>

<div class="section-stages">
  <div class="two-col">
    <DemoStage title="Checkbox · 联动三态">
      {#snippet meta()}
        <Badge icon="check" tone={allFeaturesChecked ? 'primary' : 'neutral'}>
          {allFeaturesChecked
            ? '已全选'
            : someFeaturesChecked
              ? '部分选中'
              : '未选中'}
        </Badge>
      {/snippet}

      <div class="checkbox-tree">
        <Checkbox
          checked={allFeaturesChecked}
          indeterminate={someFeaturesChecked}
          onchange={toggleAllFeatures}
        >
          启用全部工作区特性
        </Checkbox>

        <div class="checkbox-tree__children">
          <Checkbox bind:checked={featureKeyboard}>键盘导航</Checkbox>
          <Checkbox bind:checked={featureTheme}>动态配色</Checkbox>
          <Checkbox bind:checked={featureTouch}>触控尺寸适配</Checkbox>
        </div>

        <div class="probe-strip">
          <span class="probe-strip__label">禁用 / 探针</span>
          <div class="probe-strip__row forced-state">
            <Checkbox disabled>禁用未选</Checkbox>
            <Checkbox checked disabled>禁用已选</Checkbox>
            <Checkbox data-demo-state="hover">悬停</Checkbox>
            <Checkbox data-demo-state="focus" checked>聚焦</Checkbox>
            <Checkbox data-demo-state="pressed">按下</Checkbox>
          </div>
        </div>
      </div>
    </DemoStage>

    <DemoStage title="Switch">
      <div class="switch-panel">
        <div class="switch-group">
          <Switch bind:checked={compactRows}>紧凑行</Switch>
          <Switch bind:checked={liveSync}>实时同步</Switch>
          <Switch disabled>外部通知（禁用）</Switch>
          <Switch checked disabled>审计日志（禁用）</Switch>
        </div>

        <div class="probe-strip">
          <span class="probe-strip__label">探针</span>
          <div class="probe-strip__row forced-state">
            <Switch data-demo-state="hover">悬停</Switch>
            <Switch data-demo-state="focus" checked>聚焦</Switch>
            <Switch data-demo-state="pressed">按下</Switch>
          </div>
        </div>
      </div>
    </DemoStage>
  </div>

  <DemoStage
    title="RadioGroup 与 Radio"
    hints={[{ keys: '↑ ↓ / ← →', label: '切换选项' }]}
  >
    <div class="radio-grid">
      <RadioGroup
        legend="主题模式"
        orientation="horizontal"
        helperText="默认跟随当前系统。"
        bind:value={themeMode}
      >
        <Radio value="system">跟随系统</Radio>
        <Radio value="light">浅色</Radio>
        <Radio value="dark">深色</Radio>
        <Radio value="contrast" disabled>高对比度</Radio>
      </RadioGroup>

      <RadioGroup
        legend="默认可见性"
        error={defaultVisibility === undefined
          ? '请选择可见性级别。'
          : undefined}
        helperText={defaultVisibility !== undefined
          ? `已选：${String(defaultVisibility)}`
          : undefined}
        required
        bind:value={defaultVisibility}
      >
        <Radio value="private">私有</Radio>
        <Radio value="internal">内部</Radio>
        <Radio value="public">公开</Radio>
      </RadioGroup>

      <div class="forced-state">
        <RadioGroup legend="探针" orientation="horizontal">
          <Radio value="hover" data-demo-state="hover">悬停</Radio>
          <Radio value="focus" data-demo-state="focus">聚焦</Radio>
          <Radio value="pressed" data-demo-state="pressed">按下</Radio>
        </RadioGroup>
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

  .two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .checkbox-tree,
  .switch-panel {
    display: grid;
    gap: 0.75rem;
  }

  .checkbox-tree__children {
    display: grid;
    gap: 0.1rem;
    margin-inline-start: 0.65rem;
    padding-inline-start: 0.85rem;
    border-inline-start: 0.1rem solid var(--color-lds-group-divider);
  }

  .switch-group {
    display: grid;
    gap: 0.25rem;
  }

  .probe-strip {
    display: grid;
    gap: 0.35rem;
    padding-top: 0.65rem;
    border-top: 0.1rem solid var(--color-lds-group-divider);
  }

  .probe-strip__label {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.72rem;
    font-weight: 500;
  }

  .probe-strip__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.85rem;
  }

  .forced-state :global([data-demo-state]) {
    pointer-events: none;
  }

  .radio-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: 1rem 1.25rem;
  }

  @media (max-width: 54rem) {
    .two-col,
    .radio-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
