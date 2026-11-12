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
import { AuthContext } from "../../App"



export default function Profile ( ){
    
    const { username } = useParams()
    const [ playerData, setPlayerData ] = useState()
    const [ tabSelected, setTabSelected ] = useState("OVERVIEW")
    const nav = useNavigate()

    useEffect( () => {

        const getProfile = async () => {
            try{
                console.log("i am sending this username: " + username)
                const response = await api.get(`/players/${username}`)

                console.log(response?.data)

                setPlayerData(response?.data)
    
            }catch(e){
                console.log(e)
                nav("/home")
            }
        }

        getProfile()

    }, [ username, tabSelected ])

    // return (
    //     ( ( playerData === undefined || playerData === null ) ? <div> No data yet </div> : <div> { JSON.stringify( playerData, null, 2 ) } </div> )
    // )

    return (
        ( playerData && 
        <div className="flex flex-col h-full min-h-screen w-[85%] mt-2 gap-2">

            {/* { playerData } */}

            <TopProfile username={ playerData.username } image={playerData.image} bio={ playerData.bio }
                joiningDate={ playerData.joiningDate.split('T')[0] } totalFriends={playerData.totalFriends}
                self={playerData.self} is_banned={playerData.is_banned} is_suspended={playerData.is_suspended} />
            
            <div className="h-auto gap-2 flex flex-col">
                <Tabs tabSelected={tabSelected} setTabSelected={setTabSelected} />
                {/* <hr className=" border-border_color w-full"></hr> */}

                { tabSelected === "OVERVIEW" && <OverviewTab setTabSelected={setTabSelected} playerData={ playerData } /> }
                { tabSelected === "GAME HISTORY" && <GameHistoryTab username={username} /> }
                { tabSelected === "FRIENDS" && <FriendsTab username={username}/> }
                { tabSelected === "STATS" && <StatsTab playerData={playerData} /> }
            </div>
        </div>)

    )

}
