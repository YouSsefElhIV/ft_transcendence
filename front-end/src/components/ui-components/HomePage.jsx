import { useState, useEffect } from "react";
import axios  from "axios";
import { useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";


export default function HomePage(props){
    const [data, setData] = useState(null)
    const nav = useNavigate();
    
    // const refreshToken = async () => {
    //   try {
    //     const response = await axios.post(
    //       "http://localhost:8080/login",
    //       {
    //         withCredentials: true,
    //       }
    //     );

    //     console.log("Status:", response.status);
    //     console.log(response.data);
    //     setData(response.data);
    //   } catch (err) {
    //     if (axios.isAxiosError(err)) {
    //       console.error("Status:", err.response?.status);
    //       console.error("Response:", err.response?.data);
    //     } else {
    //       console.error(err);
    //     }
    //   }
    // };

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

    function matchMicking() {
      const client = new Client({brokerURL : "ws://localhost:8080/ws",
        reconnectDelay: 10000,
    
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
      })

      client.onConnect = () => {
        client.subscribe("/user/queue/matchmaking", (match) => {

          console.log("reseved ==> " + match.body);// I need to convert it to json

          const body = JSON.parse(match.body);

          console.log(body.id);

          if (body.status == "FOUND")
            nav(`/game/${body.id}`);

        });
        client.publish({
          destination: "/app/matchmaking/join",
          body: ""
        })
      };
      client.activate();
    }
    
    return (
        <div className="bg-red-800 text-[50px] font-bold text-[#ffffff]">
            {data}
            <button onClick={matchMicking}>Start Game</button>
        </div>
    );
}