import { useContext, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AuthContext } from "../../App";
import api from './axiosInstance'

function GlobalRoute(){

    const { setAuthenticated, authenticated, setSetup, loading, setLoading, setReseting, reseting, setup, twoFa, setTwoFa, role, setRole, username, setUsername} = useContext(AuthContext)

    useEffect ( () => {
        console.log("i am at GLOBAL ROUTE............................")
        async function verify(){
            try{

                const response = await api.get("/verify")
                console.log(response)
                setAuthenticated(true)
                setSetup(response?.data?.setup)
                setReseting(response?.data?.reseting)
                setTwoFa(response?.data?.twoFa)
                setRole(response?.data?.role)
                // setRole(undefined)
                console.log("i have goooot n the global username ====== " + response?.data?.username)
                setUsername(response?.data?.username)

            }catch(e){
                console.log("erroooooooor: ")
                setAuthenticated(false)
                setSetup(false)
                setReseting(false)
                setTwoFa(false)
                setRole("NONE")
            }finally{
                setLoading(false)
            }
        }
        verify()
    }, [])

    if (authenticated === undefined || setup === undefined || reseting === undefined || twoFa === undefined || role === undefined || username === undefined)
        return <div> Waiting... </div>
    else
        return (<Outlet />)
}

export default GlobalRoute;