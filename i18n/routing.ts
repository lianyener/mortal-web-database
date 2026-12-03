import {defineRouting} from 'next-intl/routing';
 
export const routing = defineRouting({
  locales: ['zh-tw', 'zh-cn', 'jp', 'kr'],
  defaultLocale: 'zh-tw',
  localeCookie: false
});