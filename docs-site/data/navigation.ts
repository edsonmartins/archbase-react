export interface NavItem {
  label: string;
  href?: string;
  children?: NavItem[];
}

export const NAVIGATION_DATA: NavItem[] = [
  { label: 'Introdução', href: '/' },
  {
    label: 'Getting Started',
    children: [
      { label: 'Instalação', href: '/getting-started/installation' },
      { label: 'Quick Start', href: '/getting-started/quick-start' },
      { label: 'Estrutura do Projeto', href: '/getting-started/project-structure' },
    ],
  },
  {
    label: 'Core Concepts',
    children: [
      { label: 'Providers', href: '/core-concepts/providers' },
      { label: 'DataSource v2', href: '/core-concepts/datasource-v2' },
      { label: 'Fluxo de Aprendizado', href: '/core-concepts/datasource-learning-path' },
      { label: 'Diagramas do DataSource', href: '/core-concepts/datasource-diagrams' },
      { label: 'Hooks', href: '/core-concepts/hooks' },
      { label: 'Validação', href: '/core-concepts/validation' },
      { label: 'i18n', href: '/core-concepts/i18n' },
    ],
  },
  {
    label: 'Components',
    children: [
      { label: 'Visão Geral', href: '/components/overview' },
      {
        label: 'Editors',
        children: [
          { label: 'Text Inputs', href: '/components/editors/text-inputs' },
          { label: 'Select Inputs', href: '/components/editors/select-inputs' },
          { label: 'Number Inputs', href: '/components/editors/number-inputs' },
          { label: 'Date/Time', href: '/components/editors/date-time' },
          { label: 'Boolean Inputs', href: '/components/editors/boolean-inputs' },
          { label: 'Rich Content', href: '/components/editors/rich-content' },
          { label: 'Specialized', href: '/components/editors/specialized' },
          { label: 'Advanced Inputs', href: '/components/editors/new-editors' },
          { label: 'Scanner & Grid', href: '/components/editors/scanner-grid' },
          { label: 'AI Prompt Input', href: '/components/editors/archbase-ai-prompt-input' },
          { label: 'CEP', href: '/components/editors/archbase-cep-input' },
          { label: 'CPF/CNPJ', href: '/components/editors/archbase-cpf-cnpj-input' },
          { label: 'Moeda', href: '/components/editors/archbase-currency-input' },
          { label: 'OTP Input', href: '/components/editors/archbase-otp-input' },
          { label: 'Number Stepper', href: '/components/editors/archbase-number-stepper' },
          { label: 'Range Slider', href: '/components/editors/archbase-range-slider' },
          { label: 'DateTime Picker', href: '/components/editors/archbase-datetime-picker-edit' },
          { label: 'Date/DateTime Range', href: '/components/editors/archbase-date-picker-range' },
          { label: 'Time Range Selector', href: '/components/editors/archbase-time-range-selector' },
          { label: 'Tag Input Edit', href: '/components/editors/archbase-tag-input-edit' },
          { label: 'In-Place Editor', href: '/components/editors/archbase-in-place-editor' },
          { label: 'Markdown', href: '/components/editors/archbase-markdown' },
          { label: 'Markdown Edit', href: '/components/editors/archbase-markdown-edit' },
          { label: 'Color Picker', href: '/components/editors/archbase-color-picker' },
          { label: 'Color Gradient Picker', href: '/components/editors/archbase-color-gradient-picker' },
          { label: 'File Attachment', href: '/components/editors/archbase-file-attachment' },
          { label: 'Video Player', href: '/components/editors/archbase-video-player' },
          { label: 'Thermal Printer', href: '/components/editors/archbase-thermal-printer' },
        ],
      },
      {
        label: 'Data Display',
        children: [
          { label: 'DataGrid', href: '/components/data-display/datagrid' },
          { label: 'Lists', href: '/components/data-display/lists' },
          { label: 'Charts', href: '/components/data-display/charts' },
          { label: 'Display Tools', href: '/components/data-display/display-tools' },
          { label: 'Advanced Data', href: '/components/data-display/advanced-data' },
          { label: 'Media Gallery', href: '/components/data-display/media-gallery' },
          { label: 'List View', href: '/components/data-display/list-view' },
          { label: 'Carousel', href: '/components/data-display/archbase-carousel' },
          { label: 'Marquee / Ticker', href: '/components/data-display/archbase-marquee' },
          { label: 'Barcode Generator', href: '/components/data-display/archbase-barcode-generator' },
          { label: 'Timeline (D3)', href: '/components/data-display/archbase-timeline' },
          { label: 'Vis Timeline', href: '/components/data-display/archbase-vis-timeline' },
          { label: 'Efeitos Visuais', href: '/components/data-display/archbase-visual-effects' },
        ],
      },
      {
        label: 'Charts',
        children: [
          { label: 'Sparkline', href: '/components/charts/archbase-sparkline' },
          { label: 'Arc Gauge', href: '/components/charts/archbase-arc-gauge' },
          { label: 'Linear Gauge', href: '/components/charts/archbase-linear-gauge' },
        ],
      },
      {
        label: 'Viewers',
        children: [
          { label: 'Document Tools', href: '/components/viewers/document-tools' },
          { label: 'PDF Viewer', href: '/components/viewers/pdf-viewer' },
          { label: 'File Previewer', href: '/components/viewers/archbase-file-previewer' },
        ],
      },
      {
        label: 'Filters',
        children: [
          { label: 'Column Selector', href: '/components/filters/column-tools' },
          { label: 'Composite Filters', href: '/components/filters/composite-filters' },
        ],
      },
      {
        label: 'Forms',
        children: [
          { label: 'Form Wizard e Field Array', href: '/components/forms/archbase-form-wizard' },
        ],
      },
      {
        label: 'Layout',
        children: [
          { label: 'Dock Layout', href: '/components/layout/dock-layout' },
        ],
      },
      {
        label: 'Feedback',
        children: [
          { label: 'Notifications', href: '/components/feedback/notifications' },
          { label: 'Notification Center', href: '/components/feedback/notification-center' },
          { label: 'Modals', href: '/components/feedback/modals' },
          { label: 'Onboarding', href: '/components/feedback/onboarding' },
          { label: 'Chunk Progress Bar', href: '/components/feedback/archbase-chunk-progress-bar' },
          { label: 'Skeleton Templates', href: '/components/feedback/archbase-skeleton-templates' },
          { label: 'Ripple', href: '/components/feedback/archbase-ripple' },
          { label: 'Sticky Top Bar', href: '/components/feedback/archbase-sticky-top-bar' },
          { label: 'Theme Color Editor', href: '/components/feedback/archbase-theme-color-editor' },
        ],
      },
      {
        label: 'Navigation',
        children: [
          { label: 'Buttons', href: '/components/navigation/buttons' },
          { label: 'Action Sheet', href: '/components/navigation/archbase-action-sheet' },
          { label: 'App Bar', href: '/components/navigation/archbase-app-bar' },
          { label: 'Bottom Navigation', href: '/components/navigation/archbase-bottom-navigation' },
          { label: 'Context Menu', href: '/components/navigation/archbase-context-menu' },
          { label: 'Keyboard Shortcuts', href: '/components/navigation/archbase-keyboard-shortcuts' },
          { label: 'Magnify Dock', href: '/components/navigation/archbase-magnify-dock' },
          { label: 'Spotlight', href: '/components/navigation/archbase-spotlight' },
        ],
      },
      {
        label: 'Debug',
        children: [
          { label: 'Inspector', href: '/components/debug/inspector' },
          { label: 'Dev Tools (@archbase/tools)', href: '/components/debug/archbase-dev-tools' },
        ],
      },
      {
        label: 'Feature Flags',
        children: [
          { label: 'Feature Flags', href: '/components/feature-flags/feature-flags' },
        ],
      },
    ],
  },
  {
    label: 'Templates',
    children: [
      { label: 'Visão Geral', href: '/templates/overview' },
      { label: 'Form Template', href: '/templates/form-template' },
      { label: 'Grid Template', href: '/templates/grid-template' },
      { label: 'Lookup Template', href: '/templates/lookup-template' },
      { label: 'Modal Template', href: '/templates/modal-template' },
      { label: 'Masonry Template', href: '/templates/masonry-template' },
      { label: 'Space Template', href: '/templates/space-template' },
      { label: 'Panel Template', href: '/templates/panel-template' },
      { label: 'Two Column Form Template', href: '/templates/two-column-form-template' },
    ],
  },
  {
    label: 'Layout',
    children: [
      { label: 'Visão Geral', href: '/layout/overview' },
      { label: 'Containers', href: '/layout/containers' },
      { label: 'Space System', href: '/layout/space-system' },
      { label: 'Dockable', href: '/layout/dockable' },
      { label: 'Split Pane', href: '/layout/split-pane' },
      { label: 'Advanced Layouts', href: '/layout/advanced-layouts' },
    ],
  },
  {
    label: 'Admin',
    children: [
      { label: 'Visão Geral', href: '/admin/overview' },
      { label: 'Main Layout', href: '/admin/main-layout' },
      { label: 'Sidebar', href: '/admin/sidebar' },
      { label: 'Navigation', href: '/admin/navigation' },
      { label: 'Tabs', href: '/admin/tabs' },
      { label: 'Header', href: '/admin/header' },
      { label: 'Drawers', href: '/admin/drawers' },
      { label: 'KeepAlive e Estado', href: '/admin/keep-alive' },
    ],
  },
  {
    label: 'Security',
    children: [
      { label: 'Security & Authentication', href: '/security/security' },
      { label: 'Fluxo de Aprendizado', href: '/security/security-learning-path' },
      { label: 'Visão Geral', href: '/security/overview' },
      { label: 'Authentication', href: '/security/authentication' },
      { label: 'IdP externo (OIDC)', href: '/security/oidc' },
      { label: 'Authorization', href: '/security/authorization' },
      { label: 'Providers', href: '/security/providers' },
      { label: 'Components', href: '/security/components' },
      { label: 'UI Components', href: '/security/ui-components' },
    ],
  },
  {
    label: 'Advanced',
    children: [
      { label: 'Query Builder', href: '/advanced/query-builder' },
      { label: 'Filters', href: '/advanced/filters' },
    ],
  },
  {
    label: 'Analytics',
    children: [
      { label: 'Visão Geral', href: '/analytics/overview' },
      { label: 'Core', href: '/analytics/core' },
      { label: 'Componentes Mantine', href: '/analytics/mantine' },
      { label: 'Workspace (dockview)', href: '/analytics/dockview' },
      { label: 'Tabela VTable', href: '/analytics/vtable' },
    ],
  },
  {
    label: 'Scheduler',
    children: [{ label: 'Visão Geral', href: '/scheduler/overview' }],
  },
  {
    label: 'Kanban',
    children: [{ label: 'Visão Geral', href: '/kanban/overview' }],
  },
  {
    label: 'Effects',
    children: [{ label: 'Visão Geral', href: '/effects/overview' }],
  },
  {
    label: 'SSR',
    children: [
      { label: 'Visão Geral', href: '/ssr/overview' },
      { label: 'Providers', href: '/ssr/providers' },
      { label: 'DataSource SSR', href: '/ssr/datasource-ssr' },
      { label: 'TanStack Integration', href: '/ssr/tanstack-integration' },
    ],
  },
  {
    label: 'Guides',
    children: [
      { label: 'Best Practices', href: '/guides/best-practices' },
      { label: 'Performance', href: '/guides/performance' },
      { label: 'Accessibility', href: '/guides/accessibility' },
      { label: 'Testing', href: '/guides/testing' },
      { label: 'Theming', href: '/guides/theming' },
      { label: 'Migração v2 → v3', href: '/guides/migration-v2-v3' },
    ],
  },
  {
    label: 'API Reference',
    children: [
      { label: 'Core', href: '/api-reference/core' },
      { label: 'Data', href: '/api-reference/data' },
      { label: 'Components', href: '/api-reference/components' },
      { label: 'Template', href: '/api-reference/template' },
      { label: 'Layout', href: '/api-reference/layout' },
      { label: 'Admin', href: '/api-reference/admin' },
      { label: 'Security', href: '/api-reference/security' },
      { label: 'Advanced', href: '/api-reference/advanced' },
      { label: 'SSR', href: '/api-reference/ssr' },
    ],
  },
  {
    label: 'Troubleshooting',
    children: [
      { label: 'FAQ', href: '/troubleshooting/faq' },
      { label: 'Problemas Comuns', href: '/troubleshooting/common-issues' },
      { label: 'Mensagens de Erro', href: '/troubleshooting/error-messages' },
    ],
  },
];
