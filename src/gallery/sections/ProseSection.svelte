<script lang="ts">
  import {
    Alert,
    Badge,
    CodeBlock,
    Expander,
    Icon,
    Prose,
    Switch,
    toast,
  } from '../../lib'
  import DemoStage from '../DemoStage.svelte'

  let showLineNumbers = $state(true)
  let copyCount = $state(0)
  let advancedOpen = $state(true)

  const installSnippet = `pnpm add github:LithiumFish/Litho#v0.1.0`

  const usageSnippet = `<script lang="ts">
  import { Alert, CodeBlock, Prose } from 'litho'
  import 'litho/styles.css'
<\/script>

<Prose as="article">
  <h1>Litho 设计系统</h1>
  <p>面向高信息密度生产力界面的 Svelte 5 组件与文档排版体系。</p>
  <Alert variant="quote" tone="primary" title="动态配色">
    只需更改种子色，控件、图表与文档排版都会自动联动更新。
  </Alert>
</Prose>`

  const plainSnippet = `export const themeConfig = {
  seed: '#2b7fff',
  mode: 'system',
}`

  function handleCodeCopy(snippetName: string) {
    copyCount += 1
    toast({
      tone: 'primary',
      title: `已复制 ${snippetName}`,
      description: '代码文本已写入系统剪贴板。',
    })
  }
</script>

<div class="section-stages">
  <DemoStage
    title="折叠面板 (Expander)"
    hints={[
      { keys: 'subtle / outlined / ghost', label: '三种容器层级' },
      { keys: '0fr → 1fr', label: '与导航树同源的固定顶边裁切动效' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="chevron-down" variant="outline">
        {advancedOpen ? '受控面板已展开' : '受控面板已收起'}
      </Badge>
    {/snippet}

    <div class="expander-stack">
      <Expander
        title="高级构建选项 (subtle · 默认)"
        description="受控 bind:open，支持图标与右侧附属徽标。"
        bind:open={advancedOpen}
      >
        {#snippet leading()}
          <Icon name="settings" size={14} />
        {/snippet}
        {#snippet trailing()}
          <Badge icon="check" tone="primary">已启用</Badge>
        {/snippet}
        <p class="expander-demo-text">
          <code>Expander</code> 复用了 <code>NavigationTree</code> 的固定顶边垂直裁切展开动效，同时也可由
          <code>&lt;Prose&gt;</code> 自动将文档内的原生 <code>&lt;details&gt;</code> 原地升级为同一套控件。
        </p>
      </Expander>

      <Expander
        variant="outlined"
        title="描边变体 (outlined)"
        description="透明底色配细描边，适合嵌在已有填充色的卡片区域中。"
      >
        <p class="expander-demo-text">
          收起态下内容区自动设置 <code>inert</code> 与 <code>aria-hidden</code>，防止 Tab 焦点误入不可见控件。
        </p>
      </Expander>

      <Expander
        variant="ghost"
        title="无框变体 (ghost)"
      >
        <p class="expander-demo-text">
          去除了外框和分割线，正文自动与标题文本左缘对齐，适合 FAQ 或次级折叠说明。
        </p>
      </Expander>

      <Expander
        title="禁用状态 (disabled)"
        description="不可展开，不响应悬停或键盘触发。"
        disabled
      >
        <p class="expander-demo-text">不可见内容。</p>
      </Expander>
    </div>
  </DemoStage>

  <DemoStage
    title="代码块组件 (CodeBlock)"
    hints={[
      { keys: '文件名 + 语言标', label: '完整头部与一键复制' },
      { keys: '无头部模式', label: '复制按钮自动悬浮右上角' },
    ]}
  >
    {#snippet meta()}
      <div class="stage-meta">
        <Switch bind:checked={showLineNumbers}>显示行号</Switch>
        <Badge icon="doc-code" variant="outline">已复制 {copyCount} 次</Badge>
      </div>
    {/snippet}

    <div class="code-showcase">
      <CodeBlock
        filename="src/routes/docs/+page.svelte"
        language="svelte"
        code={usageSnippet}
        {showLineNumbers}
        copyLabel="复制"
        copiedLabel="已复制"
        oncopy={() => handleCodeCopy('+page.svelte')}
      />

      <div class="code-showcase__pair">
        <CodeBlock
          language="bash"
          code={installSnippet}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('安装命令')}
        />

        <CodeBlock
          code={plainSnippet}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('纯代码片段')}
        />
      </div>
    </div>
  </DemoStage>

  <DemoStage
    title="GitHub Markdown (GFM) 文档实景预览"
    hints={[
      { keys: '默认撑满容器', label: '版心宽度交由文档站布局控制' },
      { keys: ':where() 隔离', label: '混排 Litho 活组件不串样式' },
    ]}
  >
    {#snippet meta()}
      <Badge icon="book" tone="primary">README 模拟</Badge>
    {/snippet}

    <div class="readme-paper">
      <Prose as="article">
        <h1>Litho Design System</h1>

        <p>
          <strong>Litho</strong> 是一套面向桌面工作台与文档系统的 Svelte 5 组件语言，坚持
          <mark>控件紧凑、布局舒展</mark> 的密度原则，并基于 Material HCT 动态色板驱动所有界面与图表。
          访问 <a href="#overview">动态配色概览</a> 或按下 <kbd>Ctrl</kbd> + <kbd>K</kbd> 可快速切换主题种子。
        </p>

        <blockquote>
          <p>
            低饱和、低对比 chrome 把视觉焦点留给真正需要阅读的内容、数据与关键状态反馈，而不是装饰性的粗边框。
          </p>
        </blockquote>

        <h2>快速开始</h2>

        <p>
          通过 <code>litho</code> 引入组件，再导入一次 <code>litho/styles.css</code> 即可启用全部语义令牌与
          <code>.lds-prose</code> 排版层（<del>无需手写重置表</del>，开箱兼容亮暗主题）。
        </p>

        <CodeBlock
          filename="terminal"
          language="bash"
          code={installSnippet}
          copyLabel="复制"
          copiedLabel="已复制"
          oncopy={() => handleCodeCopy('README 安装命令')}
        />

        <h3>GFM 覆盖清单</h3>

        <ul>
          <li class="task-list-item">
            <input type="checkbox" checked disabled /> 标题层级 <code>h1</code>–<code>h6</code>（无默认底线）与锚点滚动偏移
          </li>
          <li class="task-list-item">
            <input type="checkbox" checked disabled /> 引用块、行内 <code>code</code>、按键变体 <kbd>Esc</kbd>、高亮与删除线
          </li>
          <li class="task-list-item">
            <input type="checkbox" checked disabled /> 任务列表自动升级为 <code>Checkbox</code>，原生 <code>&lt;details&gt;</code> 自动升级为 <code>Expander</code>
          </li>
          <li class="task-list-item">
            <input type="checkbox" /> 外部按需接入 Shiki / Prism 语法高亮（可点击勾选体验可交互任务项）
          </li>
        </ul>

        <Alert variant="quote" tone="tertiary" title="提示 · 混排活组件">
          由于 <code>.lds-prose</code> 使用 <code>:where()</code> 低特异性选择器并排除了组件根类，你可以在 Markdown 文档中直接混排
          <code>Alert</code>、<code>CodeBlock</code>、<code>DataTable</code> 或任意交互式演示。
        </Alert>

        <h3>核心令牌对照</h3>

        <table>
          <thead>
            <tr>
              <th>令牌名称</th>
              <th>舒适密度</th>
              <th>紧凑密度</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>--lds-prose-font-size</code></td>
              <td>0.9375rem</td>
              <td>0.875rem</td>
              <td>正文字号基准</td>
            </tr>
            <tr>
              <td><code>--lds-prose-line-height</code></td>
              <td>1.65</td>
              <td>1.6</td>
              <td>长文阅读行高</td>
            </tr>
            <tr>
              <td><code>--lds-prose-block-gap</code></td>
              <td>0.9rem</td>
              <td>0.7rem</td>
              <td>段落与块级元素垂直间距</td>
            </tr>
          </tbody>
        </table>

        <hr />

        <h4>嵌套列表与折叠说明</h4>

        <ol>
          <li>
            解析层与样式层解耦：
            <ul>
              <li>静态站点可用 <code>mdsvex</code> 直接混写 Svelte 组件；</li>
              <li>服务端渲染的 HTML 可直接包裹进 <code>&lt;Prose&gt;</code> 或 <code>&lt;div class="lds-prose"&gt;</code>。</li>
            </ul>
          </li>
          <li>原生 <code>.markdown-alert</code> 容器会自动继承 Litho 的离边色条样式。</li>
        </ol>

        <details open>
          <summary>查看 .markdown-alert 自动升级为带图标 Alert (quote)</summary>
          <div class="markdown-alert markdown-alert-note">
            <p class="markdown-alert-title">NOTE</p>
            <p>外部 Markdown 管线输出的标准 GitHub <code>.markdown-alert</code> HTML，在 <code>&lt;Prose&gt;</code> 内会自动升级为真正的带图标 <code>Alert (quote)</code> 组件。</p>
          </div>
          <div class="markdown-alert markdown-alert-tip">
            <p class="markdown-alert-title">TIP</p>
            <p>支持 <code>note</code>、<code>tip</code>、<code>important</code>、<code>warning</code>、<code>caution</code> 五种 GFM Alert 语义自动映射。</p>
          </div>
          <div class="markdown-alert markdown-alert-warning">
            <p class="markdown-alert-title">WARNING</p>
            <p>色条、图标、字号与紧凑密度完全复用 <code>Alert</code> 与 <code>Icon</code>，不维护两套重复样式。</p>
          </div>
          <div class="markdown-alert markdown-alert-caution">
            <p class="markdown-alert-title">CAUTION</p>
            <p>渲染不可信用户输入生成的 HTML 时，请在写入 <code>&#123;@html&#125;</code> 前完成安全清洗。</p>
          </div>
        </details>
      </Prose>
    </div>
  </DemoStage>
</div>

<style>
  .section-stages {
    display: grid;
    min-width: 0;
    gap: 1rem;
  }

  .stage-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .code-showcase {
    display: grid;
    min-width: 0;
    gap: 0.75rem;
  }

  .code-showcase__pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
    gap: 0.75rem;
  }

  .readme-paper {
    padding: clamp(0.85rem, 2vw, 1.35rem);
    border: 0.1rem solid var(--color-lds-card-outline);
    border-radius: var(--lds-shape-rest);
    background: var(--md-sys-color-surface);
  }

  .expander-stack {
    display: grid;
    gap: 0.6rem;
  }

  .expander-demo-text {
    margin: 0;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 0.8rem;
    line-height: 1.5;
  }
</style>
