import { useContext, useEffect } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { AuthContext } from "../../App";
import api from './axiosInstance'

// OLD SHIT

// function GlobalRoute(){

//     const { setAuthenticated, setSetup, loading, setLoading } = useContext(AuthContext)

//     useEffect ( () => {
//         async function verify(){
//             console.log("RUNNING THE GLOBAL ROUTE...")
//             try{
//                 const response = await api.get("/verify")
//                 setAuthenticated(true)
//                 setSetup(response?.data)

//                 console.log("SEEEEEEEEETUP IN THE GLOBAL == " + response?.data)


//             }catch(e){
//                 console.log("ERROR IN THE GLOBAL FUNC")
//                 console.log("error == " + e)
//                 console.log("status == " + e.response?.status)
//                 console.log("data == " + e?.response?.data)
//                 setAuthenticated(false)
//                 setSetup(false)
//             }finally{
//                 setLoading(false)
//             }
//         }
//         verify()
//     }, [])

//     if (loading === true)
//         return ( <div> Shit is loading... </div>)
//     return (<Outlet />)
// }

function GlobalRoute(){

    const { setAuthenticated, authenticated, setSetup, loading, setLoading, setReseting, reseting, setup} = useContext(AuthContext)

    useEffect ( () => {
        async function verify(){
            console.log("RUNNING THE GLOBAL ROUTE=========================================================================")
            setLoading(true)
            try{
                const response = await api.get("/verify")
                setAuthenticated(true)
                setSetup(response?.data?.setup)
                setReseting(response?.data?.reseting)

                console.log("SEEEEEEEEETUP IN THE GLOBAL == " + response?.data)


            }catch(e){
                console.log("ERROR IN THE GLOBAL FUNC")
                console.log("error == " + e)
                console.log("status == " + e.response?.status)
                console.log("data == " + e?.response?.data)
                setAuthenticated(false)
                setSetup(false)
                setReseting(false)
            }finally{
                setLoading(false)
            }
        }
        verify()
    }, [])

    // if (loading === true)
    //     return ( <div> Shit is loading... </div>)
    console.log("I have auth in GLOBAL ROUTE ==================== " + authenticated)
    console.log("I have setup in GLOBAL ROUTE ==================== " + setup)
    console.log("I have reseting in GLOBAL ROUTE ==================== " + reseting)
   if ((authenticated === undefined || setup === undefined || reseting === undefined))
        return <div> sber t7awa </div>
    else
        return (<Outlet />)
}

export default GlobalRoute;