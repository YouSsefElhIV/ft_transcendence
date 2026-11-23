
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../contexts/AuthContext';
import { useContext } from 'react';


function SetupRoute(){

    const { authenticated, setup, twoFa, reseting } = useContext(AuthContext)


    if (twoFa)
        return <Navigate to="/login/verify" />
    if (reseting)
        return <Navigate to="/reset" />
    if (!authenticated)
        return <Navigate to="/login" />
    if (authenticated && setup)
        return <Navigate to="/home" />
    else if (authenticated && !setup)
        return <Outlet /> 
}

export default SetupRoute;
