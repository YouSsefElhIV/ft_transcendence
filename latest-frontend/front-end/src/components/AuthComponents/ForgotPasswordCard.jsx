import Input from '../ui-components/Input'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { Mail, ArrowLeft, ArrowRight, LoaderCircle} from "lucide-react"
import MyLabel from '../ui-components/MyLabel';
import { useNavigate, Link } from "react-router-dom";
import { useState,useContext } from 'react';
import ErrorComponent from '../ui-components/ErrorComponent';
import axios from 'axios'
import api from './axiosInstance'
import { ErrorContext, AuthContext } from '../../App';

function ForgotPasswordCard(){
    const [emptyEmail ,setEmptyEmail] = useState("")
    const [email ,setEmail] = useState("")
    const nav = useNavigate();

    const [timerId, setTimerId] = useState(null)
    const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
    const { setup, authenticated, loading, setAuthenticated, setSetup, setLoading } = useContext(AuthContext)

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

    const errorFunc = (title, msg) => {
                setErrorTitle(title)
                setErrorMessage(msg)
                clearTimeout(timerId);
                setTimerId(setTimeout(() => {
                    setErrorTitle("");
                    setErrorMessage("");
                  }, 4000))
                }

    const sendEmail = async () => {

        if (email !== ""){
            setLoading(true)
            try{
                const response = await api.post("/forgot", { email })
    
                sessionStorage.setItem("email", email)
                nav("/forgot/verify")
            }catch(e){
                if (e?.status === 404)
                    errorFunc("Invalid input", "User does not exist")
                else if (e?.status === 400)
                    errorFunc("Invalid input", "Can't reset password for this account.")
                else
                    errorFunc("Server unavailable", "Something went wrong Please try again later.")
                console.log("HHHHHHHHHHHHHHHHH: " + e)
                console.log("HHHHHHHHHHHHHHHHH status : " + e?.status)
                console.log("HHHHHHHHHHHHHHHHH: " + e?.response)
                console.log("HHHHHHHHHHHHHHHHH: " + e?.response?.data)
            }finally{
                setLoading(false)
            }
        }
        else{
            setEmptyEmail("Field should not be blank")
        }
    }


    return( <>
            <TopCard title="Forgot password ?" subtitle="Please enter your email to reset your password"/>

            <div className='w-full'>
                <MyLabel text="Email" />
                <div className='relative mt-1 w-full'>
                    <Input empty={emptyEmail.length > 0} placeholder="YourEmail@gmail.com" type="email" onBlur={(e)=> validateEmail(e)}
                     onChange={(e) => setEmail(e.currentTarget.value)}></Input>
                    <Mail color='#F5F5F5' className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
                    {emptyEmail.length > 0 && <ErrorComponent text={emptyEmail} />}
                </div>
            </div>
            <div className='flex flex-col items-center gap-3 mt-6 w-full'>
                { loading ?
                  <GoldenButton loading="true" image={LoaderCircle} placeholder="Sending code"  ></GoldenButton>
                : <GoldenButton image={ArrowRight} placeholder="Next" onClick={() => sendEmail()} />
                }
                <Link to='/login' className={`flex items-center justify-center gap-3 text-text_primary bg-golden
                    transition-colors duration-500 mt-2 w-full 
                    h-[50px] lg:h-[60px] xl:h-[65px] text-[clamp(15px,1.2vw,20px)] font-semibold
                    hover:opacity-85 rounded-md border-transparent border-[1px]`}>
                    Go back
                    <ArrowLeft/>
                </Link>
            </div>
    </>);
}


export default ForgotPasswordCard;