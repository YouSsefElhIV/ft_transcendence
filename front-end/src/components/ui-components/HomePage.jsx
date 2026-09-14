import { useState, useEffect, useRef, useContext } from "react";
import axios  from "axios";
import { useNavigate, Navigate } from "react-router-dom";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
import { useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking from "../../WebSocket/matchMaking";



export default function HomePage(){
    const [data, setData] = useState(null)
    const nav = useNavigate();
    const { setAuthenticated } = useContext(AuthContext)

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
      console.log("----HOME RESPONSE---")
      try {
        const response = await api.get("/");

        console.log("Status:", response?.status);
        console.log(response?.data);
        setData(response?.data);

      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        } else {
          console.error(err);

        }
      }
      console.log("----END OF HOME RESPONSE----")
    };
    login(); } , [])

      return (
        <div className="bg-red-800 text-[50px] font-bold text-[#ffffff]">
            {data}
            <button onClick={() => {matchMicking(Websocket, connect, nav)}}>Start Game</button>
        </div>
    );
}