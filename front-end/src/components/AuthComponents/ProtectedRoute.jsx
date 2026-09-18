
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';
import { Underline } from 'lucide-react';


// OLD SHIT

// function ProtectedRoute(){

//     const { authenticated, setup } = useContext(AuthContext)

//     console.log("I HAVE AUTH IN PROTECTED ROUTE === " + authenticated)
//     console.log("I HAVE SETUP IN PROTECTED ROUTE === " + setup)

//     if (!authenticated)
//         return <Navigate to="/login" />
//     else if (authenticated && !setup)
//         return <Navigate to="/register/setup" />
//     else if (authenticated && setup)
//         return <Outlet /> 
// }

function ProtectedRoute(){

    const { authenticated, setup, reseting, loading, setLoading } = useContext(AuthContext)
  const location = useLocation();



  console.log("*-*--*-*-*-*-*-*-+++++++Current URI:", location.pathname);
    console.log("I HAVE AUTH IN PROTECTED ROUTE === " + authenticated)
    console.log("I HAVE SETUP IN PROTECTED ROUTE === " + setup)
    console.log("I HAVE RESETING IN PROTECTED ROUTE === " + reseting)




        if (reseting === true)
            return <Navigate to="/reset"/>
        else if (!authenticated){
            console.log("MMMMMMMMMMMMMMMMMMMm yes going login, authentiated == " + authenticated)
            return <Navigate to="/login" />
        }
        else if (authenticated && !setup)
            return <Navigate to="/register/setup" />
        else if (authenticated && setup && reseting === false)
            return <Outlet />

}

export default ProtectedRoute;