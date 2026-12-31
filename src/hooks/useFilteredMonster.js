import { useMemo } from 'react';
import { useMonsterData } from "./useMonsterData";

const DEFAULT_FILTERS = {
    type: 'all',
    weakness: 'all',
    sort: 'name'
};

/**
 * Filtra y ordena los monstruos.
 *
 * - Con texto en el buscador busca en todos (Small y Large) por nombre, tipo,
 *   peligro, elementos, debilidades y dolencias (la cabecera muestra
 *   "Search Result:" en ese estado).
 * - Sin texto, filtra por la pestaña Small/Large.
 * - Los filtros de tipo y debilidad se aplican en ambos modos.
 * - Ordena por nombre, peligro o tipo (antes `a.idEl - b.idEl` comparaba una
 *   propiedad inexistente y el orden quedaba como estaba).
 */
export default function useFilteredMonsters(searchValue, monsterSize, filters = {}) {
    const { allMonsters, loading, error } = useMonsterData();
    const { type = DEFAULT_FILTERS.type, weakness = DEFAULT_FILTERS.weakness, sort = DEFAULT_FILTERS.sort } = filters;

    const filterOptions = useMemo(() => {
        const types = new Set();
        const weaknesses = new Set();
        allMonsters.forEach(monster => {
            if (monster.type) types.add(monster.type);
            (monster.weakness || []).forEach(item => weaknesses.add(item));
        });
        return {
            types: [...types].sort((a, b) => a.localeCompare(b)),
            weaknesses: [...weaknesses].sort((a, b) => a.localeCompare(b))
        };
    }, [allMonsters]);

    const filteredMonsters = useMemo(() => {
        if (loading || error || !allMonsters.length) {
            return [];
        }

        const term = (searchValue || '').trim().toLowerCase();
        const isLargeSelected = monsterSize !== 'small';
        const tokens = term ? term.split(/\s+/) : [];

        const matches = allMonsters.filter(monster => {
            if (type !== 'all' && monster.type !== type) return false;
            if (weakness !== 'all' && !(monster.weakness || []).includes(weakness)) {
                return false;
            }

            if (tokens.length === 0) {
                return monster.isLarge === isLargeSelected;
            }

            const searchableFields = [
                monster.name,
                monster.type,
                monster.danger,
                ...(monster.element || []),
                ...(monster.weakness || []),
                ...(monster.ailments || []),
            ];

            const searchableText = searchableFields
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return tokens.every(token => searchableText.includes(token));
        });

        return [...matches].sort((a, b) => {
            if (sort === 'danger') {
                return (Number(b.danger) || 0) - (Number(a.danger) || 0) || a.name.localeCompare(b.name);
            }
            if (sort === 'type') {
                return (a.type || '').localeCompare(b.type || '') || a.name.localeCompare(b.name);
            }
            return a.name.localeCompare(b.name);
        });
    }, [allMonsters, searchValue, monsterSize, type, weakness, sort, loading, error]);

    return {
        filteredMonsters,
        filterOptions,
        loading,
        error
    };
}
