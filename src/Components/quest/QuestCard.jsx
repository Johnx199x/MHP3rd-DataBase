import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import "./QuestCard.css";
import useFilteredQuests from "../../hooks/useFilteredQuests";
import { QuestInfo } from "./QuestInfo";
import { useSearchContext } from "../../context/SearchContext";
import { QuestStarSelection } from "./QuestStarSelection";
import CustomLoader from "../ui/CustomLoader";
import { formatMapName } from "../../utils/quests";
import { useQuestTracker } from "../../context/QuestTrackerContext";

const SORT_OPTIONS = [
  { value: "default", label: "Default order" },
  { value: "reward", label: "Reward (high–low)" },
  { value: "name", label: "Name (A–Z)" }
];

export const QuestCard = ({ questTypeB }) => {
  const { searchValue, setSearchValue } = useSearchContext();
  const { completedCount, isCompleted, clearCompleted } = useQuestTracker();
  const [searchParams, setSearchParams] = useSearchParams();
  const mapFilter = searchParams.get("map") || "all";
  const [misionLevel, setMisionLevel] = useState("1★");
  const [targetFilter, setTargetFilter] = useState("all");
  const [keyOnly, setKeyOnly] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [sort, setSort] = useState("default");

  const updateMapFilter = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete("map");
    else next.set("map", value);
    setSearchParams(next, { replace: true });
  };

  const { filteredQuests, maps, targets, levelsByType, totalQuests, loading } =
    useFilteredQuests(searchValue, {
      map: mapFilter,
      target: targetFilter,
      keyOnly,
      sort
    });
  const trimmedSearch = searchValue.trim();
  const isSearching = trimmedSearch !== "";
  const hasActiveFilters =
    isSearching ||
    mapFilter !== "all" ||
    targetFilter !== "all" ||
    keyOnly ||
    hideCompleted ||
    sort !== "default";

  if (loading) return <CustomLoader />;

  const starLevels = levelsByType[questTypeB] || [];
  const activeLevel = starLevels.includes(misionLevel)
    ? misionLevel
    : starLevels[0] || misionLevel;

  // Sin búsqueda: solo las misiones de la pestaña y estrella seleccionadas.
  const matchingQuests = isSearching
    ? filteredQuests
    : filteredQuests.filter(
        (ele) =>
          ele.difficulty + "★" === activeLevel &&
          ele.questType === questTypeB
      );
  const visibleQuests = hideCompleted
    ? matchingQuests.filter((ele) => !isCompleted(ele.id))
    : matchingQuests;

  const clearFilters = () => {
    setSearchValue("");
    updateMapFilter("all");
    setTargetFilter("all");
    setKeyOnly(false);
    setHideCompleted(false);
    setSort("default");
  };

  return (
    <div>
      <nav>
        <QuestStarSelection
          starLevels={starLevels}
          questLevel={activeLevel}
          searchValue={searchValue}
          setQuestLevel={setMisionLevel}
        />
      </nav>

      <div className="quest-tracker-summary">
        <div className="quest-tracker-info">
          <span className="quest-tracker-label">Quest log</span>
          <span className="quest-tracker-count">
            {completedCount} / {totalQuests} completed
          </span>
        </div>
        <div
          className="quest-tracker-bar"
          role="progressbar"
          aria-label="Quest completion progress"
          aria-valuemin={0}
          aria-valuemax={totalQuests}
          aria-valuenow={Math.min(completedCount, totalQuests)}
        >
          <span
            className="quest-tracker-fill"
            style={{
              width: `${
                totalQuests
                  ? Math.min(100, Math.round((completedCount / totalQuests) * 100))
                  : 0
              }%`
            }}
          />
        </div>
        {completedCount > 0 && (
          <button
            type="button"
            className="filter-clear quest-tracker-reset"
            onClick={() => {
              if (
                window.confirm(
                  "Clear all completed quests from your quest log?"
                )
              ) {
                clearCompleted();
              }
            }}
          >
            Reset
          </button>
        )}
      </div>

      <div className="quest-filter-bar">
        <div className="filter-bar" role="group" aria-label="Quest filters">
          <label className="filter-field">
            <span>Location</span>
            <select
              value={mapFilter}
              onChange={(event) => updateMapFilter(event.target.value)}
            >
              <option value="all">All locations</option>
              {maps.map((mapValue) => (
                <option key={mapValue} value={mapValue}>
                  {formatMapName(mapValue)}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Target</span>
            <select
              value={targetFilter}
              onChange={(event) => setTargetFilter(event.target.value)}
            >
              <option value="all">Any monster</option>
              {targets.map((targetValue) => (
                <option key={targetValue} value={targetValue}>
                  {targetValue}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className={`item-type filter-toggle${keyOnly ? " item-type-selected" : ""}`}
            aria-pressed={keyOnly}
            onClick={() => setKeyOnly(!keyOnly)}
          >
            Key quests only
          </button>

          <button
            type="button"
            className={`item-type filter-toggle${hideCompleted ? " item-type-selected" : ""}`}
            aria-pressed={hideCompleted}
            onClick={() => setHideCompleted(!hideCompleted)}
          >
            Hide completed
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="filter-clear"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <p className="quest-results-indicator" role="status">
          <span className="results-count">
            {visibleQuests.length}{" "}
            {isSearching
              ? `result${visibleQuests.length === 1 ? "" : "s"} found for "${trimmedSearch}"`
              : `quest${visibleQuests.length === 1 ? "" : "s"} shown`}
          </span>
          {visibleQuests.length === 0 && (
            <span className="no-results">
              Try adjusting your search or filters
            </span>
          )}
        </p>
      )}

      <div className="quest-container">
        {visibleQuests.length === 0 && !hasActiveFilters ? (
          <p className="quests-empty">No quests at this difficulty.</p>
        ) : (
          <ul className="quests-list">
            {visibleQuests.map((ele) => (
              <QuestInfo
                key={ele.id}
                id={ele.id}
                slug={ele.slug}
                name={ele.name}
                client={ele.client}
                description={ele.description}
                reward={ele.reward}
                map={ele.map}
                isKey={ele.isKey}
                questType={ele.questType}
                difficulty={ele.difficulty}
                objective={ele.objective}
                targets={ele.targets}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
