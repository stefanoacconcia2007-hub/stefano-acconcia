import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import MobileCTA from "./components/MobileCTA";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import ReviewsPage from "./pages/ReviewsPage";
import ContactPage from "./pages/ContactPage";
import ReservationPage from "./pages/ReservationPage";
import AdminReservationsPage from "./pages/AdminReservationsPage";
import "./App.css";

function App() {
  return (
    <div className="App min-h-screen bg-[#FDFBF7]">
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/recensioni" element={<ReviewsPage />} />
          <Route path="/contatti" element={<ContactPage />} />
          <Route path="/prenota" element={<ReservationPage />} />
          <Route path="/admin/prenotazioni" element={<AdminReservationsPage />} />
        </Routes>
        <Footer />
        <MobileCTA />
      </BrowserRouter>
    </div>
  );
}

export default App;
