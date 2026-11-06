import { useState } from "react"
import { Crown, Medal, Award } from 'lucide-react'




export default function UserRow ( { loading, users, sortBy} ){

    console.log("i got users === " + users)
    console.log("i got users.length === " + users.length)


    return (
        <>
                {loading === true ? <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2"> Loading users... </div> : users.length === 0
                    ?   <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2">
                            No user found
                        </div> 
                    : users.map( (currUser) =>  (<div key={currUser.username}>

                <div className={`group grid grid-cols-[1fr_1fr_1fr] border-b-[1px] border-border_color pl-5 place-items-center relative lg:p-2
                ${ currUser.rank === 1 ? "bg-gradient-to-l from-[#b6b61e52] to-transparent" : 
                currUser.rank === 2 ? "bg-gradient-to-l from-[#c0c0c057] to-transparent" : 
                currUser.rank === 3 ? "bg-gradient-to-l from-[#cd80324f] to-transparent" : "bg-gradient-to-l from-primary to-transparent" } `}> { /* this is for the TOP, the lables line */}
                    
                    { currUser.rank === 1 ? <Crown strokeWidth={2} className='text-golden 2xl:w-[35px] w-[25px] h-[25px] 2xl:h-[35px]'/> : currUser.rank === 2 ?
                        <Medal strokeWidth={1} className='text-[#C0C0C0] 2xl:w-[35px] w-[25px] h-[25px] 2xl:h-[35px]'/> : currUser.rank === 3 ?
                        <Award strokeWidth={2} className='text-[#CD7F32] 2xl:w-[35px] w-[25px] h-[25px] 2xl:h-[35px]'/>
                        : <label > #{ currUser.rank } </label> }
                    
                    <div className='self-center justify-start flex group lg:ml-5 w-full'> { /* this s the div for the user which is username + pfp */}
                        <img className="w-6 h-6 lg:w-12 lg:h-12 rounded-full object-cover ring-1 ring-gray-600" src={ currUser.image }/>
                        <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] flex items-center font-semibold pl-2 `} > { currUser.username } </label>
                    </div>
                    <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-light ml-1 p-3 pb-5`} >
                        { currUser.elo }
                    </label>
                </div>
                </div>))}
        </>
    )
}