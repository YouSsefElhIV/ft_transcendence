
import Input from '../ui-components/Input'
import MyLabel from '../ui-components/MyLabel'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import LoginAlternative from '../ui-components/LoginAlternative'
import Otp from '../ui-components/Otp'
import googleImg from '../../assets/images/google.png'
import intraImg from '../../assets/images/intra.svg'
import { KeySquare, User, Eye, EyeClosed, Mail, CircleChevronRight} from "lucide-react"
import { useState } from 'react'

function RegisterCard(){

    const [show, setShow] = useState(false);
    const [confirmShow, setConfirmShow] = useState(false);

    return( <>
            <TopCard title="Sign up"/>

            <div className='w-full'>
                    <MyLabel text="Email"/>
                    <div className='relative mt-1 w-full'>
                        <Input placeholder="YourEmail@gmail.com" type="email"></Input>
                        <Mail color='#F5F5F5' className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]'/>
                    </div>

                    <MyLabel text="Username"/>
                    <div className='relative mt-1 w-full'>
                        <Input placeholder="Username" type="text"></Input>
                        <User color='#F5F5F5' className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]'/>

                    </div>

                    <MyLabel text="Password"/>
                    <div className='relative mt-3 w-full'>
                        <Input placeholder="Pasword" type={show ? "text" : "password"}></Input>
                        <KeySquare color='#F5F5F5' className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' />
                        {!show && <EyeClosed color='#F5F5F5' className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                        {show && <Eye color='#F5F5F5' className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                    </div>
                    <MyLabel text="Confirm password"/>
                    <div className='relative mt-3 w-full'>
                        <Input placeholder="Pasword" type={confirmShow ? "text" : "password"}></Input>
                        <KeySquare color='#F5F5F5' className='absolute left-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' />
                        {!confirmShow && <EyeClosed color='#F5F5F5' className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
                        {confirmShow && <Eye color='#F5F5F5' className='absolute right-10 top-8 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
                    </div>

                     <div className='flex items-center ml-4 gap-2 mb-5 lg:mb-8'>
                         <input type="checkbox" className='accent-[#2156ca] size-4 xl:size-6 cursor-pointer appearance-none border-[#A0A0A0] border-2 checked:appearance-auto rounded-sm xl:rounded-md'/>
                         <label className='text-[#B8C0CC] font-medium text-[clamp(12px,1.2vw,16px)]'> I have read and accept <strong>Terms of use</strong> and <strong>Privacy notice</strong></label>
                     </div>
                <div className='flex justify-center mt-3 mb-5 lg:mb-16'>
                     <GoldenButton image={CircleChevronRight} placeholder="Register"></GoldenButton>
                </div>
            </div>
                <div className='flex justify-center text-[#BCC4BF] mt-5'>
                    <label>Already have an account ? <a href='/login' className='underline font-bold text-[#FFC300]'> Sign in</a></label>
                </div>
    </>);
}

export default RegisterCard;