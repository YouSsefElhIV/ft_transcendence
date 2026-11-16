import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../AuthComponents/axiosInstance"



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
                console.log(e)
                // nav("/home")
            }
        }
        getImage()

    }, [])


    const checkResult = (opponentColor, res) => {
        
        if ((opponentColor === 'white' && result === 'white win') || (opponentColor === 'black' && result === 'black win'))
            return "LOST"
        else if ((opponentColor === 'white' && result === 'black win') || (opponentColor === 'black' && result === 'white win'))
            return "WIN"
        else if (result === "draw")
            return "DRAW"
    }
    return (
        <div className="grid grid-cols-[minmax(0,1.55fr)_0.65fr_0.65fr_0.9fr] text-text_secondary px-4 pb-2
        text-[8px] border-b-[1px] border-border_color hover:bg-secondary hover:cursor-pointer" onClick={ () => nav(`/game/${type}/${gameId}`)}>
            <div className="flex items-center pt-2 gap-1">
                <img className="h-[18px] w-[18px] rounded-full " src={ image }></img>
                <span>{username}</span>
            </div>
            <span className={`flex items-center pt-2 
                ${checkResult(opponentColor, result) === "WIN" ? "text-success_text" : checkResult(opponentColor, result) === "LOST" ? "text-error_text" : "text-hover_border"} `}>
                    { checkResult(opponentColor, result) }
                </span>
            <span className="flex items-center pt-2 whitespace-nowrap text-[8px] text-text_secondary"> { type } </span>
            <span className="flex items-center pt-2 whitespace-nowrap text-[8px] text-text_secondary opacity-50"> { date }</span>
        </div>
    )
}