
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <main className="main-container">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="*" element={<h1>Page Not Found</h1>} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}

export default App;
