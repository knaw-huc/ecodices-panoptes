export interface Person {
    id: string
    name: string
    roles: string[]
    uris: string[]
}

export interface PersonsFilter {
    roles?: string[]
    letter?: string
    query?: string
}

function normalizeName(value: string): string {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
}

/**
 * Filters persons on name query, initial letter and roles.
 * Multiple roles are combined with OR: a person matches if it has any of the selected roles.
 */
export function filterPersons(persons: Person[], {roles = [], letter = '', query = ''}: PersonsFilter): Person[] {
    const normalizedQuery = normalizeName(query.trim())
    return persons.filter(person => {
        if (roles.length > 0 && !roles.some(role => person.roles.includes(role))) return false
        const name = normalizeName(person.name)
        return (!letter || name.trimStart().startsWith(letter)) &&
            (!normalizedQuery || name.includes(normalizedQuery))
    })
}

/**
 * Counts persons per role, ignoring the role selection itself so other roles stay selectable.
 */
export function countPersonsPerRole(persons: Person[], filter: Omit<PersonsFilter, 'roles'>): Map<string, number> {
    const counts = new Map<string, number>()
    for (const person of filterPersons(persons, filter)) {
        for (const role of new Set(person.roles)) {
            if (role.trim().length > 0) counts.set(role, (counts.get(role) ?? 0) + 1)
        }
    }
    return counts
}
