import { CalendarDays, Pencil, Contact } from "lucide-react";
import { useGetOnline } from "../PlayerComponents/PlayerImage";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../AuthComponents/axiosInstance";
import { useUserStore } from "../../store/userStore";
import { GetButtons } from "../friends/friendsButtons";

export default function TopProfile( { username, image, bio, joiningDate, totalFriends, self, is_banned, is_suspended } ){

    const isOnline = useGetOnline(username);
    const nav = useNavigate();
    const visitore = useUserStore(state => state.username);

    console.log(username + " : " + visitore);

    return (
        <div className=" min-h-[112px] gap-3 p-3 sm:gap-4 sm:px-5 mb-4 border-[1px] border-border_color flex items-center shadow-black/30 shadow-md rounded-md bg-[url('/src/assets/images/test1.png')] bg-cover bg-center">
            { (image === null || image === undefined) ?
                <label className="text-[8px] text-text_secondary">Loading...</label>
                 : <img className="h-[64px] w-[64px] sm:h-[76px] sm:w-[76px] rounded-full object-cover ring-1 ring-[#37345b]" src={ image }></img>
            }
            <div className="flex items-center flex-1">
                <div className="flex flex-col pl-2 max-w-96 overflow-ellipsis sm:gap-2 gap-1">
                    <h1 className="font-bold text-[clamp(12px,1vw,15px)] text-text_primary"> { username } </h1>
                    <p className="line-clamp-2 whitespace-normal break-words font-light text-[clamp(10px,1vw,14px)] text-text_secondary">
                        { bio }    
                    </p>
                    <div className="flex sm:flex-row sm:gap-3 gap-1 sm:items-center flex-col">
                        <div className="flex items-center gap-1">
                            <CalendarDays className="text-text_primary opacity-80" size={10} strokeWidth={1} />
                            <label className="text-[clamp(8px,1vw,11px)] text-text_primary opacity-50"> JOINED: </label>
                            <label className="text-[clamp(8px,1vw,11px)] font-bold text-text_primary opacity-50"> { joiningDate } </label>
                        </div>
                        <div className="flex flex-row gap-1 items-center">
                            <Contact className="text-text_primary opacity-80" size={10} strokeWidth={1} />
                            <label className="text-[clamp(8px,1vw,11px)] text-text_primary opacity-50"> FRIEND: </label>
                            <label className="text-[clamp(8px,1vw,11px)] font-bold text-text_primary opacity-50"> { totalFriends } </label>
                        </div>
                        <div className="text-[clamp(8px,1vw,11px)] flex items-center gap-1 ">
                            {
                                is_banned ? 
                                <>
                                    <div className="sm:w-2 sm:h-2 w-1 h-1 rounded-md bg-error_text opacity-70"></div>
                                    <label className="rounded-md text-error_text">banned</label>
                                </> :
                                is_suspended ? 
                                <>
                                    <div className="sm:w-2 sm:h-2 w-1 h-1 rounded-md bg-golden opacity-70"></div>
                                    <label className="rounded-md text-bright_golden">suspended</label>
                                </> :
                                (isOnline || self) ? 
                                <>
                                    <div className="sm:w-2 sm:h-2 w-1 h-1 rounded-md bg-success_text opacity-70"></div>
                                    <label className="rounded-md text-success_text">online</label>
                                </> : 
                                <>
                                    <div className="sm:w-2 sm:h-2 w-1 h-1 rounded-md bg-gray-500 opacity-70"></div>
                                    <label className="rounded-md text-gray-500">offline</label> 
                                </> 
                            }
                        </div>
                    </div>
                </div>
            </div>
            {
                visitore === username ? <div className="flex border-1px border-[1px] border-border_color items-center bg-primary px-3 py-2
            rounded-md gap-2 hover:opacity-70 cursor-pointer " onClick={() => nav("/settings")}>
                <Pencil strokeWidth={1} size={10} className="text-text_secondary" />
                <button className="flex text-[clamp(10px,1vw,12px)] text-text_secondary" >Edit Profile</button>
            </div> :
            <>
                <GetButtons username={username} key={username}/>
            </>
            }
            
        </div>
    )
}