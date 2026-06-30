

import Input from './Input'
import GoldenButton from './GoldenButton'
import TopCard from './TopCard'
import LoginAlternative from './LoginAlternative'
import Otp from './Otp'
import googleImg from '../../assets/images/google.png'
import intraImg from '../../assets/images/intra.svg'
import { KeySquare, User, Eye, EyeClosed, Mail, CircleChevronRight, CircleChevronLeft, RotateCcw} from "lucide-react"

import { useState } from 'react'

// this is the log in form RESPONSIVE 100%-%%%%
function Card(){

    const [show, setShow] = useState(false);

    return( <>
            <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
                    max-w-[500px] max-h-[800px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] pb-10">

            <TopCard title="Welcome back" subtitle="Sign in to continue"/>

            <div className='w-full'>
                <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Username</label>
                <div className='relative mt-1 w-[97%]'>
                    <Input placeholder="Username" type="text" ></Input>
                    <User className='absolute left-1 top-8 -translate-y-1/2 h-[35%]'/>
                </div>
                <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Password</label>
                <div className='relative mt-1 w-[97%]'>
                    <Input placeholder="Pasword" type={show ? "text" : "password"}></Input>
                    <KeySquare className='absolute left-1 top-8 -translate-y-1/2 h-[35%]' />
                    {!show && <EyeClosed className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                    {show && <Eye className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                </div>
                <div className='flex justify-between mr-4'>
                    <div className='flex items-center ml-4 gap-2'>
                        <input type="checkbox" className='accent-yellow-500 size-4 xl:size-6 cursor-pointer appearance-none border-[#6d6b64] border-2 checked:appearance-auto rounded-sm xl:rounded-md'/>
                        <label className='text-[#BCC4BF] font-medium text-[clamp(12px,1.2vw,16px)]'> Remember me </label>
                    </div>
                    <a href='/forgot' className='text-[#BCC4BF] font-medium text-[clamp(12px,1.2vw,16px)]'>forgot password?</a>
                </div>
                <div className='flex justify-center mt-3'>
                    <GoldenButton className='bg-[#FFC300] mt-2 w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] font-semibold rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Log in"></GoldenButton>
                </div>
            </div>
            <div className='flex flex-col justify-between h-[200px] w-full mt-3'>
                <div className='flex items-center w-full gap-[15px] mb-3'>
                    <hr className="flex-1 border-gray-500" />
                    <span className="text-black-500 font-medium text-[#BCC4BF] text-lg">Continue with</span>
                    <hr className="flex-1 border-gray-500" />
                </div>
                <div className='flex items-center flex-col mb-3' >
                    <LoginAlternative className='flex justify-around items-center bg-[#BCC4BF] w-[250px] h-[55px] mb-2 rounded-md border-none font-medium text-[clamp(14px,1.2vw,16px)] hover:shadow-[#000000] hover:shadow-sm' source={googleImg} placeholder="Log in with intra"></LoginAlternative>
                    <LoginAlternative className='flex justify-around items-center bg-[#BCC4BF] w-[250px] h-[55px] mb-2 rounded-md border-none font-medium text-[clamp(14px,1.2vw,16px)] hover:shadow-[#000000] hover:shadow-sm' source={intraImg} placeholder="Log in with goole"></LoginAlternative>
                </div>
                <div className='flex justify-center text-[#BCC4BF]'>
                    <label>Don’t have an account ? <a href='/register' className='underline font-bold text-[#FFC300]'> Sign up</a></label>
                </div>
            </div>
        </div>
    </>);
}



// this is the sign up form  RESPONSIVE 100%%-%%%
// function Card(){

//     const [show, setShow] = useState(false);
//     const [confirmShow, setConfirmShow] = useState(false);

//     return( <>
//            <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
//                    max-w-[500px] max-h-[850px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] lg:pb-10">

//             <TopCard title="Sign up"/>

//             <div className='w-full'>
//                     <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Email</label>
//                     <div className='relative mt-1 w-[97%]'>
//                         <Input placeholder="YourEmail@gmail.com" type="email"></Input>
//                         <Mail className='absolute left-2 top-8 -translate-y-1/2 h-[35%]'/>
//                     </div>

//                     <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Username</label>
//                     <div className='relative mt-1 w-[97%]'>
//                         <Input placeholder="Username" type="text"></Input>
//                         <User className='absolute left-2 top-8 -translate-y-1/2 h-[35%]'/>
//                     </div>

//                     <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Password</label>
//                     <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>New Password</label>
//                     <div className='relative mt-1 w-[97%]'>
//                        <Input placeholder="New Pasword" type={show ? "text" : "password"}></Input>
//                         <KeySquare className='absolute left-2 top-8 -translate-y-1/2 h-[35%]'/>
//                         {!show && <EyeClosed className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
//                         {show && <Eye className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
//                     </div>
//                     <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Confirm Password</label>
//                     <div className='relative mt-1 w-[97%]'>
//                         <Input placeholder="Confirm Pasword" type={confirmShow ? "text" : "password"}></Input>
//                         <KeySquare className='absolute left-2 top-8 -translate-y-1/2 h-[35%]'/>
//                         {!confirmShow && <EyeClosed className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
//                         {confirmShow && <Eye className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
//                     </div>

//                     <div className='flex items-center mt-4 ml-4 gap-2'>
//                         <input type="checkbox" className='accent-yellow-500 size-4 xl:size-6 cursor-pointer appearance-none border-[#6d6b64] border-2 checked:appearance-auto rounded-sm xl:rounded-md'/>
//                         <label className='text-[#BCC4BF] font-medium text-[clamp(12px,1.2vw,16px)]'> Agree to <strong> Term of User</strong></label>
//                     </div>
//                 <div className='flex items-center w-full flex-col'>
//                     <GoldenButton className='bg-[#FFC300] mt-6 w-[45%] h-[65px] rounded-md border-none text-[clamp(15px,1.2vw,20px)] font-semibold hover:shadow-[#000000] hover:shadow-sm' placeholder="register"></GoldenButton>
//                 </div>
//             </div>
//                 <div className='flex justify-center text-[#BCC4BF] mt-5'>
//                     <label>Already have an account ? <a href='/login' className='underline font-bold text-[#FFC300]'> Sign in</a></label>
//                 </div>
//         </div>
//     </>);
// }




//this is forgot password  RESPONSIVE 100%%-%%%
// function Card(){


//     return( <>
//            <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
//                    max-w-[500px] max-h-[800px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] lg:pb-10">

//             <TopCard title="Forgot password ?"/>

//             <div className='w-full mb-5'>
//                 <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Email</label>
//                  <div className='relative mt-1 w-[97%]'>
//                     <Input placeholder="YourEmail@gmail.com" type="text" ></Input>
//                     <Mail className='absolute left-2 top-8 -translate-y-1/2 h-[35%]'/>
//                  </div>
//             </div>
//             <div className='flex flex-col items-center gap-3 mt-6 w-full'>
//                 <GoldenButton className='bg-[#FFC300] w-[45%] h-[65px] rounded-md border-none text-[clamp(15px,1.2vw,20px)] font-semibold hover:shadow-[#000000] hover:shadow-sm' placeholder="Reset password"></GoldenButton>
//                 <GoldenButton className='bg-[#FFC300] w-[45%] h-[65px] rounded-md border-none text-[clamp(15px,1.2vw,20px)] font-semibold hover:shadow-[#000000] hover:shadow-sm' placeholder="go back to login"></GoldenButton>
//             </div>
//         </div>
//     </>);
// }



// set new password.  RESPONSIVE 100%%-%%%
// function Card(){

//     const [show, setShow] = useState(false);
//     const [confirmShow, setConfirmShow] = useState(false);

//     return( <>
//           <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
//                   max-w-[500px] max-h-[800px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] lg:pb-10">

//             <TopCard title="Set new password" subtitle="Please enter a new password"/>

//             <div className='w-full'>
//                 <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>New Password</label>
//                 <div className='relative mt-1 w-[97%]'>
//                    <Input placeholder="New Pasword" type={show ? "text" : "password"}></Input>
//                     <KeySquare className='absolute left-1 top-8 -translate-y-1/2 h-[35%]' />
//                         {!show && <EyeClosed className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
//                         {show && <Eye className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
//                 </div>
//                 <label className='text-[#BCC4BF] text-[14px] font-medium ml-1'>Confirm Password</label>
//                 <div className='relative mt-1 w-[97%]'>
//                     <Input placeholder="Confirm Pasword" type={confirmShow ? "text" : "password"}></Input>
//                     <KeySquare className='absolute left-1 top-8 -translate-y-1/2 h-[35%]' />
//                         {!confirmShow && <EyeClosed className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
//                         {confirmShow && <Eye className='absolute right-4 top-8 -translate-y-1/2 h-[35%]' onClick={()=> setConfirmShow(!confirmShow)}/>}
//                 </div>

//                 <div className='flex justify-center w-full'>
//                     <GoldenButton className='bg-[#FFC300] mt-6 rounded-md border-none w-[45%] h-[65px] font-semibold text-[clamp(15px,1.2vw,20px)] hover:shadow-[#000000] hover:shadow-sm' placeholder="Set password"></GoldenButton>
//                 </div>
//             </div>
//         </div>
//     </>);
// }





//check your email for forgot password  RESPONSIVE .. 100%%%%
// function Card(){

//     return( <>
//           <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
//                   max-w-[500px] max-h-[800px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] lg:pb-10">

//             <TopCard title="Check your E-mail" subtitle="Please enter the 6 digit code sent to your email"/>
//             <Otp/>

//             <div className='flex flex-col items-center gap-3 mt-6 w-full'>
//                 <GoldenButton image={CircleChevronRight} className='flex items-center gap-5 pl-4 bg-[#FFC300] font-semibold w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Next"></GoldenButton>
//                 <GoldenButton image={RotateCcw} className='flex items-center gap-5 pl-4 bg-[#FFC300] font-semibold w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Resend code"></GoldenButton>
//                 <GoldenButton image={CircleChevronLeft} className='flex items-center gap-5 pl-4 bg-[#FFC300] font-semibold w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Go back"></GoldenButton>
//             </div>
//         </div>
//     </>);
// }




// verify the email.  RESPONSIVE .. 100%%%%
// function Card(){
//     return( <>
//           <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
//                   max-w-[500px] max-h-[800px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] lg:pb-10">

//             <TopCard title="Confirm your E-mail" subtitle="Please enter the 6 digit code sent to your email"/>
//             <Otp/>

//              <div className='flex flex-col items-center gap-3 mt-6 w-full'>
//                  <GoldenButton image={CircleChevronRight} className='flex items-center gap-5 pl-4 bg-[#FFC300] font-semibold w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Next"></GoldenButton>
//                  <GoldenButton image={RotateCcw} className='flex items-center gap-5 pl-4 bg-[#FFC300] font-semibold w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Resend code"></GoldenButton>
//                  <GoldenButton image={CircleChevronLeft} className='flex items-center gap-5 pl-4 bg-[#FFC300] font-semibold w-[45%] h-[65px] text-[clamp(15px,1.2vw,20px)] rounded-md border-none hover:shadow-[#000000] hover:shadow-sm' placeholder="Go back"></GoldenButton>
//              </div>
//         </div>
//     </>);
// }



//this is for welcome  RESPONSIVE .. 100%%%%
// function Card(){

//     const [level, setLevel] = useState(0);

//     return( <>
//           <div className="bg-[#261408] h-full w-[27vw] flex items-center flex-col p-[10px] min-w-[360px] min-h-[550px] 
//                   max-w-[500px] max-h-[800px] rounded-xl shadow-lg border-y-2 border-y-[#FFC300] lg:pb-10">

//             <TopCard title="Your chess experience"/>
//             <div className='flex flex-col gap-3 items-center w-full'>
//                 <button className={`${level=== 1 ? "bg-[#FFC300]" : "bg-[#BCC4BF]"} border-none rounded-lg w-[90%] h-16 text-[clamp(15px,1.2vw,20px)]`} onClick={()=> setLevel(1)}>Never played before</button>
//                 <button className={`${level=== 2 ? "bg-[#FFC300]" : "bg-[#BCC4BF]"} border-none rounded-lg w-[90%] h-16 text-[clamp(15px,1.2vw,20px)]`} onClick={()=> setLevel(2)}>Played a few times</button>
//                 <button className={`${level=== 3 ? "bg-[#FFC300]" : "bg-[#BCC4BF]"} border-none rounded-lg w-[90%] h-16 text-[clamp(15px,1.2vw,20px)]`} onClick={()=> setLevel(3)}>Have a solid understanding</button>
//                 <button className={`${level=== 4 ? "bg-[#FFC300]" : "bg-[#BCC4BF]"} border-none rounded-lg w-[90%] h-16 text-[clamp(15px,1.2vw,20px)] mb-10`} onClick={()=> setLevel(4)}>Advance player</button>
//             </div>
//             <div className='flex justify-center w-full'>
//                 <GoldenButton image={CircleChevronRight} disable={level} className='flex items-center gap-5 pl-4 bg-[#FFC300] mt-6 mb-5 w-[45%] h-[65px] rounded-md border-none text-[clamp(15px,1.2vw,20px)] 
//                 font-semibold hover:shadow-[#000000] hover:shadow-sm disabled:opacity-65 disabled:text-gray-600' placeholder="Get started"></GoldenButton>
//             </div>
//         </div>
//     </>);
// }



export default Card
