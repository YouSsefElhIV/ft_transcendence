import { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { useNavigate, Navigate } from "react-router-dom";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
<<<<<<< HEAD
import { useNavigate } from "react-router-dom";
import TopBar from "../admin-dashboard/TopBar";
import Footer from "../admin-dashboard/Footer";
=======
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking from "../../WebSocket/matchMaking";
import { toast } from "sonner";
>>>>>>> main



export default function HomePage(){
    const [data, setData] = useState(null)
    const { setAuthenticated } = useContext(AuthContext)
    const nav = useNavigate()


  const logout = async () => {
    try {
      const response = await api.post("/logout")
      console.log(response.status)
      console.log(response.data)
      setAuthenticated(false)
    } catch (e) {
      if (axios.isAxiosError()) {
        console.log("Axios error: " + e)
      } else {
        console.log("another: " + e)
      }
    }
  }

<<<<<<< HEAD
=======
  const { Websocket, connect } = useWebsocket();
>>>>>>> main

  /*
  * For notification System 
  */

  // useEffect(() => {
  //   if (!connect)
  //     return;
  //   const sub = Websocket.subscribe("/private/topic/notification", (msg) => {
  //     // console.log(JSON.parse(msg.body));
  //     const body = JSON.parse(msg.body);
  //     if (body.type === "match") {
  //       toast(body.user + " send you a challeng !", {
  //         position: "top-center", action: {
  //           label: "Accept",
  //           onClick: () => { console.log("Toaser work with Accept !!!!!") }
  //         },
  //         cancel: {
  //           label: "Cancel",
  //           onClick: () => {
  //             Websocket.publish("/app/notification", {
  //               type: "reject",
  //               user: body.user,
  //               gameType: body.gameType
  //             })
  //           }
  //         }
  //       });
  //     }
  //     else if (body.type === "reject") {
  //       toast.error(body.user + " refuse the Challenge");
  //     }
  //   });

  //   return () => { sub.unsubscribe() }
  // }, [connect])




  useEffect(() => {
    const login = async () => {
      console.log("----HOME RESPONSE---")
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
    login();
  }, [])

<<<<<<< HEAD
      return (
        <div className="h-screen w-full flex items-center flex-col">

            {data}
            <GoldenButton placeholder="logout" onClick={ () => logout() }></GoldenButton>

        </div>
    );
=======
  return (
    <div className="bg-red-800 text-[50px] font-bold text-[#ffffff]">
      {data}
      <button onClick={() => { matchMicking(Websocket, connect, nav, "rapid") }}>Start RAPID</button>
      <button onClick={() => { matchMicking(Websocket, connect, nav, "blitz") }}>Start BLITZ</button>
      <button onClick={() => { matchMicking(Websocket, connect, nav, "bullet") }}>Start BULLET</button>
      <GoldenButton placeholder="logout" onClick={ () => logout() }></GoldenButton>
    </div>
  );
>>>>>>> main
}