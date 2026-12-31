import "./Styles/App.css"
import { lazy, Suspense, useEffect } from "react"
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import { HeaderApp } from "./Components/layout/HeaderApp"
import { FooterApp } from "./Components/layout/FooterApp"
import { SideBar } from "./Components/layout/SideBar"
import { SearchProvider } from "./context/SearchContext"
import { QuestTrackerProvider } from "./context/QuestTrackerContext"
import { FavoritesProvider } from "./context/FavoritesContext"
import CustomLoader from "./Components/ui/CustomLoader"
import { SpeedInsights } from "@vercel/speed-insights/react"
import { Analytics } from "@vercel/analytics/react"
import { PAGE_META, applyPageMeta } from "./utils/seo"

const HomePage = lazy(() => import("./pages/HomePage"))
const MonstersPage = lazy(() => import("./pages/MonstersPage"))
const MonsterDetailPage = lazy(() => import("./pages/MonsterDetailPage"))
const QuestPage = lazy(() => import("./pages/QuestPage"))
const QuestDetailPage = lazy(() => import("./pages/QuestDetailPage"))
const ItemsPage = lazy(() => import("./pages/ItemsPage"))
const LocationsPage = lazy(() => import("./pages/LocationsPage"))
const AboutPage = lazy(() => import("./pages/AboutPage"))
const SearchPage = lazy(() => import("./pages/SearchPage"))
const ComparePage = lazy(() => import("./pages/ComparePage"))
const FavoritesPage = lazy(() => import("./pages/FavoritesPage"))

/**
 * Mantiene <title>, la meta description y el canonical sincronizados con la
 * ruta activa. Sin esto, las 6 páginas compartirían los mismos metadatos.
 */
function DocumentMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    // Normaliza barra final: "/monsters/" y "/monsters" deben dar los mismos
    // metadatos, o la ruta con barra caería al fallback de home.
    const key = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    // Las rutas dinámicas (/monsters/:slug, /quests/:slug) las resuelve la
    // propia página, porque dependen de los datos de la entidad. /search
    // también (su título incluye la consulta).
    if (/^\/(monsters|quests)\/.+/.test(key) || key === '/search') return
    applyPageMeta(PAGE_META[key] || PAGE_META["*"])
  }, [pathname])

  return null
}

function App() {

  return (
   <BrowserRouter>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="app-container">
        <SearchProvider>
          <QuestTrackerProvider>
            <FavoritesProvider>
            <HeaderApp />
            <SideBar />
             <main id='main-content' className='main-container' tabIndex={-1}>
              <Suspense fallback={<CustomLoader />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/monsters" element={<MonstersPage />} />
                  <Route path="/monsters/:slug" element={<MonsterDetailPage />} />
                  <Route path="/quests" element={<QuestPage />} />
                  <Route path="/quests/:slug" element={<QuestDetailPage />} />
                  <Route path="/items" element={<ItemsPage />} />
                  <Route path="/locations" element={<LocationsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/compare" element={<ComparePage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Suspense>
            </main>
            
            <FooterApp />
            </FavoritesProvider>
          </QuestTrackerProvider>
        </SearchProvider>

        <Analytics />
        <SpeedInsights />
        <DocumentMeta />
      </div>
    </BrowserRouter>
  );
} 

export default App;
