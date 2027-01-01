import { useApp } from '@/contexts/AppContext';
import { statusCounts } from '@/lib/contentStatus';
interface Props {rows:Parameters<typeof statusCounts>[0]}
export default function StatusSummary({rows}:Props){const {t}=useApp();const counts=statusCounts(rows);return <dl className="status-summary">{[['published','منشور','Published'],['hidden','مخفي','Hidden'],['draft','مسودة','Draft'],['archived','مؤرشف','Archived']].map(([key,ar,en])=><div key={key}><dt>{t(ar,en)}</dt><dd>{counts[key as keyof typeof counts]}</dd></div>)}</dl>;}
