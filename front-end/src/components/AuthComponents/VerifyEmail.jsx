
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import Otp from '../ui-components/Otp'
import {ArrowRight, RotateCcw, LoaderCircle, ShieldAlert, ShieldOff, CircleCheck } from "lucide-react"
import axios from 'axios'
import { useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../contexts/AuthContext'
import { ErrorContext } from '../../contexts/ErrorContext'
import api from './axiosInstance'
import { errorFunc } from '../functions/errorFunc'
import { toast } from 'sonner'


function VerifyEmail(props){
    
    const [code, setCode] = useState(["", "", "", "", "", ""])
    const [wrongOtp, setWrongOtp] = useState(false)
    const nav = useNavigate();
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { setAuthenticated, setSetup, otpTimer, setOtpTimer, setReseting, loading, setLoading, twoFa, setTwoFa } = useContext(AuthContext)
    const [refTimer, setRefTimer] = useState(null)
    const [ resendTimer, setResendTimer ] = useState(0)
    const [ resendLoading, setResendLoading ] = useState(false)

    const verify = async (type) => {
        if (type === "forgot"){
            setLoading(true)
            try{
                const response = await api.post("/forgot/verify-otp",
                {
                    code: code.join(""),
                    email: sessionStorage.getItem("email")
                })

                sessionStorage.removeItem("email")
                setReseting(true)
                nav("/reset")
                
            }catch(e){
                if (axios.isAxiosError(e)) {
                    if (e.response?.status === 400 && (e?.response?.data) === ("Invalid/expired otp")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else if (e.response?.status === 400 && (e?.response?.data) === ("Too many attempt")){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Too many attempt", "Too many incorrect attempts. Please request a new verification code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                } else {
                    toast.error(e.message);
                }
            }finally{
                setLoading(false)
            }
        }else if (type == "register"){
            setLoading(true)
            try{
                const response = await api.post("/register/verify-otp",
                {
                    code: code.join(""),
                    email: sessionStorage.getItem("email")
                })
                sessionStorage.removeItem("email")
                sessionStorage.removeItem("username")

                setAuthenticated(true)
                setSetup(false)

            }catch(e){
                if (axios.isAxiosError(e)) {
                    if (e.response?.status === 400 && (e?.response?.data) === ("Invalid otp")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else if (e.response?.status === 400 && (e?.response?.data) === ("Too many attempt")){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Too many attempt", "Too many incorrect attempts. Please request a new verification code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else if (e?.response?.status === 403 && e?.response?.data === "Username already used"){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Conflict", "Username already used", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                        nav("/register")
                    }
                    else if (e?.response?.status === 403 && e?.response?.data === "email already used"){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Conflict", "Email already used", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                        nav("/register")
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                } else {
                    toast.error(e.message);
                }
            }finally{
                setLoading(false)
            }
        }else if (type == "login"){
            setLoading(true)
            try{
                const response = await api.post("/login/verify-otp",
                {
                    code: code.join(""),
                })


                setAuthenticated(true)
                setTwoFa(false)
                setSetup(response?.data?.setup)



            }catch(e){
                if (axios.isAxiosError(e)) {
                    if (e.response?.status === 400 && (e?.response?.data) === ("Invalid otp")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else if (e.response?.status === 400 && (e?.response?.data) === ("Too many attempt")){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Too many attempt", "Too many incorrect attempts. Please request a new verification code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else if (e.response?.status === 401){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Session expired", "Please start over", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                } else {
                    toast.error(e.message);
                }
            }finally{
                setLoading(false)
            }
        }
    }

    const resendCode = async () => {

        if ( props.type !== "login" && !sessionStorage.getItem("email")){
            errorFunc("Error", "Please retry", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
            if (props.type === "register")
                nav("/login")
            else
                nav("/forgot")
        }

        setResendLoading(true)
        try{
            const response = await api.post(`${props.type}/resend-otp`,
                {
                    email: sessionStorage.getItem("email"),
                    username: sessionStorage.getItem("username")
                })

            setOtpTimer(response?.data?.otpExpiration)
            setResendTimer(response?.data?.resendTimer - 60)
            setWrongOtp(false)


        }catch(e){
                if (axios.isAxiosError(e)) {
                    if (e?.response?.status === 400 && (e?.response?.data) === ("You can't request for a new code yet.")){
                        setWrongOtp(true);
                        errorFunc("Error", "You can't request for a new code yet.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else if (e?.response?.status === 400 && (e?.response?.data) === ("Invalid username")){
                        errorFunc("Invalid username", "The username you entered is not valid please try again.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                        sessionStorage.removeItem("email")
                        if (sessionStorage.getItem("username"))
                            sessionStorage.removeItem("username")
                        nav("/register")
                    }
                    else if (e?.response?.status === 400 && (e?.response?.data) !== ("You can't request for a new code yet.")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, refTimer, setRefTimer)
                    }
                } else {
                    toast.error(e.message);
                }
        }finally{
            setResendLoading(false)
        }
    }

    useEffect ( () => {
        const resendInterval = setInterval (() => {
                        setResendTimer( (prev) => {
                            if (prev <= 1){
                                return 0
                            }
                            else
                                return prev - 1})
                    }, 1000);
                    return () => clearInterval(resendInterval)

    }, [])

    useEffect( () => {

        const getOtpStatus = async () => {
            let response
                try{
                    if (props.type === "login"){
                        response = await api.get(`${props.type}/otp-status`)
                    }else{
                        response = await api.get(`${props.type}/otp-status`,
                        {
                            params: {
                                email: sessionStorage.getItem("email")
                            }
                        }
                        )
                    }
                    setOtpTimer(response?.data?.otpExpiration)
                    setResendTimer(response?.data?.resendTimer - 60)
                }catch(e){
                    toast.error(e.message);
                }
            }

            getOtpStatus()

                const interval = setInterval(() => {
                    setOtpTimer( timer => {
                        if (timer <= 1){
                            return 0
                        }else{
                            return timer - 1
                        }
                    });}, 1000);

            return () => clearInterval(interval);
        }, []);

    
    return (
        <>
            <TopCard title={props.title} subtitle="Please enter the 6 digit code sent to your email" />
            <Otp disable={ otpTimer < 1 ? 5 : 0 } code={code} setCode={setCode} wrongOtp={wrongOtp} setWrongOtp={setWrongOtp}/>
            <div className='flex  items-center mt-5 mb-10 gap-2'>
                { otpTimer <= 0 ? <ShieldOff size={28} color="#cc0000" strokeWidth={2.5} /> : <ShieldAlert size={28} color="#007514" strokeWidth={2.5} />}
                <span className={`text-text_primary ease-in-out duration-1000`}> { otpTimer <= 0 ? "The code has expired, request another from the button below" : `This code will expire in ${otpTimer} sec ` } </span>
                
            </div>
             <div className='flex flex-col items-center gap-3 mt-6 w-full'>
                { loading ?
                  <GoldenButton loading="true" image={LoaderCircle} placeholder="Verifying code"  ></GoldenButton>
                :  <GoldenButton disable={ otpTimer < 1 ? 5 : 0} image={ ArrowRight} placeholder="Next" onClick={() => verify(props.type)} ></GoldenButton>
                }
                { resendLoading ?
                  <GoldenButton loading="true" image={LoaderCircle} placeholder="Resending code"  ></GoldenButton>
                :  <GoldenButton disable={ resendTimer > 0 ? 5 : 0} image={ RotateCcw } placeholder={`Resend code ${resendTimer > 0 ? resendTimer : ""} `}  onClick={ () => resendCode() }></GoldenButton>
                }
            </div>
    </>);
}

export default VerifyEmail;