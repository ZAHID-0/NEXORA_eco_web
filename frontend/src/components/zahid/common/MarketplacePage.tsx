import ClientHeader from '../../../layouts/ClientHeader';
import Footer from '../../../layouts/Footer';
import type { MarketplacePageProps } from '../../../types/zahid';

function MarketplacePage({ children }: MarketplacePageProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <ClientHeader />
      <main className="mx-auto mb-18 w-full max-w-[1440px] flex-1 px-5 sm:px-8 lg:px-20">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default MarketplacePage;
