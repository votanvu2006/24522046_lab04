import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
} from "react-router";
import SwipeDeckPage from "./SwipeDeckPage";
import {
  DossierPage,
  TribunalPage,
} from "./features/tribunal/TribunalPage";
import { FairPlayAppealPortal } from "./features/tribunal/FairPlayAppealPortal";
import { PhotoGalleryPage } from "./features/gallery/PhotoGalleryPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <nav className="lab-navigation" aria-label="Điều hướng bài tập">
        <NavLink to="/swipe">HW1 · Card Swipe</NavLink>
        <NavLink to="/tribunal">HW2 · Fair-Play Tribunal</NavLink>
        <NavLink to="/gallery">HW3 · Photo Gallery</NavLink>
        <NavLink to="/fair-play">HW4 · Comparison</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/swipe" replace />} />
        <Route path="/swipe" element={<SwipeDeckPage />} />
        <Route path="/tribunal" element={<TribunalPage />} />

        <Route
          path="/dossier/:playerID"
          element={<DossierPage />}
        />

        <Route path="/gallery" element={<PhotoGalleryPage />} />

        <Route
          path="/fair-play"
          element={<FairPlayAppealPortal />}
        />

        <Route
          path="*"
          element={
            <main className="app">
              <h1>Không tìm thấy trang</h1>
              <Link to="/fair-play">Về trang Fair-Play Comparison</Link>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;