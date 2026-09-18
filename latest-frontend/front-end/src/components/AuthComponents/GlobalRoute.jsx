import { useContext, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AuthContext } from "../../App";
import api from './axiosInstance'

function GlobalRoute(){

    const { setAuthenticated, authenticated, setSetup, setReseting, reseting, setup} = useContext(AuthContext)

    useEffect ( () => {
        async function verify(){
            try{

                const response = await api.get("/verify")
                setAuthenticated(true)
                setSetup(response?.data?.setup)
                setReseting(response?.data?.reseting)

            }catch(e){
                setAuthenticated(false)
                setSetup(false)
                setReseting(false)
            }
        }
        verify()
    }, [])

    if (authenticated === undefined || setup === undefined || reseting === undefined)
        return <div> Waiting... </div>
    else
        return (<Outlet />)
}

export default GlobalRoute;