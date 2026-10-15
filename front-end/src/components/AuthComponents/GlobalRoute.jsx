import { useContext, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AuthContext } from "../../App";
import api from './axiosInstance'

function GlobalRoute(){

    const { setAuthenticated, authenticated, setSetup, loading, setLoading, setReseting, reseting, setup, twoFa, setTwoFa} = useContext(AuthContext)

    useEffect ( () => {
        async function verify(){
            try{

                const response = await api.get("/verify")
                setAuthenticated(true)
                setSetup(response?.data?.setup)
                setReseting(response?.data?.reseting)
                setTwoFa(response?.data?.twoFa)

            }catch(e){
                setAuthenticated(false)
                setSetup(false)
                setReseting(false)
                setTwoFa(false)
            }finally{
                setLoading(false)
            }
        }
        verify()
    }, [])

    if (authenticated === undefined || setup === undefined || reseting === undefined || twoFa === undefined)
        return <div> Waiting... </div>
    else
        return (<Outlet />)
}

export default GlobalRoute;