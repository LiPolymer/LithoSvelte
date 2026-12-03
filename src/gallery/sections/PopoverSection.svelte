<script lang="ts">
  import {
    Badge,
    GhostButton,
    Icon,
    IconButton,
    Popover,
    PopoverClose,
    PrimaryButton,
    Switch,
    TextField,
    TonalButton,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let filterOpen = $state(false)
  let filterKeyword = $state('release-v2')
  let onlyAssigned = $state(true)
  let includeArchived = $state(false)
  let lastAction = $state('就绪')

  function applyFilter() {
    lastAction = `已筛选「${filterKeyword || '全部'}」`
    filterOpen = false
  }
</script>

<DemoStage
  title="非菜单锚点弹层"
  hints={[
    { keys: 'Esc', label: '关闭弹层并恢复焦点' },
    { keys: '点击外部', label: '收起弹层' },
    { keys: 'PopoverClose', label: '声明式关闭动作' },
  ]}
>
  {#snippet meta()}
    <Badge icon="comment-dots" tone="primary">{lastAction}</Badge>
  {/snippet}

  <div class="popover-grid">
    <div class="popover-card">
      <div class="popover-card__copy">
        <strong>快速筛选面板</strong>
        <p>
          支持嵌入表单、开关与操作按钮，通过 <code>initialFocus="first"</code> 自动聚焦首个输入控件。
        </p>
      </div>

      <Popover
        bind:open={filterOpen}
        label="筛选条件"
        placement="bottom"
        align="start"
        initialFocus="first"
      >
        {#snippet trigger()}
          <TonalButton>
            <Icon name="filter" size={14} />
            筛选条件
          </TonalButton>
        {/snippet}

        <div class="popover-panel">
          <header class="popover-panel__head">
            <strong>筛选视图</strong>
            <PopoverClose>
              <IconButton icon="close" size="compact" label="关闭筛选" />
            </PopoverClose>
          </header>

          <TextField
            label="关键词"
            bind:value={filterKeyword}
            placeholder="分支或标签名"
          />

          <div class="popover-panel__switches">
            <Switch bind:checked={onlyAssigned}>仅看指派给我</Switch>
            <Switch bind:checked={includeArchived}>包含已归档项</Switch>
          </div>

          <footer class="popover-panel__actions">
            <PopoverClose>
              <GhostButton>取消</GhostButton>
            </PopoverClose>
            <PrimaryButton onclick={applyFilter}>应用筛选</PrimaryButton>
          </footer>
        </div>
      </Popover>
    </div>

    <div class="popover-card">
      <div class="popover-card__copy">
        <strong>四向锚点与只读说明</strong>
        <p>与 Menu 共享浮层栈和裁切展开语言，可安全嵌套在对话框或工具栏中。</p>
      </div>

      <div class="popover-directions">
        {#each [
          { placement: 'top', label: '上方展开' },
          { placement: 'bottom', label: '下方展开' },
          { placement: 'left', label: '左侧展开' },
          { placement: 'right', label: '右侧展开' },
        ] as item (item.placement)}
          <Popover
            label={item.label}
            placement={item.placement as 'top' | 'bottom' | 'left' | 'right'}
          >
            {#snippet trigger()}
              <GhostButton>{item.label}</GhostButton>
            {/snippet}

            <div class="popover-note">
              <strong>{item.label}</strong>
              <p>视口边缘自动翻转与位移，收起后焦点回到触发按钮。</p>
              <div class="popover-note__footer">
                <PopoverClose>
                  <TonalButton onclick={() => (lastAction = `已关闭${item.label}`)}>
                    知道了
                  </TonalButton>
                </PopoverClose>
              </div>
            </div>
          </Popover>
        {/each}
      </div>
    </div>
  </div>
</DemoStage>

<style>
  .popover-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
    gap: 1rem;
  }

  .popover-card {
    display: grid;
    align-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-card-outline);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-card-subtle);
  }

  .popover-card__copy {
    display: grid;
    gap: 0.25rem;
  }

  .popover-card__copy strong {
    font-size: 0.86rem;
    font-weight: 600;
  }

  .popover-card__copy p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.76rem;
    line-height: 1.45;
  }

  .popover-directions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .popover-panel {
    display: grid;
    width: 17.5rem;
    gap: 0.65rem;
  }

  .popover-panel__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .popover-panel__head strong {
    font-size: 0.86rem;
    font-weight: 600;
  }

  .popover-panel__switches {
    display: grid;
    gap: 0.4rem;
  }

  .popover-panel__actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
    padding-top: 0.25rem;
  }

  .popover-note {
    display: grid;
    width: 15.5rem;
    gap: 0.45rem;
  }

  .popover-note strong {
    font-size: 0.84rem;
    font-weight: 600;
  }

  .popover-note p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.76rem;
    line-height: 1.45;
  }

  .popover-note__footer {
    display: flex;
    justify-content: flex-end;
    padding-top: 0.2rem;
  }
</style>
