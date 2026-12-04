import aboutData from '@/public/web/about.json';
import updateLogData from '@/public/web/updatelog.json';
import { HomeContent } from './Content';

export const dynamicParams = false;

export default async function HomePage() {

  return (
    <HomeContent
      siteData={aboutData}
      updateLogData={updateLogData}
    />
  );
}