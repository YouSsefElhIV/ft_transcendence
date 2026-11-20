
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../../contexts/AuthContext';
import { useContext } from 'react';
import TopBar from '../admin-dashboard/TopBar';
import Footer from '../FooterComponents/Footer';
import { Notification } from '../../WebSocket/notification';
import MatchmakingListener from '../../WebSocket/matchMaking';


function ProtectedRoute() {
    const { authenticated, setup, reseting, twoFa, role } = useContext(AuthContext)
    const { pathname } = useLocation();
    const isGamePage = pathname.startsWith("/game/");

    if (twoFa)
        return <Navigate to="/login/verify" />
    if (twoFa)
        return <Navigate to="/login/verify" />
    if (twoFa)
        return <Navigate to="/login/verify" />

    if (reseting === true)
        return <Navigate to="/reset" />
    else if (!authenticated)
        return <Navigate to="/login" />
    else if (authenticated && !setup) {
        return <Navigate to="/register/setup" />
    }
    else if (authenticated && setup && reseting === false)
        return (
            <>

                <div className={`w-full flex flex-col items-center bg-gradient-to-tr from-[#222e4a] to-[#121829]
                            ${isGamePage ? "h-dvh overflow-hidden" : "min-h-screen"}`}
                >
                    <TopBar />

                    <div className={`flex-1 w-full min-h-0 flex justify-center
                        ${isGamePage ? "overflow-hidden" : "overflow-y-auto"}`}
                    >
                        <Outlet />
                    </div>

                    <Footer />
                </div>
            </>
        );

}


export function ProtectedRouteWithoutBar() {
    const { authenticated, setup, reseting, twoFa, role } = useContext(AuthContext)

    if (twoFa)
        return <Navigate to="/login/verify" />

    if (reseting === true)
        return <Navigate to="/reset" />
    else if (!authenticated)
        return <Navigate to="/login" />
    else if (authenticated && !setup) {
        return <Navigate to="/register/setup" />
    }
    else if (authenticated && setup && reseting === false)
        return (
            <>

                <div className="min-h-screen w-full overflow-auto flex items-center flex-col bg-gradient-to-tr from-[#222e4a] to-[#121829]">
                    <TopBar />

                    <Outlet />

                    <Footer />
                </div>
            </>
        )

}



export default ProtectedRoute;
