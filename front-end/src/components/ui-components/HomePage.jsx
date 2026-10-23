import { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { useNavigate, Navigate } from "react-router-dom";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
import Footer from "../admin-dashboard/Footer";
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking, { joinMatchmaking } from "../../WebSocket/matchMaking";
import { toast } from "sonner";



export default function HomePage(){
    const [data, setData] = useState(null)
    const { setAuthenticated } = useContext(AuthContext)
    const nav = useNavigate()
  const { Websocket, connect } = useWebsocket();






  useEffect(() => {
    const login = async () => {
      console.log("----HOME RESPONSE---")
      try {
        const response = await api.get("/");

        setData(response?.data);
        Websocket.activate();

      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        } else {
          console.error(err);

        }
      }
    };
    login();
  }, [])


    return (
      <div className="bg-red-800 h-screen text-[50px] font-bold text-[#ffffff]">
        <button onClick={() => { joinMatchmaking(Websocket, connect, "rapid") }}>Start RAPID</button>
        <button onClick={() => { joinMatchmaking(Websocket, connect, "blitz") }}>Start BLITZ</button>
        <button onClick={() => { joinMatchmaking(Websocket, connect, "bullet") }}>Start BULLET</button>
      </div>
  );
}