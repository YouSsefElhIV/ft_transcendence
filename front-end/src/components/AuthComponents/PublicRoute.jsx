
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../contexts/AuthContext';
import { useContext } from 'react';


export default function PublicRoute(){

    const { authenticated, setup, twoFa } = useContext(AuthContext)
    if (twoFa)
        return <Navigate to="/login/verify" />

    if (authenticated && !setup && !twoFa){
        return <Navigate to="/register/setup" />
    }
    else if (authenticated && setup && !twoFa){
        return <Navigate to="/home" />
    }
    else
        return <Outlet /> 
}

