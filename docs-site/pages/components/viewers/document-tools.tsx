import React from 'react';
import dynamic from 'next/dynamic';
import { Shell } from '../../../components/Shell';
import { PageHeader } from '../../../components/PageHeader';
import { DocsTabs } from '../../../components/DocsTabs';
import { ARCHBASE_DOC_VIEWER_DATA } from '../../../data/components-data';
import docgen from '../../../docgen.json';
import { STYLES_API_DATA } from '../../../styles-api';

const ArchbaseDocViewerDocs = dynamic(() => import('../../../content/components/viewers/archbase-doc-viewer.mdx'), {
  ssr: false,
  loading: () => <div style={{ padding: '1rem' }}>Carregando...</div>
});

export default function DocumentToolsPage() {
  return (
    <Shell currentPath="/components/viewers/document-tools">
      <PageHeader data={ARCHBASE_DOC_VIEWER_DATA} />
      <DocsTabs
        docgen={docgen}
        componentsProps={['ArchbaseDocViewer']}
        componentsStyles={['ArchbaseDocViewer']}
        stylesApiData={STYLES_API_DATA}
      >
        <ArchbaseDocViewerDocs />
      </DocsTabs>
    </Shell>
  );
}
