import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { createAppTranslator } from '@/hooks/useAppTranslation';
import { getCombatCharacterNameId } from '@/lib/utils';

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale });
  const { translateTerm } = createAppTranslator(t);
  const nameId = getCombatCharacterNameId(id);
  const name = translateTerm(`CombatCharacter.Name.${nameId}`, undefined, 0);

  return { title: name ? `${name} (${id})` : id };
}

export default function DetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
