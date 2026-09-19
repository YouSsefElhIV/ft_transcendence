import { useState, useEffect, useRef, useContext } from "react";
import axios  from "axios";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking from "../../WebSocket/matchMaking";
import { useNavigate } from "react-router-dom";



export default function HomePage(){
    const [data, setData] = useState(null)
    const { setAuthenticated } = useContext(AuthContext)
    const nav = useNavigate()


    const logout = async () => {
      try{
        const response = await api.post("/logout")
        console.log(response.status)
        console.log(response.data)
        setAuthenticated(false)
      }catch(e){
        if (axios.isAxiosError()){
          console.log("Axios error: " + e)
        }else{
          console.log("another: " + e)
        }
      }
    }

    const {Websocket, connect} = useWebsocket();

    useEffect (() => { const login = async () => {
      try {
        const response = await api.get("/");

        setData(response?.data);

      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        } else {
          console.error(err);

        }
      }
    };
    login(); } , [])

      return (
        <div className="bg-red-800 text-[50px] font-bold text-[#ffffff]">
            {data}
            <button onClick={() => {matchMicking(Websocket, connect, nav)}}>Start Game</button>
            <GoldenButton placeholder="logout" onClick={ () => logout() }></GoldenButton>
        </div>
    );
}