
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import Otp from '../ui-components/Otp'
import {CircleChevronRight, RotateCcw, CircleChevronLeft} from "lucide-react"

function VerifyEmail(props){
    return (
        <>
            <TopCard title={props.title} subtitle="Please enter the 6 digit code sent to your email"/>
            <Otp/>
            <div className='flex flex-col items-center gap-3 mt-6 w-full'>
                <GoldenButton image={CircleChevronRight} placeholder="Next"></GoldenButton>
                <GoldenButton image={RotateCcw} placeholder="Resend code"></GoldenButton>
                <GoldenButton image={CircleChevronLeft} placeholder="Go back"></GoldenButton>
            </div>
    </>);
}

export default VerifyEmail;