import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {

    const { logout } = useAuth()
    const { isDark, toggleTheme } = useTheme()

    return (

        <div className="flex justify-between items-center px-6 py-4 border-b bg-(--app-surface) border-(--app-border)">

            <h1 className="text-lg font-semibold">
                Zynthera AI
            </h1>

            <div className="flex items-center gap-3">
                <button
                    onClick={toggleTheme}
                    className="px-3 py-1.5 rounded border border-(--app-border) bg-(--app-surface-soft)"
                >
                    {isDark ? "Light" : "Dark"}
                </button>

                <button
                    onClick={logout}
                    className="bg-red-500 px-4 py-1 rounded text-white"
                >
                    Logout
                </button>
            </div>

        </div>

    )
}