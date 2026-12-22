import {useEffect} from 'react';
import i18next from 'i18next';

/*
 * Sets the document title to "<page> – eCodicesNL" while the page is mounted,
 * and restores the site title when it unmounts, so a route without its own
 * title (such as the detail screen) does not keep the previous page's title.
 */
export default function usePageTitle(titleKey: string) {
    useEffect(() => {
        const site = i18next.t('title.site');
        document.title = `${i18next.t(titleKey)} – ${site}`;

        return () => {
            document.title = site;
        };
    }, [titleKey]);
}
