import { useContext } from "react"
import { AuthContext } from "../../contexts/AuthContext"
import { Navigate, Outlet } from "react-router-dom"


export default function LoginRoute(){

    const { authenticated, setup, reseting, loading, setLoading, twoFa } = useContext(AuthContext)


        if (reseting === true)
            return <Navigate to="/reset"/>
        else if (!authenticated && !twoFa)
            return <Navigate to="/login" />
        else if (authenticated && !setup && !twoFa){
            return <Navigate to="/register/setup" />
        }
        else if (authenticated && setup && !twoFa){
            return <Navigate to="/home" />
        }
        else if (twoFa)
            return <Outlet />

}
