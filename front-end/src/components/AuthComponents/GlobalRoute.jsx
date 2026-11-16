import { useContext, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AuthContext } from "../../App";
import api from './axiosInstance'
import { setUserName } from "../../store/playerStore";
import { setImage } from "../../store/userStore";

function GlobalRoute(){

    const { setAuthenticated, authenticated, setSetup, loading, setLoading, setReseting, reseting, setup, twoFa, setTwoFa, role, setRole, username, setUsername} = useContext(AuthContext)

    useEffect ( () => {
        async function verify(){
            try{

                const response = await api.get("/verify")

                setAuthenticated(true)
                setSetup(response?.data?.setup)
                setReseting(response?.data?.reseting)
                setTwoFa(response?.data?.twoFa)
                setRole(response?.data?.role)
                setUsername(response?.data?.username)

                // const imageResponse = await api.get(`/images/${response?.data?.username}`,
                // {
                //     responseType: "blob"
                // })
                
                // setImage(URL.createObjectURL(imageResponse?.data))

            }catch(e){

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