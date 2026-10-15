
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';


function ProtectedRoute(){

    const { authenticated, setup, reseting, loading, setLoading, twoFa } = useContext(AuthContext)
    // const location = useLocation();



//   console.log("*-*--*-*-*-*-*-*-+++++++Current URI:", location.pathname);
//     console.log("I HAVE AUTH IN PROTECTED ROUTE === " + authenticated)
//     console.log("I HAVE SETUP IN PROTECTED ROUTE === " + setup)
//     console.log("I HAVE RESETING IN PROTECTED ROUTE === " + reseting)
//     console.log("I HAVE 2FA IN PROTECTED ROUTE === " + twoFa)



        if (twoFa)
            return <Navigate to="/login/verify" />

        if (reseting === true)
            return <Navigate to="/reset"/>
        else if (!authenticated)
            return <Navigate to="/login" />
        else if (authenticated && !setup){
            console.log("redirecting to setup from protected...")
            return <Navigate to="/register/setup" />
        }
        else if (authenticated && setup && reseting === false)
            return <Outlet />

}

export default ProtectedRoute;