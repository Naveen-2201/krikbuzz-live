
import { NavLink, useNavigate } from "react-router-dom";

import {
    Activity,
    Trophy,
    LogIn,
    UserPlus,
    LogOut,
    UserCircle,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {

    const { user, loading, isAdmin, logout } = useAuth();

    const navigate = useNavigate();

    const handleLogout = () => {

        logout();

        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">
            <div className="nav-container">

                <NavLink to="/" className="brand">
                    <Activity size={28} />

                    <span>
                        Krikbuzz
                        <span className="brand-live">Live</span>
                    </span>
                </NavLink>

                <nav className="nav-links">

                    <NavLink to="/" end>
                        <Activity size={18} />
                        Live Match
                    </NavLink>

                    <NavLink to="/leaderboard">
                        <Trophy size={18} />
                        Leaderboard
                    </NavLink>

                    {isAdmin && (
                        <NavLink to="/admin">
                            <ShieldCheck size={18} />
                            Admin
                        </NavLink>
                    )}

                </nav>

                <div className="nav-auth">

                    {loading ? (

                        <span className="nav-loading">
                            Loading...
                        </span>

                    ) : user ? (

                        <>
                            <div className="nav-user">

                                <UserCircle size={22} />

                                <span>{user.name}</span>

                            </div>

                            <button
                                className="logout-btn"
                                onClick={handleLogout}
                            >
                                <LogOut size={18} />
                                Logout
                            </button>
                        </>

                    ) : (

                        <>
                            <NavLink
                                to="/login"
                                className="login-btn"
                            >
                                <LogIn size={18} />
                                Login
                            </NavLink>

                            <NavLink
                                to="/signup"
                                className="signup-btn"
                            >
                                <UserPlus size={18} />
                                Sign Up
                            </NavLink>
                        </>

                    )}

                </div>

            </div>
        </header>
    );
}
