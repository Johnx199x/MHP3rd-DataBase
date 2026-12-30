import { useMemo } from 'react';
import { useMonsterData } from "./useMonsterData";

/**
 * Filtra y ordena los monstruos.
 *
 * - Con texto en el buscador busca en todos (Small y Large) por nombre, tipo,
 *   peligro, elementos, debilidades y dolencias (la cabecera muestra
 *   "Search Result:" en ese estado).
 * - Sin texto, filtra por la pestaña Small/Large.
 * - Ordena por nombre (antes `a.idEl - b.idEl` comparaba una propiedad
 *   inexistente y el orden quedaba como estaba).
 */
export default function useFilteredMonsters(searchValue, monsterSize) {
    const { allMonsters, loading, error } = useMonsterData();

    const filteredMonsters = useMemo(() => {
        if (loading || error || !allMonsters.length) {
            return [];
        }

        const term = (searchValue || '').trim().toLowerCase();
        const isLargeSelected = monsterSize !== 'small';

        const matches = term
            ? allMonsters.filter(monster => {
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

                return term.split(/\s+/).every(token => searchableText.includes(token));
            })
            : allMonsters.filter(monster => monster.isLarge === isLargeSelected);

        return [...matches].sort((a, b) => a.name.localeCompare(b.name));
    }, [allMonsters, searchValue, monsterSize, loading, error]);

    return {
        filteredMonsters,
        loading,
        error
    };
}
