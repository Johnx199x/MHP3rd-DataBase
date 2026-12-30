import { useLocation } from 'react-router-dom';
import { useSearchContext } from '../../context/SearchContext';
import "./SearchInput.css"
import { SearchIcon } from '../../Assets/icons/svgIcons';

/**
 * Buscador del header. Antes el `onChange` pasaba por un `debounce` metido
 * dentro de `useCallback` (recreado en cada render y con dependencias
 * engañosas). Filtrar 60 monstruos o 129 misiones es inmediato, así que el
 * valor va directo al contexto.
 */
export const SearchInput = () => {
    const { searchValue, setSearchValue } = useSearchContext();
    const location = useLocation();

    const handleChange = (e) => {
        setSearchValue(e.target.value);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
    };

    const placeholder = location.pathname.includes("/monsters")
        ? "Arzuros, Tigrex, Zinogre..."
        : "Quest name";

    return (
        <form
            className={`search-container ${searchValue !== "" ? "search-notEmpty" : ""}`}
            onSubmit={handleSubmit}
            role="search"
        >
            <input
                type="search"
                name="search"
                className="search-input"
                placeholder={placeholder}
                aria-label={placeholder}
                value={searchValue}
                onChange={handleChange}
            />
            <span className='search-icon' aria-hidden="true">{SearchIcon}</span>
        </form>
    );
};

export default SearchInput;
