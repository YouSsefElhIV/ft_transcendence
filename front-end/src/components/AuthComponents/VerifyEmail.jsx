
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import Otp from '../ui-components/Otp'
import {ArrowRight, RotateCcw, ArrowLeft, ShieldAlert} from "lucide-react"

function VerifyEmail(props){
    return (
        <>
            <TopCard title={props.title} subtitle="Please enter the 6 digit code sent to your email"/>
            <Otp/>
            <div className='flex  items-center mt-5 mb-10 gap-2'>
                <ShieldAlert size={28} color="#007514" strokeWidth={2.5} />
                <span className='text-[#F5F5F5]'> This code will expire in 00.32</span>
            </div>
            <div className='flex flex-col items-center gap-3 mt-6 w-full'>
                <GoldenButton image={ArrowRight} placeholder="Next"></GoldenButton>
                {/* <GoldenButton image={RotateCcw} placeholder="Resend code"></GoldenButton> */}
                <GoldenButton disable={5} image={RotateCcw} placeholder="Resend code (60s)"></GoldenButton>
            </div>
    </>);
}

export default VerifyEmail;