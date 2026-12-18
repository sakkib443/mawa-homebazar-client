import type { Metadata } from 'next';
import NewHomePage from '@/components/home/NewHomePage';
import { StoreSeed } from '@/redux/StoreSeed';
import { getHomeSeed } from '@/lib/storefrontData';

export const metadata: Metadata = {
  title: "Your trusted online marketplace",
  description: "Mawa Homebazar BD is your trusted online marketplace in Bangladesh. Browse thousands of quality products at the best prices.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  return (
    <StoreSeed entries={await getHomeSeed()}>
      <NewHomePage />
    </StoreSeed>
  );
}
