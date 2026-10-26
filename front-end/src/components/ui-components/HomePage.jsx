import React, { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { useNavigate, Navigate, Link } from "react-router-dom";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
import Footer from "../admin-dashboard/Footer";
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking, { cancelMatchmaking, joinMatchmaking } from "../../WebSocket/matchMaking";
import { toast } from "sonner";
import { Flame, Gamepad2, Handshake, LandPlot, Play, Settings, Timer, Trophy, User, UserRoundPlus, X, Zap } from "lucide-react";
import Board, { RandomBoard } from "../gameComponents/board/board";
import { Chessboard } from "react-chessboard";
import { boardOptions } from "../gameComponents/board/boardOptions";
import Players from "../gameComponents/players";
import { isTrue } from "../../store/gameSettingStore";
import { addPlayedGames, setOnlineUsers, setUserStore, useUserStore } from "../../store/userStore";

export default function HomePage() {
  const [data, setData] = useState(null)
  const { setAuthenticated } = useContext(AuthContext)
  const { Websocket, connect } = useWebsocket();
  const [bullet, setBullet] = useState(false);
  const [blitz, setBlitz] = useState(false);
  const [rapid, setRapid] = useState(false);
  const { username, rapidElo, blitzElo, bulletElo, totalGames } = useUserStore();
  const randomGames = useUserStore((state) => state.playedGames);
  const online = useUserStore((state) => state.online);

  function startGame(type) {
    if (type === "bullet") {
      if (isTrue(bullet)) {
        if (cancelMatchmaking(Websocket, connect, "bullet")) {
          setBullet(false)
        }
      }
      else {
        if (isTrue(rapid) || isTrue(blitz)) {
          toast.info("You con't subscribe in to game at the same time");
          return;
        }
        if (joinMatchmaking(Websocket, connect, "bullet")) {
          setBullet(true);
        }
      }
    } else if (type === "blitz") {
      if (isTrue(blitz)) {
        if (cancelMatchmaking(Websocket, connect, type)) {
          setBlitz(false)
        }
      }
      else {
        if (isTrue(bullet) || isTrue(rapid)) {
          toast.info("You con't subscribe in to game at the same time");
          return;
        }
        if (joinMatchmaking(Websocket, connect, type)) {
          setBlitz(true);
        }
      }
    } else if (type === "rapid") {
      if (isTrue(rapid)) {
        if (cancelMatchmaking(Websocket, connect, type)) {
          setRapid(false)
        }
      }
      else {
        if (isTrue(bullet) || isTrue(blitz)) {
          toast.info("You con't subscribe in to game at the same time");
          return;
        }
        if (joinMatchmaking(Websocket, connect, type)) {
          setRapid(true);
        }
      }
    }
  }

  useEffect(() => {
    const login = async () => {
      console.log("----HOME RESPONSE---")
      try {
        const response = await api.get("/api/v1/user");

        // setData(response?.data);
        const data = response?.data;
        const userData = {
          username: data?.username,
          image: data?.image,
          rapidElo: Math.round(Number(data?.rapid)),
          blitzElo: Math.round(Number(data?.blitz)),
          bulletElo: Math.round(Number(data?.bullet)),
          totalGames: Number(data?.totalGames),
          online: Number(data?.online)
        }
        if (data?.matchMaking === "bullet")
          setBullet(true);
        else if (data?.matchMaking === "rapid")
          setRapid(true);
        else if (data?.matchMaking === "blitz")
          setBlitz(true);

        setUserStore(userData);
        // addPlayedGames(data?.playedGames);
        setUserStore({
          ...userData,
          playedGames: data?.playedGames ?? []
        })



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

  const validGames = randomGames.filter((e) => e?.id && e?.type).slice(0, 4);
  const skeletonCount = 4 - validGames.length;

  const OnlineUsers = () => {
    useEffect(() => {
      if (!connect)
        return;
      const sub = Websocket.subscribe("/topic/online", (msg) => {
        const body = JSON.parse(msg.body);
        setOnlineUsers(Number(body.count));
      });

      return () => { sub.unsubscribe() }
    }, [connect])
    return (
      <>
        <div className="hidden md:flex items-center gap-5 bg-[#FFC300] hover:bg-[#FFD640] text-black font-bold py-3 px-5 rounded-full
        transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,195,0,0.4)] w-full md:w-auto justify-between">
          {/* <div className="flex"> */}
            <User className="w-5 h-5" />
            {online > 999 ? online + "k" : online}
          {/* </div> */}
          {/* <div className=" size-3 relative flex justify-center items-center">
            <span className=" rounded-full bg-success_text animate-ping size-4 absolute"></span>
            <span className=" rounded-full bg-success_text size-3 absolute"></span>
          </div> */}
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col lg:flex-row">
      <div className="min-h-screen w-full bg-gray-950/85 backdrop-blur-[10px] p-4 md:p-6 lg:p-10 flex flex-col lg:flex-row gap-6 lg:gap-8">
        <div className="w-full flex flex-col gap-6 md:gap-8">

          <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6 relative z-10">
              <div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-1 md:mb-2 break-all">
                  Welcome Back, <span className="text-[#FFC300]">Mr. {username}</span>
                </h1>
                <p className="text-gray-400 text-sm md:text-base">Ready for your next match?</p>
              </div>
              {/* <button
                className="flex items-center gap-2 bg-[#FFC300] hover:bg-[#FFD640] text-black font-bold py-3 px-8 rounded-full transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,195,0,0.4)] w-full md:w-auto justify-center"
                onClick={() => startGame("rapid")}
              >
                {
                  rapid ? <>
                    <X className="w-5 h-5" />
                    Cancel
                  </> : <>
                    <Play className="w-5 h-5 fill-black" />
                    Play Now
                  </>
                }
              </button> */}
              <OnlineUsers />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 relative z-10">
              <StatCard icon={<Gamepad2 />} label="Total Games" value={totalGames} color="text-blue-400" bg="bg-blue-400/10" />
              <StatCard icon={<Flame />} label="Bullet" value={bulletElo} color="text-red-400" bg="bg-red-400/10" />
              <StatCard icon={<Zap />} label="Blitz" value={blitzElo} color="text-yellow-400" bg="bg-yellow-400/10" />
              <StatCard icon={<Timer />} label="Rapid" value={rapidElo} color="text-green-400" bg="bg-green-400/10" />
            </div>
          </div>

          <div className="w-full">
            <div className="flex justify-between items-center mb-3 md:mb-4 px-1 md:px-2">
              <h2 className="text-xl md:text-2xl font-bold text-white">Quick Pairing</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 px-1 md:px-2">
              <GameModeCard
                title="Bullet"
                time="1 min"
                icon={!bullet ? <Flame className="w-6 h-6 md:w-8 md:h-8" /> : <X className="w-6 h-6 md:w-8 md:h-8" />}
                onClick={() => startGame("bullet")}
                hoverColor="hover:border-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]"
                iconColor="text-red-500"
              />
              <GameModeCard
                title="Blitz"
                time="3 min"
                icon={!blitz ? <Zap className="w-6 h-6 md:w-8 md:h-8" /> : <X className="w-6 h-6 md:w-8 md:h-8" />}
                onClick={() => startGame("blitz")}
                hoverColor="hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.2)]"
                iconColor="text-yellow-500"
              />
              <GameModeCard
                title="Rapid"
                time="10 min"
                icon={!rapid ? <Timer className="w-6 h-6 md:w-8 md:h-8" /> : <X className="w-6 h-6 md:w-8 md:h-8" />}
                onClick={() => startGame("rapid")}
                hoverColor="hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]"
                iconColor="text-green-500"
              />
              <GameModeCard
                title="Custom"
                time="Any time"
                icon={<Settings className="w-6 h-6 md:w-8 md:h-8" />}
                onClick={() => console.log("Open custom lobby")}
                hoverColor="hover:border-[#FFC300] hover:shadow-[0_0_20px_rgba(255,195,0,0.2)]"
                iconColor="text-[#FFC300]"
              />
            </div>
          </div>

          <div className="w-full hidden lg:flex flex-col gap-4 rounded-lg">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-white">Live Games</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
              {
                validGames.map((game) => {
                  return <LastThreeGames key={game.id} gameId={game.id} gameType={game.type} />
                })
              }
              {
                Array.from({ length: skeletonCount }, (v, i) => {
                  return <LastThreeGames key={`skeleton-${i}`} />
                })
              }
            </div>
          </div>

          <div className="w-full border border-[#24335c] bg-gray-900/40 p-4 md:p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-3 md:mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-white">Tandem 2v2 Battle Arena</h2>
            </div>
            <p className="text-gray-300 text-sm md:text-base leading-relaxed">
              Team up on dual synchronized boards. Captured enemy pieces immediately transfer
              into your teammate's reserve pool ready for reserve drop deployment.
              Coordinate defenses, trigger drop attacks, and checkmate simultaneously.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function LastThreeGames({ gameType, gameId }) {
  if (gameId && gameType) {
    return (
      <Link className="flex w-[75%] aspect-square hover:opacity-50 duration-300 hover:shadow-2xl rounded-lg overflow-hidden" to={`/game/${gameType}/${gameId}`}>
        <div className="border-[1px] border-gray-500 w-full h-full bg-gray-900/50 flex items-center justify-center">
          <RandomBoard id={gameId} type={gameType} />
        </div>
      </Link>
    )
  }
  else {
    return (
      <div className="flex w-[75%] aspect-square hover:opacity-50 duration-300 hover:shadow-2xl rounded-lg overflow-hidden">
        <div className="border-[1px] border-gray-500 w-full h-full bg-gray-900/50 flex items-center justify-center">
          <RandomBoard id={gameId} type={gameType} />
        </div>
      </div>
    )
  }
}

function StatCard({ icon, label, value, color, bg }) {
  return (
    <div className="bg-gray-950/50 border border-gray-800 rounded-xl md:rounded-2xl p-3 md:p-4 flex flex-col xl:flex-row items-center xl:items-start text-center xl:text-left gap-2 xl:gap-4 hover:border-gray-700 transition-colors">
      <div className={`p-2 md:p-3 rounded-xl ${bg} ${color}`}>
        {React.cloneElement(icon, { className: "w-5 h-5 md:w-6 md:h-6" })}
      </div>
      <div>
        <p className="text-[10px] md:text-xs lg:text-sm text-gray-400 font-medium whitespace-nowrap">{label}</p>
        <p className="text-base md:text-lg lg:text-xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}

function GameModeCard({ title, time, icon, onClick, hoverColor, iconColor }) {
  return (
    <button
      onClick={onClick}
      className={`group bg-gray-900/60 border border-gray-800 gap-2 md:gap-3 rounded-xl lg:rounded-3xl p-3 md:p-4 lg:p-6 flex flex-col justify-center items-center transition-all duration-300 ${hoverColor}`}
    >
      <div className={`p-2 md:p-3 lg:p-4 rounded-full bg-gray-800/50 group-hover:scale-110 transition-transform duration-300 ${iconColor}`}>
        {icon}
      </div>
      <div className="text-center">
        <h3 className="font-bold text-white text-sm md:text-base lg:text-lg">{title}</h3>
        <p className="text-xs md:text-sm text-gray-400 font-medium">{time}</p>
      </div>
    </button>
  );
}