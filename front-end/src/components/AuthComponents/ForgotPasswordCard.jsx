
import Input from '../ui-components/Input'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { Mail, ArrowLeft, ArrowRight} from "lucide-react"
import MyLabel from '../ui-components/MyLabel';
import { useNavigate, Link } from "react-router-dom";


function ForgotPasswordCard(){
    const nav = useNavigate();


    return( <>
            <TopCard title="Forgot password ?" subtitle="Please enter your email to reset your password"/>

            <div className='w-full'>
                <MyLabel text="Email" />
                <div className='relative mt-1 w-full'>
                    <Input placeholder="YourEmail@gmail.com" type="email"></Input>
                    <Mail color='#F5F5F5' className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]'/>
                </div>
            </div>
            <div className='flex flex-col items-center gap-3 mt-6 w-full'>
                <GoldenButton disable={5} image={ArrowRight} placeholder="Next" />
                <Link to='/login' className='flex disabled:cursor-not-allowed disabled:bg-[#10182B] disabled:border-1 disabled:border-[#997E25] items-center justify-center gap-3 text-[#F5F5F5] bg-[#997E25] transition-colors duration-500 mt-2 w-full 
                    h-[50px] lg:h-[80px] text-[clamp(15px,1.2vw,20px)] font-semibold
                    hover:opacity-85 rounded-md hover:shadow-[#000000] hover:shadow-sm border-[#16233E] border-[1px]'>
                    Go back
                    <ArrowLeft/>
                </Link>
                {/* <GoldenButton image={ArrowLeft} placeholder="go back" onClick={() => nav("/login")}/> */}
            </div>
    </>);
}


export default ForgotPasswordCard;