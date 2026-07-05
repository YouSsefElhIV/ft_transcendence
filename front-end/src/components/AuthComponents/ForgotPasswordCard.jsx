
import Input from '../ui-components/Input'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { Mail, CircleChevronRight, CircleChevronLeft} from "lucide-react"
import MyLabel from '../ui-components/MyLabel';


function ForgotPasswordCard(){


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
                <GoldenButton image={CircleChevronRight} placeholder="Next" />
                <GoldenButton image={CircleChevronLeft} placeholder="go back" />
            </div>
    </>);
}


export default ForgotPasswordCard;