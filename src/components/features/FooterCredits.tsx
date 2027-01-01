import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
export default function FooterCredits(){const {t}=useApp();return <section className="brains-site compact-credits site-container" aria-label={t('إعداد وبرمجة','Development credits')}><p><Link to="/society/credits">{t('إعداد وبرمجة: شعاع نور','Development: Shuaa Noor')}</Link></p></section>;}
