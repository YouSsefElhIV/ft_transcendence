import { Search, Bell, AwardIcon } from "lucide-react";
import ProfileImage from "../../assets/images/winner.png"
import { AuthContext } from "../../App";
import { useWebsocket } from "../../WebSocket/websocketContext";
import { useContext, useState } from "react";
import axios from "axios";
import api from "../AuthComponents/axiosInstance";
import { useNavigate } from "react-router-dom";


export default function TopRight(){
    const { Websocket, connect } = useWebsocket();
    const { setAuthenticated, username } = useContext(AuthContext)
    const [ show, setShow ] = useState(false)
    const nav = useNavigate()


const logout = async () => {
    try {
      const response = await api.post("/logout")
      console.log(response.status)
      setAuthenticated(false)
      Websocket.disconnect();
      
    } catch (e) {
      if (axios.isAxiosError()) {
        console.log("Axios error: " + e)
      } else {
        console.log("another: " + e)
      }
    }
  }


    return (
        <>
            <div className="lg:m-5 m-1 gap-2 flex items-center relative">
                <Search color='#F5F5F5'  className='w-[10px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} onClick={() => console.log("will show the search bar and hide the home leaderboad.. on the midlle")}/>
                <Bell color='#F5F5F5' className='w-[10px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} onClick={() => console.log("will slide a div with the notifications.")}/>
                <img className="w-6 h-6 md:w-7 md:h-7 lg:w-12 lg:h-12 rounded-full object-cover ring-2 ring-gray-500" src={ProfileImage} onClick={() => show === true ? setShow(false) : setShow(true)}/>
                { show === true && <div className="absolute top-full w-full bg-primary shadow-md shadow-black rounded-sm flex flex-col text-[clamp(10px,1vw,12px)]
                text-text_secondary p-2 gap-1">
                    <button className="text-left hover:opacity-50 hover:bg-white hover:text-black hover:rounded-sm lg:pl-2 pl-1 font-light" onClick={ () => nav(`/players/${username}`) }> profile </button>
                    <button className="text-left hover:opacity-50 hover:bg-white hover:text-black hover:rounded-sm lg:pl-2 pl-1 font-light" onClick={ () => console.log("going to /settings") }> settings </button>
                    <button className="text-left hover:opacity-50 hover:bg-white hover:text-black hover:rounded-sm lg:pl-2 pl-1 font-bold" onClick={ () => logout() }> logout </button>
                </div>}
            </div>  
        </>
    )
}
 