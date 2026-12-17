import {useMemo, useState} from 'react'
import {getRouteApi, Link} from '@tanstack/react-router'
import {usePanoptes} from '@knaw-huc/panoptes-react'
import {filterPersons, getPersonRoles, type Person} from './personsFilters'

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const routeApi = getRouteApi('/persons')

export function PersonsPage() {
    const {persons}: {persons: Person[]} = routeApi.useLoaderData()
    const {translateFn} = usePanoptes()
    const translate = (key: string) => translateFn ? translateFn(key) : key
    const [role, setRole] = useState('')
    const [letter, setLetter] = useState('')
    const [query, setQuery] = useState('')
    const roles = useMemo(() => getPersonRoles(persons), [persons])
    const filteredPersons = useMemo(() => filterPersons(persons, role, letter, query), [persons, role, letter, query])
    const availableLetters = useMemo(() => new Set(alphabet.filter(option =>
        filterPersons(persons, role, option, query).length > 0
    )), [persons, role, query])
    const availableRoles = useMemo(() => new Set(roles.filter(option =>
        filterPersons(persons, option, letter, query).length > 0
    )), [persons, roles, letter, query])

    return <div className="persons-page">
        <h2>{translate('persons.title')}</h2>
        <div className="persons-filters">
            <div className="persons-search">
                <label htmlFor="persons-search">{translate('persons.search')}</label>
                <input
                    id="persons-search"
                    type="search"
                    placeholder={translate('persons.searchPlaceholder')}
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                />
            </div>
            <div className="persons-filter-group" role="group" aria-label={translate('persons.filterByRole')}>
                <span className="persons-filter-label">{translate('persons.role')}</span>
                <button type="button" aria-pressed={role === ''} onClick={() => setRole('')}>
                    {translate('persons.allRoles')}
                </button>
                {roles.map(option => <button
                    type="button"
                    key={option}
                    aria-pressed={role === option}
                    disabled={!availableRoles.has(option)}
                    onClick={() => setRole(option)}
                >{option}</button>)}
            </div>
            <div className="persons-filter-group" role="group" aria-label={translate('persons.filterByLetter')}>
                <span className="persons-filter-label">{translate('persons.initial')}</span>
                <button type="button" aria-pressed={letter === ''} onClick={() => setLetter('')}>A–Z</button>
                {alphabet.map(option => <button
                    type="button"
                    key={option}
                    aria-pressed={letter === option}
                    disabled={!availableLetters.has(option)}
                    onClick={() => setLetter(option)}
                >{option}</button>)}
            </div>
        </div>
        {filteredPersons.length === 0
            ? <p role="status">{translate('persons.noResults')}</p>
            :
        <ul className="persons-list">
            {filteredPersons.map(item => {
                if (item.uris.length > 0) {
                    return <li className={"persons-list-item"} key={item.id}>
                        <Link search={{person: item.name}} to={"/search"}>
                            <h3>
                                {item.name} {item.roles.map(role => <span className={"role-label"} key={role}>{role}</span>)}
                            </h3>
                            <ul>
                                {item.uris.map(uri => <li key={uri}>{uri}</li>)}
                            </ul>
                        </Link>
                    </li>
                } else {
                    return <li className={"persons-list-item"} key={item.id}>
                        <h3>
                            {item.name} {item.roles.map(role => <span className={"role-label"} key={role}>{role}</span>)}
                        </h3>
                    </li>
                }
            })}
        </ul>}
    </div>
}