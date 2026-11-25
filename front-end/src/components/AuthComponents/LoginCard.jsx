

import Input from '../ui-components/Input'
import MyLabel from '../ui-components/MyLabel'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import LoginAlternative from '../ui-components/LoginAlternative'
import googleImg from '../../assets/images/google.png'
import intraImg from '../../assets/images/intra.svg'
import { KeySquare, User, Eye, EyeClosed, ArrowRight, LoaderCircle} from "lucide-react"
import { useContext, useEffect, useEffectEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorContext } from '../../contexts/ErrorContext'
import { AuthContext } from '../../contexts/AuthContext'
import ErrorComponent from '../ui-components/ErrorComponent'
import api from './axiosInstance'
import axios from 'axios'
import { errorFunc } from '../functions/errorFunc'
import { toast } from 'sonner'

function LoginCard(){

    const [show, setShow] = useState(false);
    const [emptyUsername, setEmptyUsername] = useState(false);
    const [emptyPassword, setEmptyPassword] = useState(false);
    const [loginUsername, setLoginUsername] = useState("");
    const [password, setPassword] = useState("");
    const [timerId, setTimerId] = useState(null)
    const nav = useNavigate()
    
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { loading, setAuthenticated, setSetup, setLoading, setTwoFa, setRole, setUsername } = useContext(AuthContext)
    const oauthError = new URLSearchParams(window.location.search).get("error");


    const login = async () => {
      try {
        setEmptyUsername(false)
        setEmptyPassword(false)
        if (loginUsername.length == 0)
            setEmptyUsername(true)
        if (password.length == 0)
            setEmptyPassword(true)
        if (loginUsername.length > 0 && password.length > 0){
            setLoading(true)
            await api.post("/login",
                {
                username: loginUsername,
                password: password,
                }
            );

            const response = await api.get("/verify")

            setAuthenticated(true)
            setSetup(response?.data?.setup)
            setTwoFa(response?.data?.twoFa)
            setRole(response?.data?.role)
            setUsername(response?.data?.username)
        }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                if (err.response?.status === 401 && err.response?.data === "Bad credentials"){
                    errorFunc("Invalid credentials", "The Username or Password you  entered is wrong Please try again.", setErrorTitle, setErrorMessage, timerId, setTimerId)
                }
                else if (err.response?.status === 401 && err.response?.data === "You are banned"){
                    errorFunc("cannot login", "You are banned, for more info please contact us", setErrorTitle, setErrorMessage, timerId, setTimerId)
                }
                else if (err.response?.status === 401 && err.response?.data === "You are suspended"){
                    errorFunc("Cannot login for now", "You are suspended, for more info please contact us", setErrorTitle, setErrorMessage, timerId, setTimerId)
                }else if (err.response?.status === 503){
                    errorFunc("Service unavailable", "Unable to send verification email. Please try again.", setErrorTitle, setErrorMessage, timerId, setTimerId)
                }
                else{
                    errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, timerId, setTimerId)
                }
            } else {
                toast.error(e.message);
            }
            }finally{
                setLoading(false)
            }
    }



    useEffect( () => {
        if (oauthError === "email_used"){
            errorFunc("Invalid email", "The email is already used.", setErrorTitle, setErrorMessage, timerId, setTimerId)
            nav("/login")
        }
    }, [oauthError] )


    return( <>
            <TopCard title="Welcome back" subtitle="Sign in to continue"/>

            <div className='w-full'>
                <MyLabel text="Username"/>
                <div className='relative mt-1 w-full'>
                    <Input empty={emptyUsername} placeholder="Username" type="text" onChange={(e) => {setLoginUsername(e.currentTarget.value)}} />
                    <User color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]'/>
                    {emptyUsername && <ErrorComponent text="Filed should not be empty" />}
                </div>
                <MyLabel text="Password"/>
                <div className='relative mt-1 w-full'>
                    <Input empty={emptyPassword} placeholder="Pasword" type={show ? "text" : "password"} onChange={(e) => {setPassword(e.currentTarget.value)}} />
                    <KeySquare color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' />
                    {!show && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShow(!show)}/>}
                    {show && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                    {emptyPassword && <ErrorComponent text="Field should not be empty." />}
                </div>
                <div className='flex justify-between mr-4 mb-5 lg:mb-8'>
                    <div className='flex items-center ml-4 gap-2'>
                        <input type="checkbox" className='size-4 xl:size-6 cursor-pointer appearance-none border-[#A0A0A0] border-2 checked:appearance-auto rounded-sm xl:rounded-md'/>
                        <label className={`text-text_secondary font-medium text-[clamp(12px,1.2vw,16px)]`} > Remember me </label>
                    </div>
                    <Link to='/forgot' className={`text-text_secondary font-medium text-[clamp(12px,1.2vw,16px)]`}>forgot password?</Link>
                </div>
                <div className='flex justify-center mt-3 mb-5 lg:mb-16'>
                    { loading ?
                      <GoldenButton loading="true" image={LoaderCircle} placeholder="Logging in"  ></GoldenButton>
                    : <GoldenButton image={ArrowRight} placeholder="Log in" onClick={()=> login()}></GoldenButton>
                    }
                </div>
            </div>
            <div className='flex flex-col w-full'>
                <div className='flex items-center w-full gap-[15px] mb-5 lg:mb-16'>
                    <hr className="flex-1 border-gray-500" />
                    <span className={`text-black-500 font-medium text-text_secondary text-lg`}>Continue with</span>
                    <hr className="flex-1 border-gray-500" />
                </div>
                <div className='flex justify-around flex-row mb-5 lg:mb-16 gap-6' >
                    <LoginAlternative source={googleImg} placeholder="Google" href="https://localhost:8080/oauth2/authorization/google"></LoginAlternative>
                    <LoginAlternative source={intraImg} placeholder="Intra" href="https://localhost:8080/oauth2/authorization/intra" ></LoginAlternative>
                </div>
                <div className={`flex justify-center text-text_secondary`}>
                    <label>Don’t have an account ? <Link to='/register' className={`underline font-bold text-bright_golden`}> Sign up</Link></label>
                </div>
            </div>
    </>);
}

export default LoginCard;
