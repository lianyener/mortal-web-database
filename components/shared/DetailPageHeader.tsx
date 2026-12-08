'use client';

import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { resolveDetailMeta, type DetailCategory } from '@/lib/detail-meta';

interface DetailPageHeaderProps {
  category: DetailCategory;
  id: string;
}

export function DetailPageHeader({ category, id }: DetailPageHeaderProps) {
  const { translateTerm, translateTermWithParam } = useAppTranslation();
  const { categoryName, listPath, headingTitle, showIdSuffix } = resolveDetailMeta(category, id, {
    translateTerm,
    translateTermWithParam
  });

  return (
    <header className='flex flex-col gap-1.5'>
      <nav aria-label='Breadcrumb' className='flex items-center gap-1.5 text-xs text-muted-foreground'>
        <Link href={listPath} className='hover:text-primary transition-colors font-medium'>
          {categoryName}
        </Link>
        <ChevronRight className='size-3.5 opacity-50 shrink-0' aria-hidden='true' />
        <span className='font-mono break-all'>{id}</span>
      </nav>
      <h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-foreground wrap-break-word'>
        {headingTitle}
        {showIdSuffix && (
          <>
            {' '}
            <span className='text-base sm:text-lg font-mono font-normal text-muted-foreground'>({id})</span>
          </>
        )}
      </h1>
    </header>
  );
}
