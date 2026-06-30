import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { CircleChevronRight} from "lucide-react"
import { useState } from 'react'

function LevelInit(){

    const [level, setLevel] = useState(5);

    return( <>

            <TopCard title="Your chess experience" subtitle="Please select the one that describe your level"/>
            <div className='flex flex-col gap-3 items-center w-full'>
                <button className={`${level=== 1 ? "bg-[#997E25]" : "bg-[#BCC4BF]"} border-none rounded-lg hover:bg-[#f0c63d] w-full h-14 text-[clamp(15px,1.2vw,20px)]`} onClick={()=> setLevel(1)}>Never played before</button>
                <button className={`${level=== 2 ? "bg-[#997E25]" : "bg-[#BCC4BF]"} border-none rounded-lg hover:bg-[#f0c63d] w-full h-14 text-[clamp(15px,1.2vw,20px)]`} onClick={()=> setLevel(2)}>Played a few times</button>
                <button className={`${level=== 3 ? "bg-[#997E25]" : "bg-[#BCC4BF]"} border-none rounded-lg hover:bg-[#f0c63d] w-full h-14 text-[clamp(15px,1.2vw,20px)]`} onClick={()=> setLevel(3)}>Have a solid understanding</button>
                <button className={`${level=== 4 ? "bg-[#997E25]" : "bg-[#BCC4BF]"} border-none rounded-lg hover:bg-[#f0c63d] w-full h-14 text-[clamp(15px,1.2vw,20px)] mb-10`} onClick={()=> setLevel(4)}>Advance player</button>
            </div>
            <div className='flex justify-center w-full'>
                <GoldenButton image={CircleChevronRight} disable={level} placeholder="Get started"></GoldenButton>
            </div>
    </>);
}

export default LevelInit;