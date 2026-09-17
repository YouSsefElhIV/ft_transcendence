import { CircleX } from 'lucide-react'


export default function ErrorComponent(props){
    return (
        <>
         <div className='text-red-500 flex flex-row pl-5 pb-4 gap-2 items-center'>
            <CircleX className='size-4 lg:size-6'/>
            <span className='text-[clamp(10px,1.2vw,15px)]'>{props.text ? props.text : "Filed must not be empty"}</span> 
        </div>
        </>
    );
}