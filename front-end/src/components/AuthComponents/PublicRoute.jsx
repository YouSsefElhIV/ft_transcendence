
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';


export default function PublicRoute(){

    const { authenticated, setup } = useContext(AuthContext)

    console.log("I HAVE AUTH IN PUBLIC ROUTE === " + authenticated)
    console.log("I HAVE SETUP IN PUBLIC ROUTE === " + setup)

    if (authenticated && !setup)
        return <Navigate to="/register/setup" />
    else if (authenticated && setup){
        console.log("############# going home tooo home")
        return <Navigate to="/home" />
    }
    else
        return <Outlet /> 
}

