import { CircleX } from "lucide-react";


export default function ErrorPopUp( { errorMessage } ){
    return (
        <div className={`rounded-md lg:rounded-xl bg-error_card_bg border-2 border-error_border text-white fixed bottom-2 
            right-2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5  lg:max-w-[30%] z-40`}>
            <div className='flex gap-2 items-center'>
                <CircleX color="#ff5f57" />
                <span className={`text-error_text text-[8px] text-center`}> {errorMessage} </span>
            </div>
        </div>
    )
}