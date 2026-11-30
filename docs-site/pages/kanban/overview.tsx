import { Shell } from '../../components/Shell';
import Content from '../../content/kanban/overview.mdx';

export default function Page() {
  return (
    <Shell currentPath="/kanban/overview">
      <Content />
    </Shell>
  );
}
