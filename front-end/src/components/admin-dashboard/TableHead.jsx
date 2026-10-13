import { ArrowUpDown } from "lucide-react";






export default function TableHead ( { setSortBy, setSortDirection, sortDirection}) {
    return (
        <div className='grid grid-cols-[3fr_1fr_1fr_3fr] lg:grid-cols-[2fr_1fr_1fr_1fr_1.5fr] bg-secondary border-b-[1px] border-border_color p-1 lg:p-2 place-items-center'> { /* this is for the TOP, the lables line*/}
            <div className='flex flex-row items-center gap-0 lg:gap-1'>
                <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >USER</label>
                <ArrowUpDown strokeWidth={1} className='h-2 w-2 lg:h-3 lg:w-3 cursor-pointer'
                 onClick={ () => sortDirection === "ASC" ? (setSortBy("username"), setSortDirection("DESC")) : (setSortBy("username"), setSortDirection("ASC")) }/>
            </div>
            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1 hidden lg:block`} >STATUS</label>
            <div className='flex flex-row items-center gap-0 lg:gap-1'>
                <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >PROVIDER</label>
                <ArrowUpDown strokeWidth={1} className='h-2 w-2 lg:h-3 lg:w-3 cursor-pointer' 
                onClick={ () => sortDirection === "ASC" ? (setSortBy("oauthProvider"), setSortDirection("DESC")) : (setSortBy("oauthProvider"), setSortDirection("ASC")) }/>
            </div>
            <div className='flex flex-row items-center gap-0 lg:gap-1'>
                <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >JOINED</label>
                <ArrowUpDown strokeWidth={1} className='h-2 w-2 lg:h-3 lg:w-3 cursor-pointer' 
                onClick={ () => sortDirection === "ASC" ? (setSortBy("joiningDate"), setSortDirection("DESC")) : (setSortBy("joiningDate"), setSortDirection("ASC")) }/>
            </div>
            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-bold p-1 2xl:p-1`} >ACTION</label>
        </div>
    )
}