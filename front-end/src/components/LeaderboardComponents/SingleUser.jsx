import { useState, useEffect } from "react"
import { Crown, Medal, Award } from 'lucide-react'
import api from "../AuthComponents/axiosInstance"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

export default function SingleUser({ currUser }) {

    const [ image, setImage ] = useState(null)
    const nav = useNavigate()

    useEffect ( () => {
        
        const fetchImage = async () =>{
            try{
                const username = currUser.username
                const imageResponse = await api.get(`/images/${username}`,
                {
                    responseType: "blob"
                })
            setImage(URL.createObjectURL(imageResponse?.data))
            }catch(e){
                toast.error(e.message);
            }
        }

        fetchImage()

    }, [])

    return (
        <div>
            <div className={`group grid grid-cols-[1fr_1fr_1fr] border-b-[1px] border-border_color pl-5 place-items-center relative lg:p-2
            ${ currUser.rank === 1 ? "bg-gradient-to-l from-[#b6b61e52] to-transparent" : 
            currUser.rank === 2 ? "bg-gradient-to-l from-[#c0c0c057] to-transparent" : 
            currUser.rank === 3 ? "bg-gradient-to-l from-[#cd80324f] to-transparent" : "bg-gradient-to-l from-primary to-transparent" } `}> { /* this is for the TOP, the lables line */}
                
                { currUser.rank === 1 ? <Crown strokeWidth={2} className='text-golden 2xl:w-[35px] w-[25px] h-[25px] 2xl:h-[35px]'/> : currUser.rank === 2 ?
                    <Medal strokeWidth={1} className='text-[#C0C0C0] 2xl:w-[35px] w-[25px] h-[25px] 2xl:h-[35px]'/> : currUser.rank === 3 ?
                    <Award strokeWidth={2} className='text-[#CD7F32] 2xl:w-[35px] w-[25px] h-[25px] 2xl:h-[35px]'/>
                    : <label > #{ currUser.rank } </label> }
                
                <div className='self-center justify-start flex group lg:ml-5 w-full hover:cursor-pointer' onClick={() => nav(`/players/${currUser.username}`)}> { /* this s the div for the user which is username + pfp */}
                    <img className="w-6 h-6 lg:w-12 lg:h-12 rounded-full object-cover ring-1 ring-gray-600" src={ image }/>
                    <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] flex items-center font-semibold pl-2 hover:cursor-pointer `} > { currUser.username } </label>
                </div>
                <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-light ml-1 p-3 pb-5`} >
                    { currUser.elo }
                </label>
            </div>
        </div>
    )
}