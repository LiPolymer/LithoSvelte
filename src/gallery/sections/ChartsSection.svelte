<script lang="ts">
  import {
    Badge,
    BarChart,
    ButtonGroup,
    DonutChart,
    GhostButton,
    LineChart,
    Sparkline,
    Switch,
    type ChartCurve,
    type ChartOrientation,
    type ChartSeries,
    type ChartTone,
    type DonutSlice,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let lineCurve = $state<ChartCurve>('smooth')
  let showArea = $state(true)
  let showDots = $state(false)

  type BarMode = 'grouped' | 'stacked' | 'horizontal'
  let barMode = $state<BarMode>('grouped')

  let barStacked = $derived(barMode === 'stacked')
  let barOrientation = $derived<ChartOrientation>(
    barMode === 'horizontal' ? 'horizontal' : 'vertical',
  )

  const latencyCategories = [
    '00:00',
    '03:00',
    '06:00',
    '09:00',
    '12:00',
    '15:00',
    '18:00',
    '21:00',
    '24:00',
  ]

  let latencySeries = $derived<ChartSeries[]>([
    {
      id: 'p95',
      label: 'P95 延迟',
      data: [38, 32, 29, 48, 56, 44, 52, 46, 36],
      area: showArea,
    },
    {
      id: 'p50',
      label: 'P50 延迟',
      data: [16, 14, 13, 22, 26, 20, 24, 21, 15],
    },
    {
      id: 'budget',
      label: 'SLO 基线',
      data: [45, 45, 45, 45, 45, 45, 45, 45, 45],
      dashed: true,
    },
  ])

  const buildCategories = ['周一', '周二', '周三', '周四', '周五', '周六']
  const buildSeries: ChartSeries[] = [
    {
      id: 'passed',
      label: '通过',
      data: [48, 62, 54, 71, 65, 36],
    },
    {
      id: 'cached',
      label: '命中缓存',
      data: [22, 28, 19, 34, 30, 18],
    },
    {
      id: 'retried',
      label: '重试',
      data: [6, 4, 10, 3, 7, 2],
    },
  ]

  const sparkRows: {
    label: string
    value: string
    delta: string
    tone: ChartTone
    data: number[]
  }[] = [
    {
      label: '请求吞吐',
      value: '1,482 / s',
      delta: '+12.4%',
      tone: 'chart-1',
      data: [18, 22, 19, 25, 24, 31, 29, 36, 34, 41],
    },
    {
      label: '缓存命中率',
      value: '96.4%',
      delta: '+1.8%',
      tone: 'chart-2',
      data: [91, 92, 91.5, 93, 94.2, 93.8, 95.1, 94.9, 96, 96.4],
    },
    {
      label: '队列积压',
      value: '24 项',
      delta: '-31%',
      tone: 'chart-3',
      data: [42, 39, 44, 36, 33, 35, 29, 27, 26, 24],
    },
    {
      label: '错误率',
      value: '0.18%',
      delta: '平稳',
      tone: 'error',
      data: [0.22, 0.19, 0.25, 0.21, 0.17, 0.18, 0.16, 0.19, 0.17, 0.18],
    },
  ]

  const bundleSlices: DonutSlice[] = [
    { id: 'js', label: '核心脚本', value: 142 },
    { id: 'svg', label: '图标雪碧图', value: 96 },
    { id: 'css', label: '主题与样式', value: 54 },
    { id: 'assets', label: '其他资产', value: 28 },
  ]

  const chartPaletteTokens = [
    { index: 1, name: 'chart-1' },
    { index: 2, name: 'chart-2' },
    { index: 3, name: 'chart-3' },
    { index: 4, name: 'chart-4' },
    { index: 5, name: 'chart-5' },
    { index: 6, name: 'chart-6' },
  ]
</script>

<div class="section-stages">
  <DemoStage
    title="HCT 动态图表色板"
    hints={[
      { keys: '顶栏切换种子色', label: '6 个序列色按 HCT 和谐重算' },
      { keys: '亮 / 暗模式', label: '自动匹配统一可读明度' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="chart" variant="outline">6 序列 HCT 派生</Badge>
    {/snippet}

    <div class="palette-strip">
      {#each chartPaletteTokens as token (token.index)}
        <div class="palette-chip">
          <span
            class="palette-chip__swatch"
            style={`background: var(--color-lds-${token.name});`}
            aria-hidden="true"
          ></span>
          <code>--color-lds-{token.name}</code>
        </div>
      {/each}
    </div>
  </DemoStage>

  <DemoStage
    title="折线与面积图 (LineChart)"
    hints={[
      { keys: '悬停 / ← →', label: '准线巡检数据点' },
      { keys: '点击图例', label: '显隐单条序列' },
    ]}
  >
    {#snippet meta()}
      <div class="stage-controls">
        <ButtonGroup
          mode="options"
          bind:value={lineCurve}
          aria-label="折线插值模式"
        >
          <GhostButton value="linear">折线</GhostButton>
          <GhostButton value="smooth">平滑</GhostButton>
        </ButtonGroup>
        <Switch bind:checked={showArea}>面积</Switch>
        <Switch bind:checked={showDots}>节点</Switch>
      </div>
    {/snippet}

    <LineChart
      label="服务请求延迟分布"
      categories={latencyCategories}
      series={latencySeries}
      curve={lineCurve}
      {showDots}
      valueFormatter={(v) => `${v} ms`}
    />
  </DemoStage>

  <DemoStage
    title="柱状与条形图 (BarChart)"
    hints={[
      { keys: '悬停 / 方向键', label: '高亮分组并查看合计' },
      { keys: '点击图例', label: '动态重算刻度' },
    ]}
  >
    {#snippet meta()}
      <ButtonGroup
        mode="options"
        bind:value={barMode}
        aria-label="柱状图布局模式"
      >
        <GhostButton value="grouped">分组</GhostButton>
        <GhostButton value="stacked">堆叠</GhostButton>
        <GhostButton value="horizontal">横向</GhostButton>
      </ButtonGroup>
    {/snippet}

    <BarChart
      label="每周流水线构建统计"
      categories={buildCategories}
      series={buildSeries}
      stacked={barStacked}
      orientation={barOrientation}
      height={barMode === 'horizontal' ? 240 : 220}
      valueFormatter={(v) => `${v} 次`}
    />
  </DemoStage>

  <DemoStage
    title="迷你趋势图与环形占比 (Sparkline / DonutChart)"
    hints={[
      { keys: 'Sparkline', label: '适配指标卡、列表与表格单元格' },
      { keys: 'DonutChart', label: '悬停或点击图例锁定高亮切片' },
    ]}
  >
    <div class="combo-grid">
      <div class="combo-card">
        <strong>行内趋势 (Sparkline)</strong>
        <div class="spark-list">
          {#each sparkRows as row (row.label)}
            <div class="spark-row">
              <div class="spark-row__meta">
                <span>{row.label}</span>
                <small>{row.value} · {row.delta}</small>
              </div>
              <div class="spark-row__plot">
                <Sparkline
                  data={row.data}
                  tone={row.tone}
                  height={28}
                  showEndDot
                  label={`${row.label}趋势`}
                />
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div class="combo-card">
        <strong>产物分布 (DonutChart)</strong>
        <div class="donut-wrap">
          <DonutChart
            label="构建产物占比"
            data={bundleSlices}
            centerLabel="总体积"
            valueFormatter={(v) => `${v} KB`}
          />
        </div>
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

  .stage-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .palette-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .palette-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.3rem 0.55rem;
    border: 0.1rem solid var(--color-lds-card-outline);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-card-subtle);
    font-size: 0.72rem;
  }

  .palette-chip code {
    font-family: var(--mono);
    color: var(--md-sys-color-on-surface-variant);
  }

  .palette-chip__swatch {
    width: 0.85rem;
    height: 0.85rem;
    border-radius: 0.18rem;
  }

  .combo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(19rem, 1fr));
    gap: 1rem;
  }

  .combo-card {
    display: grid;
    align-content: start;
    gap: 0.75rem;
    padding: 0.85rem;
    border: 0.1rem solid var(--color-lds-card-outline);
    border-radius: var(--lds-shape-rest);
    background: var(--color-lds-card-subtle);
  }

  .combo-card > strong {
    font-size: 0.84rem;
    font-weight: 600;
  }

  .spark-list {
    display: grid;
    gap: 0.55rem;
  }

  .spark-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-bottom: 0.55rem;
    border-bottom: 0.1rem solid var(--color-lds-group-divider);
  }

  .spark-row:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }

  .spark-row__meta {
    display: grid;
    min-width: 0;
    gap: 0.1rem;
  }

  .spark-row__meta span {
    font-size: 0.8rem;
    font-weight: 500;
  }

  .spark-row__meta small {
    color: var(--md-sys-color-on-surface-variant);
    font-family: var(--mono);
    font-size: 0.7rem;
    font-variant-numeric: tabular-nums;
  }

  .spark-row__plot {
    width: 7.5rem;
    flex: none;
  }

  .donut-wrap {
    padding-block: 0.25rem;
  }
</style>
