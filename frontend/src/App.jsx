import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import PublicBooking from "./pages/PublicBooking";
import NotaryDirectory from "./pages/NotaryDirectory";
import NotaryProfile from "./pages/NotaryProfile";
import Navbar from "./components/navbar";


function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/notaries" element={<NotaryDirectory />} />
        <Route path="/notary/:username" element={<NotaryProfile />} />
        <Route path="/book/:username" element={<PublicBooking />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}


export default App;
