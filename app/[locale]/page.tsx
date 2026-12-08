import type { Metadata } from 'next';
import aboutData from '@/public/web/about.json';
import updateLogData from '@/public/web/updatelog.json';
import { buildHomeMetadata } from '@/lib/seo';
import { HomeContent } from './Content';

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildHomeMetadata(locale);
}

export default async function HomePage() {

  return (
    <HomeContent
      siteData={aboutData}
      updateLogData={updateLogData}
    />
  );
}