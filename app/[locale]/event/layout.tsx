import type { Metadata } from 'next';
import { buildStaticPageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildStaticPageMetadata({
    locale,
    routePath: '/event',
    titleKey: 'Web.Label.EventTable'
  });
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
