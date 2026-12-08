import type { Metadata } from 'next';
import { buildCategoryMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildCategoryMetadata({ locale, category: 'achievement' });
}

export default function ListLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
