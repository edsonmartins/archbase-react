import type { PageHeaderData } from '../components/PageHeader';
import componentsPackage from '../../packages/components/package.json';

/** Versão publicada dos pacotes @archbase/* (todos saem com a mesma versão). */
const ARCHBASE_VERSION: string = componentsPackage.version;

export const ARCHBASE_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseEdit',
  description: 'Campo de texto com integração automática ao DataSource v1/v2, suporte a validação e estado controlado.',
  source: '@archbase/components/editors/ArchbaseEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/text-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_MASK_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseMaskEdit',
  description: 'Campo de texto com máscaras predefinidas (CPF, CNPJ, CEP, telefone, placa) e customizadas, integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseMaskEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/text-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseMaskEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_PASSWORD_STRENGTH_METER_DATA: PageHeaderData = {
  title: 'ArchbasePasswordStrengthMeter',
  description: 'Medidor de força de senha com barra de progresso e lista de critérios atendidos.',
  source: '@archbase/components/editors/ArchbasePasswordStrengthMeter',
  package: '@archbase/components',
  docsLink: '/components/editors/text-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbasePasswordStrengthMeter.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_PASSWORD_EDIT_DATA: PageHeaderData = {
  title: 'ArchbasePasswordEdit',
  description: 'Campo de senha com toggle de visibilidade, integração com DataSource e validação opcional de senha forte.',
  source: '@archbase/components/editors/ArchbasePasswordEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/text-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbasePasswordEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_TEXTAREA_DATA: PageHeaderData = {
  title: 'ArchbaseTextArea',
  description: 'Campo de texto multilinha com autosize, múltiplos tamanhos e integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseTextArea',
  package: '@archbase/components',
  docsLink: '/components/editors/text-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseTextArea.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_SELECT_DATA: PageHeaderData = {
  title: 'ArchbaseSelect',
  description: 'Campo de seleção com integração ao DataSource, suporte a lookup e opções dinâmicas.',
  source: '@archbase/components/editors/ArchbaseSelect',
  package: '@archbase/components',
  docsLink: '/components/editors/select-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseSelect.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_ASYNC_SELECT_DATA: PageHeaderData = {
  title: 'ArchbaseAsyncSelect',
  description: 'Campo de seleção com busca assíncrona, paginação e debounce, ideal para grandes volumes de dados.',
  source: '@archbase/components/editors/ArchbaseAsyncSelect',
  package: '@archbase/components',
  docsLink: '/components/editors/select-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseAsyncSelect.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_DATAGRID_DATA: PageHeaderData = {
  title: 'ArchbaseDataGrid',
  description: 'Grid de dados poderoso com virtualização, edição inline, ordenação, filtros e integração total ao DataSource.',
  source: '@archbase/components/datagrid',
  package: '@archbase/components',
  docsLink: '/components/data-display/datagrid',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/datagrid',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_CHECKBOX_DATA: PageHeaderData = {
  title: 'ArchbaseCheckbox',
  description: 'Checkbox com integração ao DataSource, suporte a valores customizados (trueValue/falseValue).',
  source: '@archbase/components/editors/ArchbaseCheckbox',
  package: '@archbase/components',
  docsLink: '/components/editors/boolean-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseCheckbox.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_SWITCH_DATA: PageHeaderData = {
  title: 'ArchbaseSwitch',
  description: 'Switch/Toggle com integração ao DataSource, labels on/off customizáveis.',
  source: '@archbase/components/editors/ArchbaseSwitch',
  package: '@archbase/components',
  docsLink: '/components/editors/boolean-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseSwitch.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_CHIP_DATA: PageHeaderData = {
  title: 'ArchbaseChip',
  description: 'Chip/toggle para valores booleanos com visual de badge, integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseChip',
  package: '@archbase/components',
  docsLink: '/components/editors/boolean-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseChip.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_CHIP_GROUP_DATA: PageHeaderData = {
  title: 'ArchbaseChipGroup',
  description: 'Grupo de chips para seleção única ou múltipla de valores, ideal para categorias e filtros.',
  source: '@archbase/components/editors/ArchbaseChipGroup',
  package: '@archbase/components',
  docsLink: '/components/editors/boolean-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseChipGroup.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_NUMBER_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseNumberEdit',
  description: 'Campo numérico com formatação, separadores de milhar/decimal, prefixo/sufixo e integração ao DataSource.',
  source: '@archbase/components/editors/ArchbaseNumberEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/number-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseNumberEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_DATE_PICKER_DATA: PageHeaderData = {
  title: 'ArchbaseDatePickerEdit',
  description: 'Seletor de data com múltiplos formatos e integração ao DataSource.',
  source: '@archbase/components/editors/ArchbaseDatePickerEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/date-time',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseDatePickerEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_IMAGE_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseImageEdit',
  description: 'Componente para upload e edição de imagens com suporte a DataSource, drag and drop e preview.',
  source: '@archbase/components/editors/ArchbaseImageEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/rich-content',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseImageEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_FILE_ATTACHMENT_DATA: PageHeaderData = {
  title: 'ArchbaseFileAttachment',
  description: 'Componente para upload de múltiplos arquivos com validação de tipo e tamanho.',
  source: '@archbase/components/editors/ArchbaseFileAttachment',
  package: '@archbase/components',
  docsLink: '/components/editors/rich-content',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseFileAttachment.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_RICH_TEXT_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseRichTextEdit',
  description: 'Editor de texto rico baseado no SunEditor com formatação, listas, tabelas, imagens e integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseRichTextEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/rich-content',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseRichTextEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_KEY_VALUE_EDITOR_DATA: PageHeaderData = {
  title: 'ArchbaseKeyValueEditor',
  description: 'Editor de pares chave-valor para configurações, variáveis de ambiente e metadados.',
  source: '@archbase/components/editors/ArchbaseKeyValueEditor',
  package: '@archbase/components',
  docsLink: '/components/editors/specialized',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseKeyValueEditor.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_RATING_DATA: PageHeaderData = {
  title: 'ArchbaseRating',
  description: 'Componente de avaliação com estrelas, suporte a frações e integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseRating',
  package: '@archbase/components',
  docsLink: '/components/editors/specialized',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseRating.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_JSON_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseJsonEdit',
  description: 'Editor de JSON com syntax highlighting, validação e formatação automática.',
  source: '@archbase/components/editors/ArchbaseJsonEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/specialized',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseJsonEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_COMPOSITE_FILTERS_DATA: PageHeaderData = {
  title: 'ArchbaseCompositeFilters',
  description: 'Componente de filtros compostos com interface interativa e saída em formato RSQL para integração com APIs.',
  source: '@archbase/components/filters/ArchbaseCompositeFilters',
  package: '@archbase/components',
  docsLink: '/components/filters/composite-filters',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/filters/ArchbaseCompositeFilters.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_TIME_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseTimeEdit',
  description: 'Seletor de hora com formato 12h/24h, integração com DataSource e suporte a segundos.',
  source: '@archbase/components/editors/ArchbaseTimeEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/date-time',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseTimeEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_ASYNC_MULTI_SELECT_DATA: PageHeaderData = {
  title: 'ArchbaseAsyncMultiSelect',
  description: 'Seleção múltipla com busca assíncrona, paginação e integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseAsyncMultiSelect',
  package: '@archbase/components',
  docsLink: '/components/editors/select-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseAsyncMultiSelect.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_TREE_SELECT_DATA: PageHeaderData = {
  title: 'ArchbaseTreeSelect',
  description: 'Seleção hierárquica com estrutura de árvore, múltiplos níveis e integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseTreeSelect',
  package: '@archbase/components',
  docsLink: '/components/editors/select-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseTreeSelect.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_LOOKUP_SELECT_DATA: PageHeaderData = {
  title: 'ArchbaseLookupSelect',
  description: 'Campo de seleção com capacidade de lookup em fontes de dados externas ou internas.',
  source: '@archbase/components/editors/ArchbaseLookupSelect',
  package: '@archbase/components',
  docsLink: '/components/editors/select-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseLookupSelect.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_LOOKUP_NUMBER_DATA: PageHeaderData = {
  title: 'ArchbaseLookupNumber',
  description: 'Campo de entrada numérica com capacidade de lookup de informações relacionadas.',
  source: '@archbase/components/editors/ArchbaseLookupNumber',
  package: '@archbase/components',
  docsLink: '/components/editors/number-inputs',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseLookupNumber.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_OPERATION_HOURS_EDITOR_DATA: PageHeaderData = {
  title: 'ArchbaseOperationHoursEditor',
  description: 'Editor especializado para configuração de horários de funcionamento com múltiplos dias e intervalos.',
  source: '@archbase/components/editors/ArchbaseOperationHoursEditor',
  package: '@archbase/components',
  docsLink: '/components/editors/specialized',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseOperationHoursEditor.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_CRON_EXPRESSION_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseCronExpressionEdit',
  description: 'Editor de expressões cron com modal visual para configurar tarefas agendadas.',
  source: '@archbase/components/editors/ArchbaseCronExpressionEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/specialized',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseCronExpressionEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};


export const ARCHBASE_LOOKUP_EDIT_DATA: PageHeaderData = {
  title: 'ArchbaseLookupEdit',
  description: 'Campo com botão de busca para seleção de valores através de modal/popup.',
  source: '@archbase/components/editors/ArchbaseLookupEdit',
  package: '@archbase/components',
  docsLink: '/components/editors/specialized',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseLookupEdit.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_SPLIT_PANE_DATA: PageHeaderData = {
  title: 'ArchbaseSplitPane',
  description: 'Layout com painéis redimensionáveis (horizontal/vertical), ideal para master-detail, editores com preview e dashboards.',
  source: '@archbase/layout/containers/split-pane',
  package: '@archbase/layout',
  docsLink: '/layout/split-pane',
  npmUrl: 'https://www.npmjs.com/package/@archbase/layout',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/layout/src/containers/split-pane',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_DOCK_LAYOUT_DATA: PageHeaderData = {
  title: 'ArchbaseDockLayout',
  description: 'Layout dockável estilo IDE com drag-and-drop, painéis flexíveis, splitters e presets prontos (dashboard, IDE, analytics, explorer). Baseado em dockview (MIT, zero-dependencies).',
  source: '@archbase/layout/dock',
  package: '@archbase/layout',
  docsLink: '/components/layout/dock-layout',
  npmUrl: 'https://www.npmjs.com/package/@archbase/layout',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/layout/src/dock',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_MOSAIC_LAYOUT_DATA: PageHeaderData = {
  title: 'ArchbaseMosaicLayout',
  description: 'Layout em mosaico (tiling) com painéis reorganizáveis, redimensionáveis e fecháveis. Baseado em react-mosaic-component.',
  source: '@archbase/layout/mosaic',
  package: '@archbase/layout',
  docsLink: '/layout/advanced-layouts',
  npmUrl: 'https://www.npmjs.com/package/@archbase/layout',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/layout/src/mosaic',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_RESIZABLE_LAYOUT_DATA: PageHeaderData = {
  title: 'ArchbaseResizableLayout',
  description: 'Layout com painéis redimensionáveis via divisórias arrastáveis, persistência de estado e direção configurável. Baseado em react-resizable-panels.',
  source: '@archbase/layout/resizable',
  package: '@archbase/layout',
  docsLink: '/layout/advanced-layouts',
  npmUrl: 'https://www.npmjs.com/package/@archbase/layout',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/layout/src/resizable',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_ONBOARDING_TOUR_DATA: PageHeaderData = {
  title: 'ArchbaseOnboardingTour',
  description: 'Tour interativo de onboarding para introduzir novos usuários às funcionalidades do sistema.',
  source: '@archbase/components/onboarding',
  package: '@archbase/components',
  docsLink: '/components/feedback/onboarding',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/onboarding',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_LIST_VIEW_TABLE_DATA: PageHeaderData = {
  title: 'ArchbaseListViewTable',
  description: 'Tabela no estilo Finder do macOS com ordenação, redimensionamento de colunas e suporte a hierarquias.',
  source: '@archbase/components/list-view',
  package: '@archbase/components',
  docsLink: '/components/data-display/list-view',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/list-view',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_PDF_VIEWER_DATA: PageHeaderData = {
  title: 'ArchbasePDFViewer',
  description: 'Visualizador de PDF completo com anotações (destaques, comentários, marcadores), navegação, zoom, rotação e integração com DataSource.',
  source: '@archbase/components/viewers',
  package: '@archbase/components',
  docsLink: '/components/viewers/pdf-viewer',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbasePDFViewer.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_QRCODE_DATA: PageHeaderData = {
  title: 'ArchbaseQRCode',
  description: 'Gerador de QR Code customizável com controle de tamanho, cores e nível de correção de erro.',
  source: '@archbase/components/viewers/ArchbaseQRCode',
  package: '@archbase/components',
  docsLink: '/components/data-display/display-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbaseQRCode.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_CODE_VIEWER_DATA: PageHeaderData = {
  title: 'ArchbaseCodeViewer',
  description: 'Visualizador de código com syntax highlighting, numeração de linhas e botão de copiar.',
  source: '@archbase/components/viewers/ArchbaseCodeViewer',
  package: '@archbase/components',
  docsLink: '/components/data-display/display-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbaseCodeViewer.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_DIFF_VIEWER_DATA: PageHeaderData = {
  title: 'ArchbaseDiffViewer',
  description: 'Visualizador de diferenças entre dois textos com modo split e unificado.',
  source: '@archbase/components/viewers/ArchbaseDiffViewer',
  package: '@archbase/components',
  docsLink: '/components/data-display/display-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbaseDiffViewer.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_JSON_TREE_DATA: PageHeaderData = {
  title: 'ArchbaseJsonTree',
  description: 'Visualizador de JSON em formato de árvore expansível para inspeção interativa de dados.',
  source: '@archbase/components/viewers/ArchbaseJsonTree',
  package: '@archbase/components',
  docsLink: '/components/data-display/display-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbaseJsonTree.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_XML_VIEWER_DATA: PageHeaderData = {
  title: 'ArchbaseXmlViewer',
  description: 'Visualizador de XML com syntax highlighting, formatação automática e numeração de linhas.',
  source: '@archbase/components/viewers/ArchbaseXmlViewer',
  package: '@archbase/components',
  docsLink: '/components/data-display/display-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbaseXmlViewer.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_GANTT_DATA: PageHeaderData = {
  title: 'ArchbaseGantt',
  description: 'Gráfico de Gantt interativo para cronogramas de projetos com dependências, progresso e integração com DataSource.',
  source: '@archbase/components/gantt',
  package: '@archbase/components',
  docsLink: '/components/data-display/advanced-data',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/gantt',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_RESOURCE_TIMELINE_DATA: PageHeaderData = {
  title: 'ArchbaseResourceTimeline',
  description: 'Timeline de recursos para alocação de pessoas, equipamentos e salas, baseada em vis-timeline.',
  source: '@archbase/components/resource-timeline',
  package: '@archbase/components',
  docsLink: '/components/data-display/advanced-data',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/resource-timeline',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_SPREADSHEET_DATA: PageHeaderData = {
  title: 'ArchbaseSpreadsheet',
  description: 'Planilha interativa com fórmulas, formatação e edição, baseada em @fortune-sheet/react.',
  source: '@archbase/components/spreadsheet',
  package: '@archbase/components',
  docsLink: '/components/data-display/advanced-data',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/spreadsheet',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_FEATURE_FLAGS_DATA: PageHeaderData = {
  title: 'ArchbaseFeatureFlags',
  description: 'Integração com Unleash para feature flags, A/B testing e rollouts graduais de funcionalidades.',
  source: '@archbase/feature-flags',
  package: '@archbase/feature-flags',
  docsLink: '/components/feature-flags/feature-flags',
  npmUrl: 'https://www.npmjs.com/package/@archbase/feature-flags',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/feature-flags/src',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_TAG_INPUT_DATA: PageHeaderData = {
  title: 'ArchbaseTagInput',
  description: 'Componente de entrada de tags com separadores, limite de tags e integração com DataSource.',
  source: '@archbase/components/editors/ArchbaseTagInput',
  package: '@archbase/components',
  docsLink: '/components/editors/new-editors',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseTagInput.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_MULTI_EMAIL_DATA: PageHeaderData = {
  title: 'ArchbaseMultiEmail',
  description: 'Componente para entrada de múltiplos endereços de e-mail com validação automática. Baseado no react-multi-email.',
  source: '@archbase/components/editors/ArchbaseMultiEmail',
  package: '@archbase/components',
  docsLink: '/components/editors/new-editors',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseMultiEmail.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_SIGNATURE_PAD_DATA: PageHeaderData = {
  title: 'ArchbaseSignaturePad',
  description: 'Componente para captura de assinaturas digitais com exportação em base64. Baseado no react-signature-canvas.',
  source: '@archbase/components/editors/ArchbaseSignaturePad',
  package: '@archbase/components',
  docsLink: '/components/editors/new-editors',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseSignaturePad.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_MENTION_INPUT_DATA: PageHeaderData = {
  title: 'ArchbaseMentionInput',
  description: 'Componente de entrada de texto com suporte a menções (@usuários, #tags). Construído sobre o Mentions do Mantine.',
  source: '@archbase/components/editors/ArchbaseMentionInput',
  package: '@archbase/components',
  docsLink: '/components/editors/new-editors',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseMentionInput.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_DUAL_LISTBOX_DATA: PageHeaderData = {
  title: 'ArchbaseDualListbox',
  description: 'Componente de seleção com duas listas lado a lado para mover itens entre disponíveis e selecionados. Implementado com Mantine puro.',
  source: '@archbase/components/editors/ArchbaseDualListbox',
  package: '@archbase/components',
  docsLink: '/components/editors/new-editors',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseDualListbox.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_DOC_VIEWER_DATA: PageHeaderData = {
  title: 'ArchbaseDocViewer',
  description: 'Visualizador universal de documentos com suporte a PDF, imagens, Office e texto.',
  source: '@archbase/components/viewers/ArchbaseDocViewer',
  package: '@archbase/components',
  docsLink: '/components/viewers/document-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/viewers/ArchbaseDocViewer.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_BARCODE_SCANNER_DATA: PageHeaderData = {
  title: 'ArchbaseBarcodeScanner',
  description: 'Scanner de códigos de barras e QR codes usando a API nativa BarcodeDetector.',
  source: '@archbase/components/editors/ArchbaseBarcodeScanner',
  package: '@archbase/components',
  docsLink: '/components/editors/scanner-grid',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseBarcodeScanner.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_LIGHT_GRID_DATA: PageHeaderData = {
  title: 'ArchbaseLightGrid',
  description: 'Grid leve de alta performance baseado em canvas. Baseado em sheet-happens.',
  source: '@archbase/components/editors/ArchbaseLightGrid',
  package: '@archbase/components',
  docsLink: '/components/editors/scanner-grid',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseLightGrid.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_COLUMN_SELECTOR_DATA: PageHeaderData = {
  title: 'ArchbaseColumnSelector',
  description: 'Seletor de colunas com checkboxes e reordenação para configurar visibilidade.',
  source: '@archbase/components/filters/ArchbaseColumnSelector',
  package: '@archbase/components',
  docsLink: '/components/filters/column-tools',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/filters/ArchbaseColumnSelector.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_NOTIFICATION_CENTER_DATA: PageHeaderData = {
  title: 'ArchbaseNotificationCenter',
  description: 'Centro de notificações com ícone de sino, badge e lista em popover/drawer.',
  source: '@archbase/components/notification/ArchbaseNotificationCenter',
  package: '@archbase/components',
  docsLink: '/components/feedback/notification-center',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/notification/ArchbaseNotificationCenter.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

// =============================================
// Charts / Gauges
// =============================================

export const ARCHBASE_SPARKLINE_DATA: PageHeaderData = {
  title: 'ArchbaseSparkline',
  description: 'Mini gráfico de linha compacto para exibição de tendências em espaços reduzidos.',
  source: '@archbase/components/charts/ArchbaseSparkline',
  package: '@archbase/components',
  docsLink: '/components/charts/archbase-sparkline',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/charts/ArchbaseSparkline.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_ARC_GAUGE_DATA: PageHeaderData = {
  title: 'ArchbaseArcGauge',
  description: 'Gauge circular (arco) para exibição de métricas e indicadores de performance.',
  source: '@archbase/components/charts/ArchbaseArcGauge',
  package: '@archbase/components',
  docsLink: '/components/charts/archbase-arc-gauge',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/charts/ArchbaseArcGauge.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_LINEAR_GAUGE_DATA: PageHeaderData = {
  title: 'ArchbaseLinearGauge',
  description: 'Gauge linear (barra) para exibição de métricas com zonas de cor configuráveis.',
  source: '@archbase/components/charts/ArchbaseLinearGauge',
  package: '@archbase/components',
  docsLink: '/components/charts/archbase-linear-gauge',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/charts/ArchbaseLinearGauge.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

// =============================================
// Feedback
// =============================================

export const ARCHBASE_CHUNK_PROGRESS_BAR_DATA: PageHeaderData = {
  title: 'ArchbaseChunkProgressBar',
  description: 'Barra de progresso segmentada em chunks para visualizar etapas de processos.',
  source: '@archbase/components/feedback/ArchbaseChunkProgressBar',
  package: '@archbase/components',
  docsLink: '/components/feedback/archbase-chunk-progress-bar',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/feedback/ArchbaseChunkProgressBar.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_SKELETON_TEMPLATES_DATA: PageHeaderData = {
  title: 'Skeleton Templates',
  description: 'Coleção de skeletons pré-configurados para DataGrid, Form, Card, Kanban e List.',
  source: '@archbase/components/feedback/skeletons',
  package: '@archbase/components',
  docsLink: '/components/feedback/archbase-skeleton-templates',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/feedback/skeletons',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_RIPPLE_DATA: PageHeaderData = {
  title: 'ArchbaseRipple',
  description: 'Efeito de ondulação (ripple) estilo Material Design para feedback visual.',
  source: '@archbase/components/feedback/ArchbaseRipple',
  package: '@archbase/components',
  docsLink: '/components/feedback/archbase-ripple',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/feedback/ArchbaseRipple.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

// =============================================
// Navigation
// =============================================

export const ARCHBASE_CONTEXT_MENU_DATA: PageHeaderData = {
  title: 'ArchbaseContextMenu',
  description: 'Menu de contexto ativado por clique direito com suporte a submenus e ícones.',
  source: '@archbase/components/navigation/ArchbaseContextMenu',
  package: '@archbase/components',
  docsLink: '/components/navigation/archbase-context-menu',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/navigation/ArchbaseContextMenu.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_ACTION_SHEET_DATA: PageHeaderData = {
  title: 'ArchbaseActionSheet',
  description: 'Bottom sheet para mobile com opções de ação, adaptativo para desktop.',
  source: '@archbase/components/navigation/ArchbaseActionSheet',
  package: '@archbase/components',
  docsLink: '/components/navigation/archbase-action-sheet',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/navigation/ArchbaseActionSheet.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_BOTTOM_NAVIGATION_DATA: PageHeaderData = {
  title: 'ArchbaseBottomNavigation',
  description: 'Barra de navegação fixa na parte inferior para apps mobile/PWA.',
  source: '@archbase/components/navigation/ArchbaseBottomNavigation',
  package: '@archbase/components',
  docsLink: '/components/navigation/archbase-bottom-navigation',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/navigation/ArchbaseBottomNavigation.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_APP_BAR_DATA: PageHeaderData = {
  title: 'ArchbaseAppBar',
  description: 'Barra superior de aplicação responsiva com logo, título, ações e menu burger.',
  source: '@archbase/components/navigation/ArchbaseAppBar',
  package: '@archbase/components',
  docsLink: '/components/navigation/archbase-app-bar',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/navigation/ArchbaseAppBar.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

// =============================================
// Editors (novos)
// =============================================

export const ARCHBASE_NUMBER_STEPPER_DATA: PageHeaderData = {
  title: 'ArchbaseNumberStepper',
  description: 'Campo numérico com botões de incremento/decremento para quantidades e contadores.',
  source: '@archbase/components/editors/ArchbaseNumberStepper',
  package: '@archbase/components',
  docsLink: '/components/editors/archbase-number-stepper',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseNumberStepper.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_AI_PROMPT_INPUT_DATA: PageHeaderData = {
  title: 'ArchbaseAIPromptInput',
  description: 'Campo de texto especializado para prompts de IA com histórico, sugestões e voz.',
  source: '@archbase/components/editors/ArchbaseAIPromptInput',
  package: '@archbase/components',
  docsLink: '/components/editors/archbase-ai-prompt-input',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseAIPromptInput.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_COLOR_GRADIENT_PICKER_DATA: PageHeaderData = {
  title: 'ArchbaseColorGradientPicker',
  description: 'Seletor de cores avançado com swatches, eyedropper e suporte a alpha.',
  source: '@archbase/components/editors/ArchbaseColorGradientPicker',
  package: '@archbase/components',
  docsLink: '/components/editors/archbase-color-gradient-picker',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/editors/ArchbaseColorGradientPicker.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

// =============================================
// Media Gallery
// =============================================

export const ARCHBASE_LIGHTBOX_DATA: PageHeaderData = {
  title: 'ArchbaseLightbox',
  description: 'Visualizador de imagens em tela cheia com zoom, navegação por teclado, thumbnails, slideshow e suporte a captions.',
  source: '@archbase/components/display/ArchbaseLightbox',
  package: '@archbase/components',
  docsLink: '/components/data-display/media-gallery',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/display/ArchbaseLightbox.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};

export const ARCHBASE_PHOTO_ALBUM_DATA: PageHeaderData = {
  title: 'ArchbasePhotoAlbum',
  description: 'Galeria de fotos responsiva com três layouts: rows (altura uniforme), columns (estilo Pinterest) e masonry (colunas balanceadas).',
  source: '@archbase/components/display/ArchbasePhotoAlbum',
  package: '@archbase/components',
  docsLink: '/components/data-display/media-gallery',
  npmUrl: 'https://www.npmjs.com/package/@archbase/components',
  sourceUrl: 'https://github.com/edsonmartins/archbase-react/blob/main/packages/components/src/display/ArchbasePhotoAlbum.tsx',
  license: 'MIT',
  version: ARCHBASE_VERSION,
};
