import Input from '../ui-components/Input'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { KeySquare, Eye, EyeClosed } from "lucide-react"
import { useState, useContext } from 'react'
import MyLabel from '../ui-components/MyLabel'
import { ErrorContext, AuthContext } from '../../App';
import { useNavigate, Navigate } from 'react-router-dom'
import ErrorComponent from '../ui-components/ErrorComponent';
import api from './axiosInstance'


// OLD SHIT

// function NewPasswordCard(){

//     const [show, setShow] = useState(false);
//     const [confirmShow, setConfirmShow] = useState(false);

//     return( <>
//             <TopCard title="Set new password" subtitle="Please enter a new password"/>

//             <div className='w-full'>
//                 <MyLabel text="Password"/>
//                     <div className='relative mt-3 w-full'>
//                         <Input placeholder="Pasword" type={show ? "text" : "password"}></Input>
//                         <KeySquare color="#F5F5F5" className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' />
//                         {!show && <EyeClosed color="#F5F5F5" className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
//                         {show && <Eye color="#F5F5F5" className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
//                     </div>
//                      <MyLabel text="Confirm password"/>
//                     <div className='relative mt-3 w-full'>
//                         <Input placeholder="Pasword" type={confirmShow ? "text" : "password"}></Input>
//                         <KeySquare color="#F5F5F5" className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' />
//                         {!confirmShow && <EyeClosed color="#F5F5F5" className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
//                         {confirmShow && <Eye color="#F5F5F5" className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
//                     </div>

//                 <div className='flex justify-center w-full'>
//                     <GoldenButton disable={5} placeholder="Set password"></GoldenButton>
//                 </div>
//             </div>
//     </>);
// }

function NewPasswordCard(){

    const [show, setShow] = useState(false);
    const [confirmShow, setConfirmShow] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [emptyPassword, setEmptyPassword] = useState("");
    const [emptyConfirmPassword, setEmptyConfirmPassword] = useState("");
    const {setErrorTitle, setErrorMessage, setSuccessMessage } = useContext(ErrorContext)
    const {reseting, setReseting, setAuthenticated } = useContext(AuthContext)
    const [timer, setTimer] = useState(null)
    const [successTimer, setSuccessTimer] = useState(null)
    const nav = useNavigate();


    const errorFunc = (title, msg) => {
                setErrorTitle(title)
                setErrorMessage(msg)
                clearTimeout(timer);
                setTimer(setTimeout(() => {
                    setErrorTitle("");
                    setErrorMessage("");
                  }, 4000))}

    const successFunc = (msg) => {
                setSuccessMessage(msg)
                clearTimeout(successTimer);
                setSuccessTimer(setTimeout(() => {
                    setSuccessMessage("");
                  }, 4000))}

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
    
    const resetPassword = async () => {
        if (password.length === 0)
            setEmptyPassword("Field should not be empty")
        if (confirmPassword.length === 0)
            setEmptyConfirmPassword("Field should not be empty")
        else if (emptyPassword.length > 0 || emptyConfirmPassword.length > 0)
            errorFunc("Invalid input", "Please make sure the passwords are strong and match")
        else{
            try{
                const response = await api.post("/reset", {
                    password,
                    confirmPassword
                })

                successFunc("Password has been updated")
                setReseting(false)
                setAuthenticated(false)
                nav("/login")
    
            }catch(e){
                console.log(e);
                if (e?.response?.status === 401){
                    errorFunc("Invalid or expired token", "Your password reset session is invalid or has expired. Please request a new reset link.")
                    setReseting(false)
                    nav("/login")
                }
                else
                    errorFunc("Server unavailable", "Something went wrong Please try again later.")
            }
        }
    }

    if (reseting === false)
        return <Navigate to="/login" />
    else
        return  (<>
            <TopCard title="Set new password" subtitle="Please enter a new password"/>

            <div className='w-full'>
                <MyLabel text="Password"/>
                    <div className='relative mt-3 w-full'>
                        <Input empty={ emptyPassword.length > 0 } placeholder="Pasword" type={show ? "text" : "password"} 
                            onChange={ (e) => { setPassword(e.currentTarget.value), validatePassword(e.currentTarget.value) }}></Input>
                        <KeySquare color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%] ' />
                        {!show && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShow(!show)}/>}
                        {show && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShow(!show)}/>}
                        { emptyPassword.length > 0 && <ErrorComponent text={emptyPassword} />}
                    </div>
                     <MyLabel text="Confirm password"/>
                    <div className='relative mt-3 w-full'>
                        <Input empty={ emptyConfirmPassword.length > 0 } placeholder="Pasword" type={confirmShow ? "text" : "password"}
                            onChange={ (e) => setConfirmPassword(e.currentTarget.value) }
                            onBlur= { (e) => { password === confirmPassword ? setEmptyConfirmPassword("") : setEmptyConfirmPassword("Passwords do not match") }}></Input>
                        <KeySquare color="#F5F5F5" className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%] ' />
                        {!confirmShow && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
                        {confirmShow && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
                        { emptyConfirmPassword.length > 0 && <ErrorComponent text={emptyConfirmPassword} />}
                    </div>

                <div className='flex justify-center w-full'>
                    <GoldenButton  placeholder="Set password" onClick={ resetPassword }></GoldenButton>
                </div>
            </div>
    </>)        
}

export default NewPasswordCard;