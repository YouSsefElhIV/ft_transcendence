import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OneFriend( { username, image, elo}){

    const nav = useNavigate()
    
    return (
        <div className="flex w-full justify-between hover:bg-secondary hover:cursor-pointer"  onClick={ () => nav(`/players/${username}`)} >
            <div className="flex items-center justify-center gap-1 py-2 px-4 "  >
                <img className="h-[18px] w-[18px] rounded-full " src={image}></img>
                <span className="text-text_primary text-[8px]"> { username } </span>
            </div>
            <div className="flex gap-1 py-2 px-4 text-[8px] text-text_secondary items-center">
                <span> { elo } </span>
                <ChevronRight size={10} strokeWidth={1} />
            </div>
        </div>
    )
}