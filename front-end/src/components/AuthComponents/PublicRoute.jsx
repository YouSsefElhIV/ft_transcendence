
import { Outlet, Navigate } from 'react-router-dom'
import { AuthContext } from '../../App';
import { useContext } from 'react';


export default function PublicRoute(){

    const { authenticated, setup, twoFa } = useContext(AuthContext)

    // console.log("PUBLIC: i have auth == " + authenticated)
    // console.log("PUBLIC: i have setup == " + setup)
    // console.log("PUBLIC: i have twoFa == " + twoFa)

    if (twoFa)
        return <Navigate to="/login/verify" />

    if (authenticated && !setup && !twoFa){
        console.log("redirecting to set up page from public...")
        return <Navigate to="/register/setup" />
    }
    else if (authenticated && setup && !twoFa){
        return <Navigate to="/home" />
    }
    else
        return <Outlet /> 
}

