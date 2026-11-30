import dynamic from 'next/dynamic';
import { Shell } from '../../components/Shell';

const Content = dynamic(() => import('../../content/templates/two-column-form-template.mdx'), {
  ssr: false,
  loading: () => <div style={{ padding: '1rem' }}>Carregando...</div>
});

export default function Page() {
  return (
    <Shell currentPath="/templates/two-column-form-template">
      <Content />
    </Shell>
  );
}
