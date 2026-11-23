
import Input from '../ui-components/Input'
import MyLabel from '../ui-components/MyLabel'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { KeySquare, User, Eye, EyeClosed, Mail, ArrowRight, CircleX, X, LoaderCircle} from "lucide-react"
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ErrorComponent from '../ui-components/ErrorComponent'
import { AuthContext } from '../../contexts/AuthContext'
import { ErrorContext } from '../../contexts/ErrorContext'
import { useContext } from 'react'
import api from './axiosInstance'
import axios from 'axios'
import { errorFunc, validateEmail, validatePassword, validateUsername } from '../functions/errorFunc'
import { toast } from 'sonner'

function RegisterCard(props){

    const [show, setShow] = useState(false);
    const [confirmShow, setConfirmShow] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [username, setUsername] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [emptyEmail, setEmptyEmail] = useState("")
    const [emptyUsername, setEmptyUsername] = useState("")
    const [emptyPassword, setEmptyPassword] = useState("")
    const [emptyConfirmPassword, setEmptyConfirmPassword] = useState("")
    const [errorMsg, setErrorMsg] = useState("")
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { setOtpTimer, setLoading, loading } = useContext(AuthContext)
    const [timer, setTimer] = useState(null)
    const nav = useNavigate();

    const register = async () => {
        if (props.email.length === 0)
            setEmptyEmail("Field should not be empty")
        if (username.length === 0)
            setEmptyUsername("Field should not be empty")
        if (password.length === 0)
            setEmptyPassword("Field should not be empty")
        if (confirmPassword.length === 0)
            setEmptyConfirmPassword("Field should not be empty")
        if (!isChecked){
            errorFunc("Error", "Please make sure to fill the form and agree to Terms of user", setErrorTitle, setErrorMessage, timer, setTimer)
        }
        else if (props.email.length > 0 && username.length > 0 && password.length > 0 && confirmPassword.length > 0 &&
                emptyUsername.length === 0 && emptyEmail.length === 0 && emptyPassword.length === 0 && emptyConfirmPassword.length === 0){
            setLoading(true)
            try{
                const response = await api.post("/register/generate-otp", 
                    {
                        username: username,
                        email: props.email,
                        password: password,
                        confirmPassword: confirmPassword,
                        accept: isChecked
                    }
                )
                setOtpTimer(response?.data?.otpExpiration)
                sessionStorage.setItem("email", props.email)
                sessionStorage.setItem("username", username)
                nav("/register/verify")
            }catch(e){
                if (axios.isAxiosError(e)){
                    if (e.response?.status === 409 && e.response?.data === "Email already used")
                        setEmptyEmail("Email already in use")
                    else if (e.response?.status === 409 && e.response?.data === "Username already used")
                        setEmptyUsername("Username already in use")
                    else if (err.response?.status === 503)
                        errorFunc("Service unavailable", "Unable to send verification email. Please try again.", setErrorTitle, setErrorMessage, timerId, setTimerId)
                    else
                        errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, timer, setTimer)
                }
                else{
                    toast.error(e.message);
                }
            }finally{
                setLoading(false)
            }
        }
    }
    


    return( <>
            <TopCard title="Sign up"/>

            <div className='w-full'>
                    <MyLabel text="Email"/>
                    <div className='relative mt-1 w-full'>
                        <Input empty={emptyEmail.length > 0} placeholder="YourEmail@gmail.com" type="email" onBlur={(e) => validateEmail(e, setEmptyEmail)} onChange={(e) => {props.setEmail(e.currentTarget.value)}}></Input>
                        <Mail color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
                        {emptyEmail.length > 0 && <ErrorComponent text={emptyEmail} />}
                    </div>

                    <MyLabel text="Username"/>
                    <div className='relative mt-1 w-full'>
                        <Input empty={emptyUsername.length > 0} placeholder="Username" type="text" onChange={(e) =>{ setUsername(e.currentTarget.value),validateUsername(e.currentTarget.value, setEmptyUsername)}}></Input>
                        <User color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
                        {emptyUsername.length > 0 && <ErrorComponent text={emptyUsername} />}
                    </div>

                    <MyLabel text="Password"/>
                    <div className='relative mt-3 w-full'>
                        <Input empty={emptyPassword.length > 0} placeholder="Pasword" type={show ? "text" : "password"} 
                        onChange={(e) =>{ setPassword(e.currentTarget.value), validatePassword(e.currentTarget.value, setEmptyPassword)}}></Input>
                        <KeySquare color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]' />
                        {!show && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]' onClick={()=> setShow(!show)}/>}
                        {show && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]' onClick={()=> setShow(!show)}/>}
                        {emptyPassword.length > 0 && <ErrorComponent text={emptyPassword} />}
                    </div>
                    <MyLabel text="Confirm password"/>
                    <div className='relative mt-3 w-full'>
                        <Input empty={emptyConfirmPassword.length > 0} placeholder="Pasword" type={confirmShow ? "text" : "password"} 
                        onBlur={() => password === confirmPassword ? setEmptyConfirmPassword("") : setEmptyConfirmPassword("Passwords do not match")}
                        onChange={(e) => setConfirmPassword(e.currentTarget.value)}></Input>
                        <KeySquare color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]' />
                        {!confirmShow && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
                        {confirmShow && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
                        {emptyConfirmPassword.length > 0 && <ErrorComponent text={emptyConfirmPassword} />}
                    </div>

                     <div className='flex items-center ml-4 gap-2 mb-5 lg:mb-8'>
                         <input type="checkbox" className={`size-4 xl:size-6 cursor-pointer appearance-none border-[#A0A0A0] border-2 
                         checked:appearance-auto rounded-sm xl:rounded-md`} onClick={(e) => setIsChecked(!isChecked)}/>
                         <label className={`text-text_secondary font-light text-[clamp(12px,1.2vw,16px)]`}> I have read and accept 
                            <a href='/terms-of-service' className='font-semibold hover:opacity-60'> Terms of Service</a> and <a href='/privacy-policy' className='font-semibold hover:opacity-60'>Privacy Policy</a></label>
                     </div>
                <div className='flex justify-center mt-3 mb-5 lg:mb-16'>
                    {
                        loading ?
                         <GoldenButton loading="true" image={LoaderCircle} placeholder="Creating account..." ></GoldenButton> 
                        : 
                        <GoldenButton image={ArrowRight} placeholder="Register" onClick={() => register()} ></GoldenButton>
                    }
                </div>
            </div>
                <div className={`flex justify-center text-text_secondary mt-5`}>
                    <label>Already have an account ? <Link to='/login' className={`underline font-bold text-bright_golden`}> Sign in</Link></label>
                </div>
    </>);
}

export default RegisterCard;