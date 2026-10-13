import { CircleCheck } from "lucide-react";



export default function SuccessPopUp( { successMessage } ){
    return (
        <div className={`rounded-md lg:rounded-xl absolute bg-success_card_bg border-2 border-success_border text-white bottom-2 
            right-2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5  lg:max-w-[30%] z-40`}>
            <div className='flex gap-2 items-center'>
                <CircleCheck color="#30D158" />
                <span className={`text-text_primary text-[clamp(12px,1.2vw,15px)] text-center`}> {successMessage} </span>
            </div>
        </div>
    )
}