import { useContext } from "react"
import { AuthContext } from "../../App"
import { Navigate, Outlet } from "react-router-dom"


export default function LoginRoute(){

    const { authenticated, setup, reseting, loading, setLoading, twoFa } = useContext(AuthContext)



    console.log("I HAVE AUTH IN LoginRoute ROUTE === " + authenticated)
    console.log("I HAVE SETUP IN LoginRoute ROUTE === " + setup)
    console.log("I HAVE RESETING IN LoginRoute ROUTE === " + reseting)
    console.log("I HAVE 2FA IN LoginRoute ROUTE === " + twoFa)


        if (reseting === true)
            return <Navigate to="/reset"/>
        else if (!authenticated && !twoFa){
            console.log("MMMMMMMMMMMMMMMMMMMm yes going login, authentiated == " + authenticated)
            return <Navigate to="/login" />
        }
        else if (authenticated && !setup && !twoFa){
            console.log("redirecting to setup from protected...")
            return <Navigate to="/register/setup" />
        }
        else if (twoFa)
            return <Outlet />

}
