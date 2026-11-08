import { CircleCheck } from "lucide-react";



export default function SuccessPopUp( { successMessage } ){
    return (
        <div className={`rounded-md lg:rounded-xl bg-success_card_bg border-2 border-success_border text-white fixed bottom-2 
            right-2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5  lg:max-w-[30%] z-41`}>
            <div className='flex gap-2 items-center'>
                <CircleCheck color="#30D158" />
                <span className={`text-text_primary text-[8px] text-center`}> {successMessage} </span>
            </div>
        </div>
    )
}