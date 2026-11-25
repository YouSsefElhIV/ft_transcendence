import { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import api from "../AuthComponents/axiosInstance"
import { ArrowUpRight, BarChart3, CalendarDays, ChevronRight, Contact, MoveUpRight, Pencil, SquarePen, Swords, Trophy, Users } from "lucide-react"
import DivLabel from "./DivLabel"
import OneGameHistory from "./OneGameHistory"
import OneFriend from "./OneFriend"
import Elos from "./Elos"
import TopProfile from "./TopProfile"
import Tabs from "./Tabs"
import OverviewTab from "./OverviewTab"
import GameHistoryTab from "./GameHistoryTab"
import FriendsTab from "./FriendsTab"
import StatsTab from "./StatsTab"
import { AuthContext } from '../../contexts/AuthContext'
import { toast } from "sonner"
import logo from '../../assets/images/logo.png'


export default function Profile ( ){
    
    const { username } = useParams()
    const [ playerData, setPlayerData ] = useState(null)
    const [ image, setImage ] = useState(null)
    const [ tabSelected, setTabSelected ] = useState("OVERVIEW")
    const nav = useNavigate()

    useEffect( () => {

        const getProfile = async () => {
            try{
                const response = await api.get(`/players/${username}`)
                setPlayerData(response?.data)

                const imageResponse = await api.get(`/images/${username}`,
                {
                    responseType: "blob"
                })

                console.log("games == " + response?.data)
                setImage(URL.createObjectURL(imageResponse?.data))

    
            }catch(e){
                toast.error("Failed to get the profile data, please try again later");
                nav("/home")
            }
        }

        getProfile()

    }, [ username, tabSelected ])

    if (playerData === undefined || playerData === null || image === undefined || image === null)
        return (
            <>
                <div className="h-screen w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col lg:flex-row">
                    <div className="min-h-full w-full bg-gray-950/85 backdrop-blur-[10px] flex justify-center items-center">
                        <img className="w-36 h-36 animate-bounce"
                            src={ logo } />
                    </div>
                </div>
            </>
        )
    else
        return (
            ( playerData && 
            <div className="flex flex-col h-full min-h-screen w-[85%] mt-2 gap-2">
                <TopProfile username={ playerData.username } image={image} bio={ playerData.bio }
                    joiningDate={ playerData.joiningDate.split('T')[0] } totalFriends={playerData.totalFriends}
                    self={playerData.self} is_banned={playerData.is_banned} is_suspended={playerData.is_suspended} url_user={username}/>
                
                <div className="h-auto gap-2 flex flex-col">
                    <Tabs tabSelected={tabSelected} setTabSelected={setTabSelected} />

                    { tabSelected === "OVERVIEW" && <OverviewTab setTabSelected={setTabSelected} playerData={ playerData } /> }
                    { tabSelected === "GAME HISTORY" && <GameHistoryTab username={username} /> }
                    { tabSelected === "FRIENDS" && <FriendsTab username={username}/> }
                    { tabSelected === "STATS" && <StatsTab playerData={playerData} /> }
                </div>
            </div>))

}
