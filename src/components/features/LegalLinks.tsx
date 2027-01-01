import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
export default function LegalLinks(){const {t}=useApp();return <p className="legal-links"><Link to="/privacy">{t('سياسة الخصوصية','Privacy policy')}</Link><span aria-hidden="true"> · </span><Link to="/terms">{t('شروط الاستخدام','Terms of use')}</Link></p>;}
