
import { Outlet } from 'react-router-dom'
import LeftSide from '../ui-components/LeftSide';
import { CircleX, CircleCheck } from 'lucide-react'
import { useContext } from 'react';
import { ErrorContext } from '../../contexts/ErrorContext'


export default function Layout(){
    const {errorTitle, errorMessage, successMessage} = useContext(ErrorContext)
    return (
    <> 
        <div className="grid min-h-screen lg:grid-cols-[60%_40%]">
            <LeftSide/>
            <div className={`w-full h-full bg-primary pl-10 pr-10 2xl:pl-36 2xl:pr-36 flex justify-center flex-col relative`}>
                {errorTitle && //apply motion on this div so the pop up come from the top sliding then slid back when it leaves.
                    <> <div className={` rounded-md absolute bg-error_card_bg border-2 border-error_border text-white top-3 
                    left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5 w-[80%] 2xl:max-w-[40%] z-40`}>
                        <div className='flex gap-2 items-center'>
                            <CircleX color="#FF5F57" />
                            <span className={`text-error_text text-[clamp(15px,1.2vw,20px)]`}> {errorTitle} </span>
                        </div>
                        <span className={`text-text_primary text-[clamp(12px,1.2vw,15px)] text-center`}> {errorMessage} </span>
                    </div>
                    </>}
                {successMessage && //apply motion on this div so the pop up come from the top sliding then slid back when it leaves.
                    <> <div className={` rounded-md absolute bg-success_card_bg border-2 border-success_border text-white top-3 
                    left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5 w-[80%] 2xl:max-w-[40%] z-40`}>
                        <div className='flex gap-2 items-center'>
                            <CircleCheck color="#30D158" />
                            <span className={`text-text_primary text-[clamp(12px,1.2vw,15px)] text-center`}> {successMessage} </span>
                        </div>
                    </div>
                    </>}
                <Outlet/>
            </div>
        </div>
    </>
    );

}

