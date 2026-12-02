<script lang="ts">
  import {
    AlertDialog,
    Badge,
    Dialog,
    DialogClose,
    GhostButton,
    Icon,
    Menu,
    MenuItem,
    PrimaryButton,
    TextField,
    TonalButton,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let summaryDialogOpen = $state(false)
  let editDialogOpen = $state(false)
  let alertDialogOpen = $state(false)
  let wideDialogOpen = $state(false)
  let dialogWorkspaceName = $state('Litho.')
  let dialogResult = $state('等待操作')
</script>

<DemoStage
  title="对话框与嵌套浮层"
  hints={[
    { keys: 'Tab / Shift+Tab', label: '在对话框内循环焦点' },
    { keys: 'Esc', label: '优先关闭顶层浮层' },
  ]}
>
  {#snippet meta()}
    <Badge icon="details-block" variant="outline">{dialogResult}</Badge>
  {/snippet}

  <div class="dialog-grid">
    <div class="dialog-tile">
      <div class="dialog-tile__copy">
        <Badge icon="details-block">compact · surface</Badge>
        <h4>评审摘要</h4>
        <p>简短的确认面板。</p>
      </div>

      <Dialog
        bind:open={summaryDialogOpen}
        size="compact"
        initialFocus="surface"
        closeLabel="关闭对话框"
      >
        {#snippet trigger()}
          <TonalButton>打开摘要</TonalButton>
        {/snippet}

        {#snippet title()}准备发布{/snippet}
        {#snippet description()}
          分享此工作区前，请检查最终状态。
        {/snippet}

        <div class="dialog-status-banner">
          <Icon name="status_success" size={16} />
          <div>
            <strong>所有检查均已通过</strong>
            <span>将发布 16 个组件与 24 个令牌。</span>
          </div>
        </div>

        {#snippet actions()}
          <DialogClose>
            <GhostButton>暂不</GhostButton>
          </DialogClose>
          <DialogClose>
            <PrimaryButton
              expressive={false}
              onclick={() => (dialogResult = '已确认发布')}
            >
              发布
            </PrimaryButton>
          </DialogClose>
        {/snippet}
      </Dialog>
    </div>

    <div class="dialog-tile">
      <div class="dialog-tile__copy">
        <Badge icon="pencil" tone="primary">default · initialFocus</Badge>
        <h4>编辑工作区</h4>
        <p>在当前上下文中编辑名称。</p>
      </div>

      <Dialog bind:open={editDialogOpen} closeLabel="关闭对话框">
        {#snippet trigger()}
          <TonalButton>编辑详情</TonalButton>
        {/snippet}

        {#snippet title()}工作区详情{/snippet}
        {#snippet description()}
          更新导航与最近活动中使用的名称（当前：{dialogWorkspaceName}）。
        {/snippet}

        <TextField
          label="工作区名称"
          bind:value={dialogWorkspaceName}
          data-lds-dialog-initial-focus=""
          commitOnEnter
        />

        {#snippet actions()}
          <DialogClose>
            <GhostButton>取消</GhostButton>
          </DialogClose>
          <DialogClose>
            <PrimaryButton
              expressive={false}
              onclick={() =>
                (dialogResult = `已保存名称：${dialogWorkspaceName}`)}
            >
              保存更改
            </PrimaryButton>
          </DialogClose>
        {/snippet}
      </Dialog>
    </div>

    <div class="dialog-tile">
      <div class="dialog-tile__copy">
        <Badge icon="warning" tone="error">alertdialog</Badge>
        <h4>放弃更改</h4>
        <p>警告确认，默认聚焦安全操作。</p>
      </div>

      <AlertDialog bind:open={alertDialogOpen} size="compact">
        {#snippet trigger()}
          <TonalButton>打开警告</TonalButton>
        {/snippet}

        {#snippet title()}放弃未保存的更改？{/snippet}
        {#snippet description()}
          当前工作区名称将恢复为已保存的值。
        {/snippet}

        <div class="dialog-alert-banner">
          <Icon name="warning" size={16} />
          <p>离开编辑器后，此操作无法撤销。</p>
        </div>

        {#snippet actions()}
          <DialogClose>
            <GhostButton data-lds-dialog-initial-focus="">
              继续编辑
            </GhostButton>
          </DialogClose>
          <DialogClose>
            <PrimaryButton
              expressive={false}
              onclick={() => {
                dialogWorkspaceName = 'Litho.'
                dialogResult = '已放弃未保存更改'
              }}
            >
              放弃更改
            </PrimaryButton>
          </DialogClose>
        {/snippet}
      </AlertDialog>
    </div>

    <div class="dialog-tile">
      <div class="dialog-tile__copy">
        <Badge icon="expand" tone="secondary">wide · 滚动 + Menu</Badge>
        <h4>工作区评审</h4>
        <p>包含内部滚动区域与嵌套菜单。</p>
      </div>

      <Dialog
        bind:open={wideDialogOpen}
        size="wide"
        closeLabel="关闭对话框"
        style="--lds-dialog-max-height: min(26rem, calc(100dvh - 2rem))"
      >
        {#snippet trigger()}
          <TonalButton>打开宽幅对话框</TonalButton>
        {/snippet}

        {#snippet title()}工作区评审{/snippet}
        {#snippet description()}
          检查长列表正文滚动与嵌套菜单层叠顺序。
        {/snippet}

        <div class="dialog-validation-list">
          <div class="dialog-validation-row">
            <div>
              <strong>显示选项</strong>
              <span>在模态弹窗内打开二级菜单。</span>
            </div>
            <Menu label="对话框显示选项">
              {#snippet trigger()}
                <TonalButton>打开嵌套菜单</TonalButton>
              {/snippet}
              <MenuItem label="紧凑元数据" />
              <MenuItem label="显示动态时间线" />
            </Menu>
          </div>
          <div class="dialog-validation-row">
            <div>
              <strong>工作区名称</strong>
              <span>{dialogWorkspaceName}</span>
            </div>
          </div>
          <div class="dialog-validation-row">
            <div>
              <strong>导航状态</strong>
              <span>共 16 个已配置组件模块</span>
            </div>
          </div>
          <div class="dialog-validation-row">
            <div>
              <strong>发行检查</strong>
              <span>包构建与站点产物互相独立</span>
            </div>
          </div>
        </div>

        {#snippet actions()}
          <DialogClose>
            <PrimaryButton
              expressive={false}
              onclick={() => (dialogResult = '完成宽幅评审')}
            >
              完成
            </PrimaryButton>
          </DialogClose>
        {/snippet}
      </Dialog>
    </div>
  </div>
</DemoStage>

<style>
  .dialog-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .dialog-tile {
    display: grid;
    align-content: space-between;
    justify-items: start;
    gap: 0.85rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-toolbar-border);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .dialog-tile__copy {
    display: grid;
    justify-items: start;
    gap: 0.35rem;
  }

  .dialog-tile__copy h4 {
    margin: 0;
    font-family: var(--heading);
    font-size: 0.92rem;
    font-weight: 600;
  }

  .dialog-tile__copy p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.76rem;
    line-height: 1.45;
  }

  .dialog-status-banner {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 0.55rem;
    padding: 0.7rem;
    border-radius: var(--lds-shape-rest);
    color: var(--color-lds-primary-content);
    background: var(--color-lds-option-selected);
  }

  .dialog-status-banner > div {
    display: grid;
    gap: 0.15rem;
  }

  .dialog-status-banner strong {
    font-size: 0.82rem;
    font-weight: 600;
  }

  .dialog-status-banner span {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.75rem;
  }

  .dialog-alert-banner {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 0.55rem;
    padding: 0.7rem;
    border-radius: var(--lds-shape-rest);
    color: var(--md-sys-color-error);
    background: var(--color-lds-field-error);
  }

  .dialog-alert-banner p {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.76rem;
  }

  .dialog-validation-list {
    display: grid;
    gap: 0.45rem;
  }

  .dialog-validation-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    padding: 0.65rem 0.75rem;
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-group-surface);
  }

  .dialog-validation-row > div {
    display: grid;
    gap: 0.1rem;
  }

  .dialog-validation-row strong {
    font-size: 0.8rem;
    font-weight: 600;
  }

  .dialog-validation-row span {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.74rem;
  }

  @media (max-width: 48rem) {
    .dialog-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
