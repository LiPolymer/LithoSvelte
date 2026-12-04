<script lang="ts">
  import {
    Alert,
    Badge,
    ButtonGroup,
    GhostButton,
    Icon,
    PrimaryButton,
    Progress,
    Spinner,
    ToastRegion,
    TonalButton,
    createToaster,
    toast,
    type ToastPlacement,
    type ToastTone,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let bannerOpen = $state(true)
  let toastPlacement = $state<ToastPlacement>('bottom-end')
  let toastCount = $state(0)
  let lastToastEvent = $state('等待触发')
  let buildProgress = $state(64)
  let saving = $state(false)

  function adjustProgress(delta: number) {
    buildProgress = Math.min(100, Math.max(0, buildProgress + delta))
  }

  function simulateSave() {
    if (saving) return
    saving = true
    setTimeout(() => {
      saving = false
      toast({
        tone: 'primary',
        title: '保存完成',
        description: '变更已同步到工作区配置。',
      })
    }, 1100)
  }

  const scopedToaster = createToaster({ maxVisible: 4 })

  function fireToast(tone: ToastTone, withAction = false) {
    toastCount += 1
    const labels: Record<ToastTone, { title: string; desc: string }> = {
      neutral: {
        title: `已同步工作区 #${toastCount}`,
        desc: '本地缓存与远端配置一致，无待处理变更。',
      },
      primary: {
        title: `配置已保存 #${toastCount}`,
        desc: '主题种子与紧凑密度设置已写入本地 Cookie。',
      },
      secondary: {
        title: `后台索引更新 #${toastCount}`,
        desc: '已重新扫描 32 个组件与语义 token 定义。',
      },
      tertiary: {
        title: `检测到非默认分支 #${toastCount}`,
        desc: '当前处于 prototype 分支，发布前请核对构建产物。',
      },
      error: {
        title: `部署请求超时 #${toastCount}`,
        desc: '未能连接到构建节点，请稍后重试或检查日志。',
      },
    }

    const payload = labels[tone]
    const options = {
      tone,
      title: payload.title,
      description: payload.desc,
      action: withAction
        ? {
            label: '撤销',
            onclick: () => {
              lastToastEvent = `已撤销 #${toastCount}`
            },
          }
        : undefined,
    }

    if (toastPlacement === 'bottom-end') {
      toast(options)
    } else {
      scopedToaster.push(options)
    }

    lastToastEvent = `已推送 ${tone} 提示`
  }
</script>

<div class="section-stages">
  <DemoStage
    title="内联提示 (Alert)"
    hints={[
      { keys: 'soft (默认)', label: '无外框纯低饱和底色' },
      { keys: 'quote', label: '左侧色条引用式提示' },
      { keys: 'emphasized / outline', label: '带边框强调与透明描边' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="information-o" variant="outline">
        {bannerOpen ? '可关闭横幅已显示' : '已关闭'}
      </Badge>
    {/snippet}

    <div class="alert-stack">
      <Alert tone="neutral" title="默认无框 (soft · neutral)">
        移除外框作为默认样式，保持低饱和低对比 chrome，把阅读焦点留给标题与正文信息。
      </Alert>

      <Alert tone="primary" title="主要提示 (soft · primary)">
        动态配色随主题种子自动推导，适合承载常规上下文引导。
      </Alert>

      <Alert tone="tertiary" variant="quote" title="引用色条 (quote · 默认无图标)">
        左侧独立语义色条已承担视觉锚点，默认不显示图标，更贴近文档引用块与紧凑说明。
      </Alert>

      <Alert
        tone="primary"
        variant="soft"
        icon={false}
        title="无图标模式 (soft · icon=false)"
      >
        任意变体均可传入 <code>icon=&#123;false&#125;</code> 隐藏图标，或在 <code>quote</code> 上显式传入图标名启用。
      </Alert>

      <Alert tone="secondary" variant="outline" title="描边变体 (outline · secondary)">
        透明背景配轻描边，适合嵌在已有填充色的卡片或侧边工作区中。
      </Alert>

      {#if bannerOpen}
        <Alert
          tone="error"
          variant="emphasized"
          title="强调变体 · 连接校验失败 (emphasized · error)"
          dismissible
          dismissLabel="关闭错误提示"
          bind:open={bannerOpen}
        >
          填充底色叠加语义外框用于高优先级提醒：目标端点返回 503，系统将在 30 秒后自动重试。
          {#snippet actions()}
            <TonalButton onclick={() => fireToast('primary')}>
              立即重试
            </TonalButton>
            <GhostButton onclick={() => (bannerOpen = false)}>忽略</GhostButton>
          {/snippet}
        </Alert>
      {:else}
        <div class="alert-restore">
          <GhostButton onclick={() => (bannerOpen = true)}>
            <Icon name="redo" size={14} />
            重新显示可关闭的错误提示
          </GhostButton>
        </div>
      {/if}
    </div>
  </DemoStage>

  <DemoStage
    title="非阻塞轻提示 (Toast)"
    hints={[
      { keys: '悬停 / 聚焦', label: '自动暂停倒计时' },
      { keys: '纯裁切展开', label: '无入场透明度渐入' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="notifications" tone="primary">{lastToastEvent}</Badge>
    {/snippet}

    <div class="toast-controls">
      <div class="toast-controls__row">
        <span class="toast-controls__label">显示位置</span>
        <ButtonGroup
          mode="options"
          bind:value={toastPlacement}
          aria-label="Toast 显示位置"
        >
          <GhostButton value="bottom-end">右下角</GhostButton>
          <GhostButton value="bottom-center">底部居中</GhostButton>
          <GhostButton value="top-end">右上角</GhostButton>
          <GhostButton value="top-center">顶部居中</GhostButton>
        </ButtonGroup>
      </div>

      <div class="toast-controls__triggers">
        <PrimaryButton onclick={() => fireToast('primary', true)}>
          触发带撤销操作
        </PrimaryButton>
        <TonalButton onclick={() => fireToast('neutral')}>中性提示</TonalButton>
        <TonalButton onclick={() => fireToast('secondary')}>次要提示</TonalButton>
        <TonalButton onclick={() => fireToast('tertiary')}>第三色提示</TonalButton>
        <GhostButton onclick={() => fireToast('error')}>错误提示</GhostButton>
      </div>
    </div>
  </DemoStage>

  <DemoStage
    title="加载与进度 (Spinner / Progress)"
    hints={[
      { keys: 'tone="current"', label: '继承按钮文本色' },
      { keys: 'indeterminate', label: '未知耗时流式进度' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="hourglass" variant="outline">{buildProgress}%</Badge>
    {/snippet}

    <div class="loading-grid">
      <div class="loading-card">
        <strong>环形加载器 (Spinner)</strong>
        <div class="spinner-row">
          <Spinner size="sm" label="小号加载中" />
          <Spinner size="md" label="默认加载中" />
          <Spinner size="lg" label="大号加载中" />
          <Spinner size="md" tone="muted" label="次要加载中" />
        </div>

        <div class="spinner-actions">
          <PrimaryButton disabled={saving} onclick={simulateSave}>
            {#if saving}
              <Spinner size="sm" tone="current" />
              保存中…
            {:else}
              模拟异步保存
            {/if}
          </PrimaryButton>

          <TonalButton disabled>
            <Spinner size="sm" tone="current" />
            正在同步
          </TonalButton>
        </div>
      </div>

      <div class="loading-card">
        <div class="progress-head-row">
          <strong>线性进度条 (Progress)</strong>
          <div class="progress-steppers">
            <GhostButton onclick={() => adjustProgress(-15)}>-15%</GhostButton>
            <GhostButton onclick={() => adjustProgress(15)}>+15%</GhostButton>
          </div>
        </div>

        <div class="progress-stack">
          <Progress
            label="构建产物打包"
            value={buildProgress}
            showValue
            tone="primary"
          />
          <Progress
            label="上传索引分片"
            value={42}
            valueText="42 / 100 MB"
            showValue
            tone="secondary"
            size="sm"
          />
          <Progress
            label="重试队列错误率"
            value={18}
            showValue
            tone="error"
            size="sm"
          />
          <Progress label="等待工作节点响应…" indeterminate tone="tertiary" />
        </div>
      </div>
    </div>
  </DemoStage>
</div>

{#if toastPlacement !== 'bottom-end'}
  <ToastRegion
    toaster={scopedToaster}
    placement={toastPlacement}
    label="示例位置通知"
  />
{/if}

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .alert-stack {
    display: grid;
    gap: 0.65rem;
  }

  .alert-restore {
    display: flex;
    justify-content: flex-start;
  }

  .toast-controls {
    display: grid;
    gap: 0.85rem;
  }

  .toast-controls__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .toast-controls__label {
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.78rem;
    font-weight: 500;
  }

  .toast-controls__triggers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .loading-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
    gap: 1rem;
  }

  .loading-card {
    display: grid;
    align-content: start;
    gap: 0.75rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-card-outline);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-card-subtle);
  }

  .loading-card strong {
    font-size: 0.84rem;
    font-weight: 600;
  }

  .spinner-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-block: 0.25rem;
  }

  .spinner-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .progress-head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .progress-steppers {
    display: flex;
    gap: 0.25rem;
  }

  .progress-stack {
    display: grid;
    gap: 0.75rem;
  }
</style>
