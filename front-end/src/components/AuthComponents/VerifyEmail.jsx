
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import Otp from '../ui-components/Otp'
import {ArrowRight, RotateCcw, LoaderCircle, ShieldAlert, ShieldOff, CircleCheck } from "lucide-react"
import axios from 'axios'
import { useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext, ErrorContext  } from '../../App'
import api from './axiosInstance'

// well both would check for the code in the backend and return OK, the difference is the behaviour after
// if CHECK then redirect to change password, else redirect to /set-up then /home.


// otp backend is good.

// now i need to add the var that would hold the code and send it to the backend.
// handle the wrong otp and error handling
// add the timer for the otp expiration just in the front no need to fetch it from the backend.
// add the timer and behavior for the resend code button, this needs to be checked from the backend to avoid spamming sending otp.


function VerifyEmail(props){
    
    const [code, setCode] = useState(["", "", "", "", "", ""])
    const [wrongOtp, setWrongOtp] = useState(false)
    const nav = useNavigate();
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { setAuthenticated, setSetup, otpTimer, setOtpTimer, setReseting, loading, setLoading } = useContext(AuthContext)
    const [refTimer, setRefTimer] = useState(null)
    const [ resendTimer, setResendTimer ] = useState(0)
    const [ resendLoading, setResendLoading ] = useState(false)

    // need to put it in a seperate file instead of duplicate func in each file.
    const errorFunc = (title, msg) => {
                setErrorTitle(title)
                setErrorMessage(msg)
                clearTimeout(refTimer);
                setRefTimer(setTimeout(() => {
                    setErrorTitle("");
                    setErrorMessage("");
                  }, 3000))
                }

    const verify = async (type) => {
        if (type === "forgot"){
            console.log("the email i an working on rn is: " + sessionStorage.getItem("email"))
            console.log("and the code i am sending is:  " + code.join(""))
            setLoading(true)
            try{
                const response = await api.post("/forgot/verify",
                {
                    code: code.join(""),
                    email: sessionStorage.getItem("email")
                })


                sessionStorage.removeItem("email")
                setReseting(true)
                nav("/reset")
                
            }catch(e){
                console.log("Error message is: " + e?.response?.data)
                if (axios.isAxiosError(e)) {
                    if (e.response?.status === 400 && (e?.response?.data) === ("Invalid otp")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.")
                    }
                    else if (e.response?.status === 400 && (e?.response?.data) === ("Too many attempt")){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Too many attempt", "Too many incorrect attempts. Please request a new verification code.")
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.")
                    }
                } else {
                    console.error(e);
                }
            }finally{
                setLoading(false)
            }
        }else{
            //this is for /register to verify the email.
            console.log("i have email == " + props.email)
            console.log("i have otp code == " + code.join(""))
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
                console.log("Error message is: " + e?.response?.data)
                if (axios.isAxiosError(e)) {
                    if (e.response?.status === 400 && (e?.response?.data) === ("Invalid otp")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.")
                    }
                    else if (e.response?.status === 400 && (e?.response?.data) === ("Too many attempt")){
                        setOtpTimer(0);
                        setWrongOtp(true);
                        errorFunc("Too many attempt", "Too many incorrect attempts. Please request a new verification code.")
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.")
                    }
                } else {
                    console.error(e);
                }
            }finally{
                setLoading(false)
            }
        }
    }

    const resendCode = async () => {

        const uu = sessionStorage.getItem("username")
        const ee = sessionStorage.getItem("email")

        console.log("i have the username ===== " + uu)
        console.log("i have the email  ===== " + ee)
        if (!sessionStorage.getItem("email")){
            errorFunc("Error", "Please retry")
            if (props.type === "register")
                nav("/register")
            else
                nav("/forgot")
        }

        setResendLoading(true)
        try{
            const response = await api.post("/resend-otp",
                {
                    email: sessionStorage.getItem("email"),
                    username: sessionStorage.getItem("username"),
                    type: props.type
                })

            setOtpTimer(response?.data?.otpExpiration)
            setResendTimer(response?.data?.resendTimer - 60)
            setWrongOtp(false)


        }catch(e){
            console.log("error message == " + e?.response?.data)
                if (axios.isAxiosError(e)) {
                    if (e.response?.status === 400 && (e?.response?.data) === ("You can't request for a new code yet.")){
                        setWrongOtp(true);
                        errorFunc("Error", "You can't request for a new code yet.")
                    }
                    else if (e.response?.status === 400 && (e?.response?.data) !== ("You can't request for a new code yet.")){
                        setWrongOtp(true);
                        errorFunc("Invalid code", "The code entered is incorrect or expired, please try again or request a new code.")
                    }
                    else{
                        errorFunc("Server unavailable", "Something went wrong Please try again later.")
                    }
                } else {
                    console.error(e);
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
                try{
                    const response = await api.get("/otp-status", 
                    {
                        params: {
                            email: sessionStorage.getItem("email"),
                            type: props.type
                        }
                    })
                    console.log("i get in otp status: " + response?.data?.otpExpiration)
                    console.log("i get in otp status: " + response?.data?.resendTimer)
                    setOtpTimer(response?.data?.otpExpiration)
                    setResendTimer(response?.data?.resendTimer - 60)
                }catch(e){
                    console.log("EROOR IN THE OTP STATUS")
                    console.log("error: " + e)
                    console.log("error: " + e?.data)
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

// check the title so i can know what to do since thi component would work in 2 cases, to redirect to enter new password
// and to redirect to the /set-up after registering.