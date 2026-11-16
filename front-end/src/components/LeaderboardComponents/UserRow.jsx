import { useState } from "react"
import { Crown, Medal, Award } from 'lucide-react'
import SingleUser from "./SingleUser"




export default function UserRow ( { loading, users, sortBy} ){

    return (
        <>
                {loading === true ? <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2"> Loading users... </div> : users.length === 0
                    ?   <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2">
                            No user found
                        </div> 
                    : users.map( (currUser) => <SingleUser key={currUser.username} currUser={currUser} /> )}
        </>
    )
}