import Header from "@/components/layout/Header/Header";
import NewFooter from "@/components/layout/Footer/NewFooter";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { StoreSeed } from "@/redux/StoreSeed";
import { getLayoutSeed } from "@/lib/storefrontData";

// Rebuilt in the background at most once a minute, with fresh admin content.
export const revalidate = 60;

export default async function MainLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const seed = await getLayoutSeed();

    return (
        <StoreSeed entries={seed}>
            <Header />
            <main>
                {children}
            </main>
            <NewFooter />
            {/* Keeps the footer's last line clear of the fixed mobile bottom nav. */}
            <div aria-hidden className="h-[calc(58px+env(safe-area-inset-bottom))] sm:hidden" style={{ background: '#0A2148' }} />
            <MobileBottomNav />
        </StoreSeed>
    );
}
