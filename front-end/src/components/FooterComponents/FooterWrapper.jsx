import { Outlet, useNavigate } from "react-router-dom";
import { useContext } from "react";
import logo from "../../assets/images/logo.png";
import { AuthContext } from '../../contexts/AuthContext'
import TopBar from "../admin-dashboard/TopBar";
import Footer from "./Footer";
import Logo from "../ui-components/Logo";

export default function FooterWrapper() {
    const { authenticated } = useContext(AuthContext);
    const nav = useNavigate();

    return (
        <div className="min-h-screen w-full overflow-auto flex flex-col items-center bg-gradient-to-tr from-[#222e4a] to-[#121829]">

            {authenticated ? (
                <TopBar />
            ) : (
                <div className="w-full flex justify-between items-center border-b border-border_color bg-secondary sm:p-3 p-2">

                    <Logo />

                    <div className="flex items-center gap-2 sm:gap-4 mr-2 sm:mr-5">
                        <button onClick={() => nav("/login")} className="text-text_primary text-sm sm:text-base
                        font-semibold px-3 sm:px-5 py-2 rounded-md hover:bg-primary/50 transition-colors">
                            Login
                        </button>

                        <button onClick={() => nav("/register")} className="bg-golden
                         text-text_primary text-sm sm:text-base font-semibold px-3 sm:px-5 py-2 rounded-md hover:brightness-110 transition-all">
                            Register
                        </button>
                    </div>
                </div>
            )}

            <div className="w-full flex-1 flex justify-center">
                <Outlet />
            </div>

            <Footer />
        </div>
    );
}