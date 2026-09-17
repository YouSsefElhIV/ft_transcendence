
import Input from '../ui-components/Input'
import MyLabel from '../ui-components/MyLabel'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { KeySquare, User, Eye, EyeClosed, Mail, ArrowRight, CircleX, X, LoaderCircle} from "lucide-react"
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ErrorComponent from '../ui-components/ErrorComponent'
import { ErrorContext, AuthContext  } from '../../App'
import { useContext } from 'react'
import api from './axiosInstance'
import axios from 'axios'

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


    const errorFunc = (title, msg) => {
                setErrorTitle(title)
                setErrorMessage(msg)
                clearTimeout(timer);
                setTimer(setTimeout(() => {
                    setErrorTitle("");
                    setErrorMessage("");
                  }, 3000))    }

const validatePassword = (x) => {
    if (x.length === 0){
        setEmptyPassword("Field should not be empty")
    }
    else if (x.length < 8 || x.length > 64){
        setEmptyPassword("Password should be at least 8 chars and less than 64")
    }
    else if (!(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&()_+=?\/-])[A-Za-z\d!@#$%^&()_+=?\/-]+$/.test(x)))// what the fuck is this regex.....
        setEmptyPassword("Password should conatain at least one number, upper case, lower case and one symbol")
    else
        setEmptyPassword("")
}


const validateEmail = (x) => {
    if (x.currentTarget.value.length === 0){
        setEmptyEmail("Field should not be empty")
    }
    else if (!x.currentTarget.validity.valid){
        setEmptyEmail("Email is not valid")
    }
    else
        setEmptyEmail("")
}

const validateUsername = (x) => {
    if (x.length === 0){
        setEmptyUsername("Field should not be empty")
    }
    else if (x.length < 3 || x.length > 20){
        setEmptyUsername("Username length must be between 3-20")
    }
    else if (!(/^[\w]+-$/.test(x))){
        setEmptyUsername("Username must only contains letter, number or underscore")
    }
    else if (!((x[0] >= 'a' && x[0] <= 'z') || (x[0] >= 'A' && x[0] <= 'Z'))){
        setEmptyUsername("Username must start with a letter")
    }
    else
        setEmptyUsername("")
}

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
            errorFunc("Error", "Please make sure to fill the form and agree to Terms of user")
        }
        else if (props.email.length > 0 && username.length > 0 && password.length > 0 && confirmPassword.length > 0 &&
                emptyUsername.length === 0 && emptyEmail.length === 0 && emptyPassword.length === 0 && emptyConfirmPassword.length === 0){
            // setEmptyEmail("")
            // setEmptyUsername("")
            // setEmptyPassword("")
            // setEmptyConfirmPassword("")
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
                console.log("i have data === ")
                console.log(" i have repsonse == " + response)
                console.log("i have data == " + response?.data?.otpExpiration)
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
                    else
                        errorFunc("Server unavailable", "Something went wrong Please try again later.")
                }
                else{
                    console.log(e)
                    console.log(e.status)
                    console.log(e.response?.data)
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
                        <Input empty={emptyEmail.length > 0} placeholder="YourEmail@gmail.com" type="email" onBlur={(e) => validateEmail(e)} onChange={(e) => {props.setEmail(e.currentTarget.value)}}></Input>
                        <Mail color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
                        {emptyEmail.length > 0 && <ErrorComponent text={emptyEmail} />}
                    </div>

                    <MyLabel text="Username"/>
                    <div className='relative mt-1 w-full'>
                        <Input empty={emptyUsername.length > 0} placeholder="Username" type="text" onChange={(e) =>{ setUsername(e.currentTarget.value),validateUsername(e.currentTarget.value)}}
                        /*onBlur={() => validateUsername()}*/></Input>
                        <User color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
                        {emptyUsername.length > 0 && <ErrorComponent text={emptyUsername} />}
                    </div>

                    <MyLabel text="Password"/>
                    <div className='relative mt-3 w-full'>
                        <Input empty={emptyPassword.length > 0} placeholder="Pasword" type={show ? "text" : "password"} 
                        onChange={(e) =>{ setPassword(e.currentTarget.value), validatePassword(e.currentTarget.value)}}></Input>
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
                         <label className={`text-text_secondary font-medium text-[clamp(12px,1.2vw,16px)]`}> I have read and accept <strong>Terms of use</strong> and <strong>Privacy notice</strong></label>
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