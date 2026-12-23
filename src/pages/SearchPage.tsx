import {Search} from '@knaw-huc/panoptes-react';
import usePageTitle from '../hooks/usePageTitle';

export function SearchPage() {
    usePageTitle('title.search');

    return <Search/>;
}
