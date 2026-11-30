import Header from "@/components/layout/Header/Header";
import NewFooter from "@/components/layout/Footer/NewFooter";
import MobileBottomNav from "@/components/layout/MobileBottomNav";

export default function MainLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            <Header />
            <main>
                {children}
            </main>
            <NewFooter />
            {/* Keeps the footer's last line clear of the fixed mobile bottom nav. */}
            <div aria-hidden className="h-[calc(58px+env(safe-area-inset-bottom))] sm:hidden" style={{ background: '#0A2148' }} />
            <MobileBottomNav />
        </>
    );
}
