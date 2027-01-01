import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import '@/index.css';
import '@/styles/site.css';
import '@/styles/brainsEnhancements.css';
import '@/styles/ownerStudio.css';
import '@/styles/ownerResponsive.css';
import '@/styles/ownerFixes.css';
import '@/styles/publicationUpdates.css';
import '@/styles/community.css';
import App from '@/App';
import UploadFormGuard from '@/components/features/UploadFormGuard';
import { initializeBackend } from '@/lib/api';
const queryClient=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:15000,refetchOnWindowFocus:false}}});
void initializeBackend().then(()=>{
createRoot(document.getElementById('root')!).render(<StrictMode><QueryClientProvider client={queryClient}><UploadFormGuard><App/></UploadFormGuard></QueryClientProvider></StrictMode>);
});
