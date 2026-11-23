import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";

export default function OneFriend( { username, elo}){

    const [ image, setImage ] = useState(null)
    const nav = useNavigate()

    useEffect( () => {

        const getImage = async () => {
            try{

                const imageResponse = await api.get(`/images/${username}`,
                {
                    responseType: "blob"
                })
                setImage(URL.createObjectURL(imageResponse?.data))

            }catch(e){
                toast.error(e.message);
                // nav("/home")
            }
        }
        getImage()

    }, [])

    
    return (
        <div className="flex w-full justify-between hover:bg-secondary hover:cursor-pointer"  onClick={ () => nav(`/players/${username}`)} >
            <div className="flex items-center justify-center gap-1 py-2 px-4 "  >
                <img className="h-[18px] w-[18px] rounded-full " src={image}></img>
                <span className="text-text_primary text-[10px]"> { username } </span>
            </div>
            <div className="flex gap-1 py-2 px-4 text-[10px] text-text_secondary items-center">
                <span> { elo } </span>
                <ChevronRight size={10} strokeWidth={1} />
            </div>
        </div>
    )
}