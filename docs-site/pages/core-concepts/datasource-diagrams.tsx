import dynamic from 'next/dynamic';
import { Shell } from '../../components/Shell';

const Content = dynamic(() => import('../../content/core-concepts/datasource-diagrams.mdx'), {
  ssr: false,
  loading: () => <div style={{ padding: '1rem' }}>Carregando...</div>
});

export default function Page() {
  return (
    <Shell currentPath="/core-concepts/datasource-diagrams">
      <Content />
    </Shell>
  );
}
