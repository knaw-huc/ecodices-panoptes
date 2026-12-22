import i18next from 'i18next';

/*
 * Skip link to the main content of every page.
 *
 * The header and the page layouts are rendered by the Panoptes libraries, so no page
 * carries a fixed id to link to. The link therefore resolves its target when used:
 * the page's <main> landmark if it has one (detail screens), otherwise the first
 * element after the site header (search, persons).
 */
function findMainContent(root: HTMLElement): HTMLElement {
    return root.querySelector<HTMLElement>('main')
        ?? root.querySelector<HTMLElement>('header ~ *')
        ?? root;
}

export function initSkipLink(link: HTMLAnchorElement | null, root: HTMLElement) {
    if (!link) {
        return;
    }

    link.textContent = i18next.t('skipLink.label');

    link.addEventListener('click', event => {
        // Keep the router from treating the hash as a navigation
        event.preventDefault();

        const target = findMainContent(root);
        if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
        }
        target.focus();
        target.scrollIntoView({block: 'start'});
    });
}
