import type { Metadata } from 'next';
import { buildStaticPageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildStaticPageMetadata({
    locale,
    routePath: '/about',
    titleKey: 'Web.Introduce',
    descriptionKey: 'About.introduction.0'
  });
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
