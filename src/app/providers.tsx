import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toast';
const client = new QueryClient();
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={client}>
      <div dir="rtl">
        <Toaster aria-label="پیام‌ها">{children}</Toaster>
      </div>
    </QueryClientProvider>
  );
}
