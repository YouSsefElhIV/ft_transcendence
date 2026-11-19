// import Input from '../ui-components/Input'
// import GoldenButton from '../ui-components/GoldenButton'
// import TopCard from '../ui-components/TopCard'
// import { Mail, ArrowLeft, ArrowRight, LoaderCircle} from "lucide-react"
// import MyLabel from '../ui-components/MyLabel';
// import { useNavigate, Link } from "react-router-dom";
// import { useState,useContext } from 'react';
// import ErrorComponent from '../ui-components/ErrorComponent';
// import api from './axiosInstance'
// import { ErrorContext, AuthContext } from '../../App';
// import { errorFunc, validateEmail } from '../functions/errorFunc';

// function ForgotPasswordCard(){
//     const [emptyEmail ,setEmptyEmail] = useState("")
//     const [email ,setEmail] = useState("")
//     const nav = useNavigate();

//     const [timerId, setTimerId] = useState(null)
//     const {setErrorTitle, setErrorMessage } = useContext(ErrorContext)
//     const { loading, setLoading } = useContext(AuthContext)

//     const sendEmail = async () => {

//         if (email !== ""){
//             setLoading(true)
//             try{
//                 const response = await api.post("/forgot", { email })
    
//                 sessionStorage.setItem("email", email)
//                 nav("/forgot/verify")
//             }catch(e){
//                 if (e?.status === 404)
//                     errorFunc("Invalid input", "User does not exist", setErrorTitle, setErrorMessage, timerId, setTimerId)
//                 else if (e?.status === 400)
//                     errorFunc("Invalid input", "Can't reset password for this account.", setErrorTitle, setErrorMessage, timerId, setTimerId)
//                 else
//                     errorFunc("Server unavailable", "Something went wrong Please try again later.", setErrorTitle, setErrorMessage, timerId, setTimerId)
//             }finally{
//                 setLoading(false)
//             }
//         }
//         else{
//             setEmptyEmail("Field should not be blank")
//         }
//     }


//     return( <>
//             <TopCard title="Forgot password ?" subtitle="Please enter your email to reset your password"/>

//             <div className='w-full'>
//                 <MyLabel text="Email" />
//                 <div className='relative mt-1 w-full'>
//                     <Input empty={emptyEmail.length > 0} placeholder="YourEmail@gmail.com" type="email" onBlur={(e)=> validateEmail(e, setEmptyEmail)}
//                      onChange={(e) => setEmail(e.currentTarget.value)}></Input>
//                     <Mail color='#F5F5F5' className='absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 h-[25%] lg:h-[35%]'/>
//                     {emptyEmail.length > 0 && <ErrorComponent text={emptyEmail} />}
//                 </div>
//             </div>
//             <div className='flex flex-col items-center gap-3 mt-6 w-full'>
//                 { loading ?
//                   <GoldenButton loading="true" image={LoaderCircle} placeholder="Sending code"  ></GoldenButton>
//                 : <GoldenButton image={ArrowRight} placeholder="Next" onClick={() => sendEmail()} />
//                 }
//                 <Link to='/login' className={`flex items-center justify-center gap-3 text-text_primary bg-golden
//                     transition-colors duration-500 mt-2 w-full 
//                     h-[50px] lg:h-[60px] xl:h-[65px] text-[clamp(15px,1.2vw,20px)] font-semibold
//                     hover:opacity-85 rounded-md border-transparent border-[1px]`}>
//                     Go back
//                     <ArrowLeft/>
//                 </Link>
//             </div>
//     </>);
// }


// export default ForgotPasswordCard;




import Input from '../ui-components/Input';
import GoldenButton from '../ui-components/GoldenButton';
import TopCard from '../ui-components/TopCard';
import { Mail, ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import MyLabel from '../ui-components/MyLabel';
import { useNavigate, Link } from "react-router-dom";
import { useState, useContext } from 'react';
import ErrorComponent from '../ui-components/ErrorComponent';
import api from './axiosInstance';
import { ErrorContext, AuthContext } from '../../App';
import { errorFunc, validateEmail } from '../functions/errorFunc';

function ForgotPasswordCard() {
    const [emptyEmail, setEmptyEmail] = useState("");
    const [email, setEmail] = useState("");
    const nav = useNavigate();

    const [timerId, setTimerId] = useState(null);
    const { setErrorTitle, setErrorMessage } = useContext(ErrorContext);
    const { loading, setLoading } = useContext(AuthContext);

    const sendEmail = async () => {
        if (email !== "") {
            setLoading(true);
            try {
                await api.post("/forgot", { email });
                sessionStorage.setItem("email", email);
                nav("/forgot/verify");
            } catch (e) {
                if (e?.status === 404)
                    errorFunc("Invalid input", "User does not exist", setErrorTitle, setErrorMessage, timerId, setTimerId);
                else if (e?.status === 400)
                    errorFunc("Invalid input", "Can't reset password for this account.", setErrorTitle, setErrorMessage, timerId, setTimerId);
                else
                    errorFunc("Server unavailable", "Something went wrong. Please try again later.", setErrorTitle, setErrorMessage, timerId, setTimerId);
            } finally {
                setLoading(false);
            }
        } else {
            setEmptyEmail("Field should not be blank");
        }
    };

    return (
        
        <div className="w-full flex flex-col gap-5 sm:gap-6">
            <TopCard title="Forgot password?" subtitle="Please enter your email to reset your password" />

            <div className="w-full">
                <MyLabel text="Email" />
                <div className="relative mt-1.5 w-full">
                    <Input 
                        empty={emptyEmail.length > 0} 
                        placeholder="YourEmail@gmail.com" 
                        type="email" 
                        onBlur={(e) => validateEmail(e, setEmptyEmail)}
                        onChange={(e) => setEmail(e.currentTarget.value)}
                        className="pl-11 sm:pl-12 w-full h-12 sm:h-14 text-sm sm:text-base rounded-lg border border-border_color bg-secondary/50 focus:bg-secondary focus:border-bright_golden transition-all"
                    />
                    <Mail className="absolute left-7 lg:left-10 top-6 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[25%] text-text_secondary pointer-events-none" />
                    {emptyEmail.length > 0 && <ErrorComponent text={emptyEmail} />}
                </div>
            </div>

            <div className="flex flex-col items-center gap-3 mt-2 w-full">
                {loading ? (
                    <GoldenButton loading="true" image={LoaderCircle} placeholder="Sending code" />
                ) : (
                    <GoldenButton image={ArrowRight} placeholder="Next" onClick={() => sendEmail()} />
                )}
                
                <Link 
                    to="/login" 
                    className="flex items-center justify-center gap-2.5 text-text_primary bg-transparent hover:bg-white/5 active:scale-[0.99] transition-all duration-200 w-full h-12 sm:h-14 text-sm sm:text-base font-semibold rounded-lg border border-border_color hover:border-text_secondary"
                >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    Go back
                </Link>
            </div>
        </div>
    );
}

export default ForgotPasswordCard;