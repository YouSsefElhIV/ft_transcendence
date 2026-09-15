
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';


function SetupRoute(){

    const { authenticated, setup } = useContext(AuthContext)

    console.log("I HAVE AUTH IN SetupRoute ROUTE === " + authenticated)
    console.log("I HAVE SETUP IN SetupRoute ROUTE === " + setup)

    if (!authenticated)
        return <Navigate to="/login" />
    if (authenticated && setup){
        console.log("########going home")

        return <Navigate to="/home" />
    }
    else if (authenticated && !setup)
        return <Outlet /> 
}

export default SetupRoute;