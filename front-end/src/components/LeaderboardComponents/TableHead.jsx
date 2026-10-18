
import { ArrowUpDown } from "lucide-react";






export default function TableHead ( { setSortBy }) {
    return (
        <div className='grid grid-cols-[1fr_1fr_1fr] bg-secondary border-b-[1px] border-border_color p-1 lg:p-2 place-items-center'> { /* this is for the TOP, the lables line*/}
            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >RANK</label>
            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >USER</label>
            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >RAPID</label>
        </div>
    )
}