import { Ban, ChevronsDown, ChevronsUp, OctagonPause, Pen, TimerOff, Trash, UserShield } from "lucide-react"
import Dialogs from "./Dialogs"
import { useState } from "react"
import { useGetOnline } from "../PlayerComponents/PlayerImage"
import UserStatus from "./UserStatus"
import SingleUser from "./SingleUser"




export default function UserRow ( { loading, users, setSuccessMessage, getPlayers } ){

    const [ nameTodelete, setNameTodelete ] = useState("")


    return (
        <>
            {loading === true ? <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2"> Loading users... </div> : users.length === 0
                ?   <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2">
                        No user found
                    </div>
                : users.map( (currUser) =>  (
                    <SingleUser key={currUser.email} currUser={currUser} setSuccessMessage={setSuccessMessage} 
                    getPlayers={getPlayers} users={users} nameTodelete={ nameTodelete } setNameTodelete={ setNameTodelete }  />
                ))
            }
        </>
    )
}