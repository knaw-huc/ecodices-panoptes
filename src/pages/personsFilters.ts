export interface Person {
    id: string
    name: string
    roles: string[]
    uris: string[]
}

export function getPersonRoles(persons: Person[]): string[] {
    return [...new Set(persons.flatMap(person => person.roles))]
        .filter(role => role.trim().length > 0)
        .sort((a, b) => a.localeCompare(b))
}

function normalizeName(value: string): string {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
}

export function filterPersons(persons: Person[], role: string, letter: string, query = ''): Person[] {
    const normalizedQuery = normalizeName(query.trim())
    return persons.filter(person => {
        if (role && !person.roles.includes(role)) return false
        const name = normalizeName(person.name)
        return (!letter || name.trimStart().startsWith(letter)) &&
            (!normalizedQuery || name.includes(normalizedQuery))
    })
}
