
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';


function SetupRoute(){

    const { authenticated, setup, twoFa } = useContext(AuthContext)

    console.log(" i have " + twoFa)

    if (twoFa){
        console.log("going to /login/verify from setupRoute-------------------------*-*-*-*-*-*-")
        return <Navigate to="/login/verify" />
    }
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