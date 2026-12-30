import { useState } from "react";
import "./QuestCard.css";
import useFilteredQuests from "../../hooks/useFilteredQuests";
import { QuestInfo } from "./QuestInfo";
import { useSearchContext } from "../../context/SearchContext";
import { QuestStarSelection } from "./QuestStarSelection";
import CustomLoader from "../ui/CustomLoader";

export const QuestCard = ({ questTypeB }) => {
  const { searchValue } = useSearchContext();
  const [misionLevel, setMisionLevel] = useState("1★");
  const { filteredQuests, loading } = useFilteredQuests(searchValue);
  const isSearching = searchValue.trim() !== "";

  if (loading) return <CustomLoader />;

  // Sin búsqueda: solo las misiones de la pestaña y estrella seleccionadas.
  const visibleQuests = isSearching
    ? filteredQuests
    : filteredQuests.filter(
        (ele) =>
          ele.difficulty + "★" === misionLevel &&
          ele.questType === questTypeB
      );

  return (
    <div>
      <nav>
        <QuestStarSelection
          questType={questTypeB}
          searchValue={searchValue}
          setQuestLevel={setMisionLevel}
        />
      </nav>

      {isSearching && (
        <p className="quest-results-indicator">
          <span className="results-count">
            {visibleQuests.length} result
            {visibleQuests.length === 1 ? "" : "s"} found for "{searchValue}"
          </span>
          {visibleQuests.length === 0 && (
            <span className="no-results">
              Try adjusting your search terms
            </span>
          )}
        </p>
      )}

      <div className="quest-container">
        <ul className="quests-list">
          {visibleQuests.map((ele) => (
            <QuestInfo
              key={ele.id}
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
      </div>
    </div>
  );
};
