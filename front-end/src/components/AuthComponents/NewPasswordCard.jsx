import Input from '../ui-components/Input'
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { KeySquare, Eye, EyeClosed} from "lucide-react"
import { useState } from 'react'
import MyLabel from '../ui-components/MyLabel'


function NewPasswordCard(){

    const [show, setShow] = useState(false);
    const [confirmShow, setConfirmShow] = useState(false);

    return( <>
            <TopCard title="Set new password" subtitle="Please enter a new password"/>

            <div className='w-full'>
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

                <div className='flex justify-center w-full'>
                    <GoldenButton disable={5} placeholder="Set password"></GoldenButton>
                </div>
            </div>
    </>);
}


export default NewPasswordCard;