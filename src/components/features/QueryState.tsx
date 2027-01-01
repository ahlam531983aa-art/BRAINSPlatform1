import { useApp } from '@/contexts/AppContext';
interface Props { loading?: boolean; error?: Error | null; empty?: boolean; emptyText?: string; children?: React.ReactNode }
export default function QueryState({ loading, error, empty, emptyText, children }: Props) {
  const { t } = useApp();
  if (error) return <p className="site-error" role="alert">{t('تعذر تحميل البيانات: ','Unable to load data: ')}{error.message}</p>;
  if (loading) return <p className="site-empty" role="status">{t('جاري تحميل البيانات من الخادم…','Loading data from the server…')}</p>;
  if (empty) return <p className="site-empty">{emptyText || t('سيُضاف المحتوى بعد اعتماده من الجمعية.','Content will appear after approval by the society.')}</p>;
  return <>{children}</>;
}
