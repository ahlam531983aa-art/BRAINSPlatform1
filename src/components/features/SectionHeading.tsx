import { useHomeTitle } from '@/contexts/HomeTitleContext';
interface Props { title: string; subtitle?: string }
export default function SectionHeading({ title, subtitle }: Props) { const override=useHomeTitle(); return <div className="site-heading"><span aria-hidden="true" /><h2>{override||title}</h2>{subtitle && <p>{subtitle}</p>}</div>; }
