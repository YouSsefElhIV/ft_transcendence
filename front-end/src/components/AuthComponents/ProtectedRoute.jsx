
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';
import TopBar from '../admin-dashboard/TopBar';
import Footer from '../FooterComponents/Footer';


function ProtectedRoute() {

    const { authenticated, setup, reseting, twoFa, role } = useContext(AuthContext)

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
        console.log("redirecting to setup from protected...")
        return <Navigate to="/register/setup" />
    }
    else if (authenticated && setup && reseting === false)
        return (
            <>

                {/* <div className="h-screen w-full flex items-center flex-col bg-gradient-to-tr from-[#222e4a] to-[#121829]"> */}
                {/* <div className="h-full md:min-h-z w-full flex items-center flex-col bg-gradient-to-tr from-[#222e4a] to-[#121829]">
                    <TopBar />

                    <Outlet />

                    <Footer />
                </div> */}

                <div className="h-screen w-full flex items-center flex-col bg-gradient-to-tr from-[#222e4a] to-[#121829] overflow-hidden">
                    <TopBar />

                    {/* Scrollable Main Wrapper */}
                    <main className="flex-1 w-full min-h-0 overflow-y-auto">
                        <Outlet />
                    </main>

                    <Footer />
                </div>
            </>
        )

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
        console.log("redirecting to setup from protected...")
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