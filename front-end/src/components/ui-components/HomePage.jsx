import { useState, useEffect } from "react";
import axios  from "axios";
import { useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking from "../../WebSocket/matchMaking";



export default function HomePage(props){
    const [data, setData] = useState(null)
    const nav = useNavigate();

    const {Websocket, connect} = useWebsocket();

    useEffect (() => {const login = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8080/",
          {
            withCredentials: true,
          }
        );

        console.log("Status:", response.status);
        console.log(response.data);
        setData(response.data);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        //   if (!refreshToken())
            nav("/login")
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
        </div>
    );
}