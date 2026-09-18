
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';


function SetupRoute(){

    const { authenticated, setup } = useContext(AuthContext)

    if (!authenticated)
        return <Navigate to="/login" />
    if (authenticated && setup)
        return <Navigate to="/home" />
    else if (authenticated && !setup)
        return <Outlet /> 
}

export default SetupRoute;