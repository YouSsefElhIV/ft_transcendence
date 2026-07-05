

import Input from '../ui-components/Input'
import MyLabel from '../ui-components/MyLabel'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import LoginAlternative from '../ui-components/LoginAlternative'
import googleImg from '../../assets/images/google.png'
import intraImg from '../../assets/images/intra.svg'
import { KeySquare, User, Eye, EyeClosed, CircleChevronRight} from "lucide-react"
import { useState } from 'react'

function LoginCard(){

    const [show, setShow] = useState(false);

    return( <>
            <TopCard title="Welcome back" subtitle="Sign in to continue"/>

            <div className='w-full'>
                <MyLabel text="Username"/>
                <div className='relative mt-1 w-full'>
                    <Input placeholder="Username" type="text" ></Input>
                    <User color='#F5F5F5' className='absolute left-10 top-7 lg:top-10 -translate-y-1/2 h-[35%]'/>
                </div>
                <MyLabel text="Password"/>
                <div className='relative mt-1 w-full'>
                    <Input placeholder="Pasword" type={show ? "text" : "password"}></Input>
                    <KeySquare color='#F5F5F5' className='absolute left-10 top-7 lg:top-10 -translate-y-1/2 h-[35%]' />
                    {!show && <EyeClosed color='#F5F5F5' className='absolute right-10 top-7 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                    {show && <Eye color='#F5F5F5' className='absolute right-10 top-7 lg:top-10 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                </div>
                <div className='flex justify-between mr-4 mb-5 lg:mb-8'>
                    <div className='flex items-center ml-4 gap-2'>
                        <input type="checkbox" className='accent-[#2156ca] size-4 xl:size-6 cursor-pointer appearance-none border-[#A0A0A0] border-2 checked:appearance-auto rounded-sm xl:rounded-md'/>
                        <label className='text-[#B8C0CC] font-medium text-[clamp(12px,1.2vw,16px)]' > Remember me </label>
                    </div>
                    <a href='/forgot' className='text-[#B8C0CC] font-medium text-[clamp(12px,1.2vw,16px)]'>forgot password?</a>
                </div>
                <div className='flex justify-center mt-3 mb-5 lg:mb-16'>
                    <GoldenButton image={CircleChevronRight} placeholder="Log in"></GoldenButton>
                </div>
            </div>
            <div className='flex flex-col w-full'>
                <div className='flex items-center w-full gap-[15px] mb-5 lg:mb-16'>
                    <hr className="flex-1 border-gray-500" />
                    <span className="text-black-500 font-medium text-[#BCC4BF] text-lg">Continue with</span>
                    <hr className="flex-1 border-gray-500" />
                </div>
                <div className='flex justify-around flex-col mb-5 lg:mb-16 gap-6' >
                    <LoginAlternative source={googleImg} placeholder="Continue with Google"></LoginAlternative>
                    <LoginAlternative source={intraImg} placeholder="Continue with Intra" ></LoginAlternative>
                </div>
                <div className='flex justify-center text-[#BCC4BF]'>
                    <label>Don’t have an account ? <a href='/register' className='underline font-bold text-[#D4AF37]'> Sign up</a></label>
                </div>
            </div>
    </>);
}

export default LoginCard;
