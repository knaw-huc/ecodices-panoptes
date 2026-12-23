import {createContext, useContext, useMemo, useState} from 'react'
import {getRouteApi, Link} from '@tanstack/react-router'
import usePageTitle from '../hooks/usePageTitle'
import {usePanoptes} from '@knaw-huc/panoptes-react'
import {
    Facet,
    FacetedSearch,
    FacetsSection,
    HookedFilterFacet,
    HookedSearchFacet,
    HookedSelectedFacets,
    useSearchState,
    type Facets,
    type FilterFacetItem,
    type FilterFacetState,
    type TranslateFn,
} from '@knaw-huc/faceted-search-react'
import {countPersonsPerRole, filterPersons, type Person} from './personsFilters'

const ROLE_FACET = 'role'
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const routeApi = getRouteApi('/persons')

// Translation keys of faceted-search-react that get a persons-specific text on this page only
const translationOverrides: Record<string, string> = {
    'search.label': 'persons.searchLabel',
}

interface PersonsContextValue {
    persons: Person[]
    letter: string
}

const PersonsContext = createContext<PersonsContextValue>({persons: [], letter: ''})

function useTranslation() {
    const {translateFn} = usePanoptes()
    return (key: string, options?: Record<string, unknown>) => translateFn ? translateFn(key, options) : key
}

export function PersonsPage() {
    usePageTitle('title.persons')

    const routeApi = getRouteApi("/persons")
    const {persons}: { persons: Person[] } = routeApi.useLoaderData()
    const {translateFn, locale} = usePanoptes()
    const translate = useTranslation()
    const facets = useMemo<Facets>(() => ({
        [ROLE_FACET]: {label: translate('persons.role')},
    }), [translate])
    const facetsTranslate = useMemo<TranslateFn | undefined>(() => translateFn &&
        ((key, options) => translateFn(translationOverrides[key] ?? key, options)), [translateFn])

    return <div className="persons-page">
        <h1>{translate('persons.title')}</h1>
        <FacetedSearch facets={facets} translate={facetsTranslate} locale={locale}>
            <PersonsSearch persons={persons}/>
        </FacetedSearch>
    </div>
}

function PersonsSearch({persons}: { persons: Person[] }) {
    const translate = useTranslation()
    const {query = '', facetValues} = useSearchState()
    const roles = useMemo(() => facetValues[ROLE_FACET] ?? [], [facetValues])
    const [letter, setLetter] = useState('')

    const filteredPersons = useMemo(
        () => filterPersons(persons, {roles, letter, query}),
        [persons, roles, letter, query])
    const availableLetters = useMemo(() => new Set(alphabet.filter(option =>
        filterPersons(persons, {roles, letter: option, query}).length > 0
    )), [persons, roles, query])

    return <PersonsContext.Provider value={{persons, letter}}>
        <div className="persons-search-layout">
            <div className="persons-facets">
                <FacetsSection>
                    <HookedSearchFacet/>
                    <div className="persons-role-facet">
                        <HookedFilterFacet facetKey={ROLE_FACET} useItems={useRoleItems}/>
                    </div>
                    <Facet label={translate('persons.initial')}>
                        <div className="persons-letter-filter" role="group"
                             aria-label={translate('persons.filterByLetter')}>
                            <button type="button" aria-pressed={letter === ''} onClick={() => setLetter('')}>A–Z</button>
                            {alphabet.map(option => <button
                                type="button"
                                key={option}
                                aria-pressed={letter === option}
                                disabled={!availableLetters.has(option) && letter !== option}
                                onClick={() => setLetter(option)}
                            >{option}</button>)}
                        </div>
                    </Facet>
                </FacetsSection>
            </div>

            <div className="persons-results">
                <HookedSelectedFacets/>

                {filteredPersons.length === 0
                    ? <p role="status">{translate('persons.noResults')}</p>
                    : <ul className="persons-list">
                        {filteredPersons.map(item => <PersonItem key={item.id} person={item}/>)}
                    </ul>}
            </div>
        </div>
    </PersonsContext.Provider>
}

function PersonItem({person}: { person: Person }) {
    const translate = useTranslation()

    return <li className={'persons-list-item'}>
        <div className={'persons-list-item-content'}>
            <h3>{person.name}</h3>
            {person.roles.length > 0 && <div className={'role-labels'}>
                {person.roles.map(role => <span className={'role-label'} key={role}>{role}</span>)}
            </div>}
        </div>
        {person.uris.length > 0 && <div className={'persons-list-item-actions'}>
            <Link className={'persons-view-codices'} search={{person: person.name}} to={'/search'}>
                {translate('persons.viewCodices')}
            </Link>
            <ul className={'persons-uris'}>
                {person.uris.map(uri => <li key={uri}>{uri}</li>)}
            </ul>
        </div>}
    </li>
}

/**
 * Supplies the items of the role facet from the locally loaded persons,
 * taking the current name query and initial letter into account.
 */
function useRoleItems({sort, textFilter, selected}: FilterFacetState): FilterFacetItem[] {
    const {persons, letter} = useContext(PersonsContext)
    const {query = ''} = useSearchState()

    return useMemo(() => {
        const counts = countPersonsPerRole(persons, {letter, query})
        // Keep selected roles visible, even without matches, so they can be deselected
        selected.forEach(role => counts.set(role, counts.get(role) ?? 0))

        const filter = textFilter.trim().toLocaleLowerCase()
        const items = [...counts]
            .filter(([role]) => !filter || role.toLocaleLowerCase().includes(filter))
            .map(([role, amount]) => ({itemKey: role, label: role, amount}))

        return items.sort((a, b) => {
            switch (sort) {
                case 'asc':
                    return a.label.localeCompare(b.label)
                case 'desc':
                    return b.label.localeCompare(a.label)
                default:
                    return b.amount - a.amount || a.label.localeCompare(b.label)
            }
        })
    }, [persons, letter, query, sort, textFilter, selected])
}
