<script lang="ts">
  import {
    Alert,
    Badge,
    ButtonGroup,
    GhostButton,
    Icon,
    PrimaryButton,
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
      { keys: '5 种动态色调', label: '不硬编码 success / warning' },
      { keys: 'soft / outline', label: '低饱和填充与描边变体' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="information-o" variant="outline">
        {bannerOpen ? '可关闭横幅已显示' : '已关闭'}
      </Badge>
    {/snippet}

    <div class="alert-stack">
      <Alert tone="neutral" title="中性信息">
        保持低饱和低对比 chrome，把阅读焦点留给标题与正文信息。
      </Alert>

      <Alert tone="primary" title="主要提示" variant="soft">
        动态配色会随主题种子自动推导，适合强调当前上下文的核心指引。
      </Alert>

      <Alert tone="secondary" title="次要说明" variant="outline">
        描边变体适合放在已有填充背景的卡片或侧边工作区中。
      </Alert>

      <Alert tone="tertiary" title="第三色提示">
        用于区别于主色的平行提醒，避免依赖固定黄绿色语义。
      </Alert>

      {#if bannerOpen}
        <Alert
          tone="error"
          title="连接校验失败"
          dismissible
          dismissLabel="关闭错误提示"
          bind:open={bannerOpen}
        >
          目标端点返回 503，系统将在 30 秒后自动重试，或手动立即检查配置。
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
</style>
