import { useContext, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import api from './axiosInstance'
import { setUserName } from "../../store/playerStore";
import { setImage } from "../../store/userStore";
import logo from '../../assets/images/logo.png';
import { toast } from 'sonner'

function GlobalRoute() {

    const { setAuthenticated, authenticated, setSetup, loading, setLoading, setReseting, reseting, setup, twoFa, setTwoFa, role, setRole, username, setUsername, provider, setProvider} = useContext(AuthContext)
    const location = useLocation();

    useEffect(() => {
        async function verify() {
            try {

                const response = await api.get("/verify")

                setAuthenticated(true)
                setSetup(response?.data?.setup)
                setReseting(response?.data?.reseting)
                setTwoFa(response?.data?.twoFa)
                setRole(response?.data?.role)
                setUsername(response?.data?.username)
                setProvider(response?.data?.provider)

            }catch(e){

                if (e.response?.data === "Unauthorized login attempt")
                    toast.error("you are banned/suspended, for more information contact our support");
                setAuthenticated(false)
                setSetup(false)
                setReseting(false)
                setTwoFa(false)
                setRole("NONE")
                setUsername("NONE")
                setProvider("NONE")
            } finally {
                setLoading(false)
            }
        }
        verify()
    }, [location.pathname])

    if (authenticated === undefined || setup === undefined || reseting === undefined || twoFa === undefined || role === undefined || username === undefined || provider === undefined)
        return (
            <>
                <div className="h-screen w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col lg:flex-row">
                    <div className="min-h-full w-full bg-gray-950/85 backdrop-blur-[10px] flex justify-center items-center">
                        <img className="w-36 h-36 animate-bounce"
                            src={ logo } />
                    </div>
                </div>
            </>
        )
    else
        return (<Outlet />)
}

export default GlobalRoute;