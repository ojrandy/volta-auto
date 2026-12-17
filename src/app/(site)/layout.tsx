import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { AnnouncementBar } from "@/components/site/announcement-bar";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Smartsupp } from "@/components/site/smartsupp";
import { getAnnouncement } from "@/lib/settings";

async function Announcement() {
  const a = await getAnnouncement();
  if (a.enabled === false || !a.title.trim()) return null;
  return <AnnouncementBar {...a} />;
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <Announcement />
      </Suspense>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <Smartsupp />
    </>
  );
}
