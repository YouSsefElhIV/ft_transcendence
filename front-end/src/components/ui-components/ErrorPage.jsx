import { Link } from "react-router-dom";
import errorbackground from '../../assets/images/errorbackground.png'
import background404 from '../../assets/images/background404.png'
import BottomLeftComponent from "./BottomLeftComponent";
import Logo from "./Logo";
import { House } from 'lucide-react'


export default function ErrorPage(){
    return (<>
    <div className="grid min-h-screen lg:grid-cols-[60%_40%]">

        <div className="hidden lg:block relative overflow-hidden select-none">

            <img src={errorbackground} className="w-full h-full object-cover object-left" alt="2Chess" />

            <div className='absolute top-0 flex flex-col p-16 w-full h-full justify-between'>
                <Logo/>
                <div className='flex flex-col gap-64'>
                    <BottomLeftComponent/>
                </div>
            </div>
        </div>
        <div className={`w-full bg-primary pl-10 pr-10 lg:pl-30 lg:pr-30 2xl:pl-36 2xl:pr-36 flex justify-center flex-col select-none`}>
            <img src={background404} alt='404 Not Found'/>
            <div className="flex flex-col gap-10 items-center">
                <span className={`font-bold text-text_primary text-[clamp(30px,1.2vw,50px)]`}>Page not <span className={`text-golden`}>Found</span></span>
                <span className={`font-bold text-text_secondary max-w-[50%] text-center`}>Oops, the page you are looking for doesn't exist or has been removed.</span>
                <Link to='/login' className={`flex disabled:cursor-not-allowed items-center justify-center gap-3 text-text_primary
                    bg-golden transition-colors duration-500 mt-2 w-full 
                    h-[50px] lg:h-[80px] text-[clamp(15px,1.2vw,20px)] font-semibold
                    hover:opacity-85 rounded-md border-transparent border-[1px]`}>
                    Go back
                    <House/>
                </Link>
            </div>
        </div>
    </div>
    </>);
}
