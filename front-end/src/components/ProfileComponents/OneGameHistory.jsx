import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../AuthComponents/axiosInstance"
import { toast } from "sonner"



export default function OneGameHistory( { opponentColor, username, result, date, type, gameId } ){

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
        <div className="grid grid-cols-[minmax(0,1.55fr)_0.65fr_0.65fr_0.9fr] text-text_secondary px-4 pb-2
        text-[10px] border-b-[1px] border-border_color hover:bg-secondary hover:cursor-pointer" onClick={ () => nav(`/game/${type}/${gameId}`)}>
            <div className="flex items-center pt-2 gap-1">
                <img className="h-[18px] w-[18px] rounded-full " src={ image }></img>
                <span>{username}</span>
            </div>
            <span className={`flex items-center pt-2 
                ${result === "WIN" ? "text-success_text" : result === "LOST" ? "text-error_text" : "text-hover_border"} `}>
                    { result }
                </span>
            <span className="flex items-center pt-2 whitespace-nowrap text-[10px] text-text_secondary"> { type } </span>
            <span className="flex items-center pt-2 whitespace-nowrap text-[10px] text-text_secondary opacity-50"> { date }</span>
        </div>
    )
}