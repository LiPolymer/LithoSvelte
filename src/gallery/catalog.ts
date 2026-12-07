export type GallerySectionId =
  | 'overview'
  | 'buttons'
  | 'toolbar'
  | 'tooltip'
  | 'selection-controls'
  | 'text-field'
  | 'choice-fields'
  | 'form-composition'
  | 'list'
  | 'data-table'
  | 'badge-tag'
  | 'card'
  | 'charts'
  | 'prose'
  | 'navigation'
  | 'menu'
  | 'popover'
  | 'dialog'
  | 'feedback'
  | 'split-pane'
  | 'viewport'

export type GalleryGroupId =
  | 'general'
  | 'actions'
  | 'inputs'
  | 'collections'
  | 'navigation'
  | 'overlays'

export interface GallerySectionMeta {
  id: GallerySectionId
  index: string
  group: GalleryGroupId
  groupLabel: string
  title: string
  navLabel: string
  icon: string
  summary: string
  components: readonly string[]
}

export interface GalleryGroupMeta {
  id: GalleryGroupId
  label: string
  icon: string
  items: readonly GallerySectionId[]
}

export const gallerySections: readonly GallerySectionMeta[] = [
  {
    id: 'overview',
    index: '00',
    group: 'general',
    groupLabel: '总览',
    title: '概览与动态配色',
    navLabel: '概览与配色',
    icon: 'overview',
    summary: '工作台示例与动态配色预览。',
    components: ['ThemeSeedPicker', 'Material Tokens', 'Mini Workspace'],
  },
  {
    id: 'buttons',
    index: '01',
    group: 'actions',
    groupLabel: '操作',
    title: '按钮与按钮组',
    navLabel: '按钮与按钮组',
    icon: 'play',
    summary: '三种强调层级、图标按钮及分组模式。',
    components: [
      'PrimaryButton',
      'TonalButton',
      'GhostButton',
      'IconButton',
      'ButtonGroup',
    ],
  },
  {
    id: 'toolbar',
    index: '02',
    group: 'actions',
    groupLabel: '操作',
    title: '工具栏',
    navLabel: '工具栏',
    icon: 'settings',
    summary: '水平与垂直命令栏及方向键导航。',
    components: ['Toolbar', 'ToolbarSeparator'],
  },
  {
    id: 'tooltip',
    index: '03',
    group: 'actions',
    groupLabel: '操作',
    title: '工具提示',
    navLabel: '工具提示',
    icon: 'comment',
    summary: '四向锚点、延时悬停与相邻快速接力。',
    components: ['Tooltip'],
  },
  {
    id: 'selection-controls',
    index: '04',
    group: 'inputs',
    groupLabel: '输入',
    title: '复选框、单选框与开关',
    navLabel: '复选、单选与开关',
    icon: 'check',
    summary: '三态复选框、单选组与即时开关。',
    components: ['Checkbox', 'RadioGroup', 'Radio', 'Switch'],
  },
  {
    id: 'text-field',
    index: '05',
    group: 'inputs',
    groupLabel: '输入',
    title: '文本框与文本域',
    navLabel: '文本框与文本域',
    icon: 'pencil',
    summary: '单行前后缀、可清空、Enter 提交与多行文本域。',
    components: ['TextField', 'Textarea'],
  },
  {
    id: 'choice-fields',
    index: '06',
    group: 'inputs',
    groupLabel: '输入',
    title: '选择框与组合框',
    navLabel: '选择框与组合框',
    icon: 'chevron-down',
    summary: '下拉选择与可搜索关键词过滤。',
    components: ['Select', 'Combobox'],
  },
  {
    id: 'form-composition',
    index: '07',
    group: 'inputs',
    groupLabel: '输入',
    title: '场景表单示例',
    navLabel: '场景表单示例',
    icon: 'doc-text',
    summary: '多类表单控件组合与实时校验。',
    components: ['TextField', 'Select', 'Combobox', 'RadioGroup', 'Switch', 'Tag'],
  },
  {
    id: 'list',
    index: '08',
    group: 'collections',
    groupLabel: '集合',
    title: '紧凑列表',
    navLabel: '紧凑列表',
    icon: 'list-bulleted',
    summary: '单选列表行、摘要与行内操作栏。',
    components: ['List', 'ListItem'],
  },
  {
    id: 'data-table',
    index: '09',
    group: 'collections',
    groupLabel: '集合',
    title: '数据表格',
    navLabel: '数据表格',
    icon: 'table',
    summary: '多选表格、全选控制与行操作栏。',
    components: ['DataTable', 'DataTableRow', 'DataTableSelectAll'],
  },
  {
    id: 'badge-tag',
    index: '10',
    group: 'collections',
    groupLabel: '集合',
    title: '徽标与标签',
    navLabel: '徽标与标签',
    icon: 'tag',
    summary: '五种动态色调与可移除标签。',
    components: ['Badge', 'Tag'],
  },
  {
    id: 'card',
    index: '11',
    group: 'collections',
    groupLabel: '集合',
    title: '卡片',
    navLabel: '卡片',
    icon: 'applications',
    summary: '不同层级与密度的分组容器。',
    components: ['Card'],
  },
  {
    id: 'charts',
    index: '12',
    group: 'collections',
    groupLabel: '集合',
    title: '图表',
    navLabel: '图表',
    icon: 'chart',
    summary: '折线、柱状、环形图与迷你趋势图。',
    components: ['LineChart', 'BarChart', 'DonutChart', 'Sparkline'],
  },
  {
    id: 'prose',
    index: '13',
    group: 'collections',
    groupLabel: '集合',
    title: '文档排版、折叠面板与代码块',
    navLabel: '文档与折叠块',
    icon: 'book',
    summary: 'Markdown 文档排版、折叠面板与代码块。',
    components: ['Prose', 'Expander', 'CodeBlock'],
  },
  {
    id: 'navigation',
    index: '14',
    group: 'navigation',
    groupLabel: '导航',
    title: '树、导航栏与标签页',
    navLabel: '导航与标签页',
    icon: 'project',
    summary: '目录树、可折叠侧边导航栏与标签页。',
    components: [
      'NavigationTree',
      'NavigationTreeItem',
      'NavigationRail',
      'NavigationRailItem',
      'Tabs',
      'Tab',
      'TabPanel',
    ],
  },
  {
    id: 'menu',
    index: '15',
    group: 'overlays',
    groupLabel: '浮层与布局',
    title: '菜单',
    navLabel: '菜单',
    icon: 'ellipsis_v',
    summary: '命令项、嵌套子菜单、复选/单选菜单与对齐方向。',
    components: [
      'Menu',
      'MenuItem',
      'MenuLabel',
      'MenuSeparator',
      'MenuSub',
      'MenuCheckboxItem',
      'MenuRadioGroup',
      'MenuRadioItem',
    ],
  },
  {
    id: 'popover',
    index: '16',
    group: 'overlays',
    groupLabel: '浮层与布局',
    title: '弹层',
    navLabel: '弹层',
    icon: 'comment-dots',
    summary: '锚点浮层与自定义内容面板。',
    components: ['Popover', 'PopoverClose'],
  },
  {
    id: 'dialog',
    index: '17',
    group: 'overlays',
    groupLabel: '浮层与布局',
    title: '对话框',
    navLabel: '对话框',
    icon: 'details-block',
    summary: '不同尺寸弹窗、警告确认与嵌套菜单。',
    components: ['Dialog', 'AlertDialog', 'DialogClose'],
  },
  {
    id: 'feedback',
    index: '18',
    group: 'overlays',
    groupLabel: '浮层与布局',
    title: '反馈、提示与进度',
    navLabel: '反馈与进度',
    icon: 'notifications',
    summary: '内联提示、轻提示队列、加载器与进度条。',
    components: ['Alert', 'ToastRegion', 'toast', 'Spinner', 'Progress'],
  },
  {
    id: 'split-pane',
    index: '19',
    group: 'overlays',
    groupLabel: '浮层与布局',
    title: '分割面板',
    navLabel: '分割面板',
    icon: 'sidebar',
    summary: '水平与垂直可调分割区域。',
    components: ['SplitPane'],
  },
  {
    id: 'viewport',
    index: '20',
    group: 'overlays',
    groupLabel: '浮层与布局',
    title: '视口与滚动容器',
    navLabel: '视口与滚动',
    icon: 'expand',
    summary: '可平移缩放画布舞台与水平溢出渐隐行。',
    components: ['PanZoomStage', 'ScrollFadeRow'],
  },
] as const

export const galleryGroups: readonly GalleryGroupMeta[] = [
  {
    id: 'actions',
    label: '操作',
    icon: 'applications',
    items: ['buttons', 'toolbar', 'tooltip'],
  },
  {
    id: 'inputs',
    label: '输入',
    icon: 'pencil',
    items: ['selection-controls', 'text-field', 'choice-fields', 'form-composition'],
  },
  {
    id: 'collections',
    label: '集合与展示',
    icon: 'list-bulleted',
    items: ['list', 'data-table', 'badge-tag', 'card', 'charts', 'prose'],
  },
  {
    id: 'navigation',
    label: '导航',
    icon: 'link',
    items: ['navigation'],
  },
  {
    id: 'overlays',
    label: '浮层与布局',
    icon: 'sidebar',
    items: ['menu', 'popover', 'dialog', 'feedback', 'split-pane', 'viewport'],
  },
] as const

export const sectionById: Record<GallerySectionId, GallerySectionMeta> =
  Object.fromEntries(gallerySections.map((section) => [section.id, section])) as Record<
    GallerySectionId,
    GallerySectionMeta
  >

export const seedPresets: readonly {
  name: string
  seed: `#${string}`
}[] = [
  { name: '青柠', seed: '#a4e12a' },
  { name: '钴蓝', seed: '#2b7fff' },
  { name: '青碧', seed: '#0d9488' },
  { name: '暮紫', seed: '#8a4fff' },
  { name: '珊瑚', seed: '#e85d4a' },
  { name: '琥珀', seed: '#d97706' },
]
