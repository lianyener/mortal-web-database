import type { Metadata } from 'next';
import { buildDetailMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  return buildDetailMetadata({ locale, category: 'combatcharacter', id });
}

export default function DetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
