import React, { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { useNavigate, Navigate, Link } from "react-router-dom";
import GoldenButton from "./GoldenButton";
import api from '../AuthComponents/axiosInstance'
import { AuthContext } from "../../App";
import Footer from "../FooterComponents/Footer";
import { Client } from "@stomp/stompjs";
import { useWebsocket } from "../../WebSocket/websocketContext";
import matchMicking, { cancelMatchmaking, joinMatchmaking } from "../../WebSocket/matchMaking";
import { toast } from "sonner";
import { ArrowBigUp, ArrowBigUpDash, Award, ChevronRight, Flame, Gamepad2, Handshake, LandPlot, Medal, Play, Settings, SquareChevronUp, Timer, TrendingUp, Trophy, User, UserRoundPlus, X, Zap } from "lucide-react";
import Board, { RandomBoard } from "../gameComponents/board/board";
import { Chessboard } from "react-chessboard";
import { boardOptions } from "../gameComponents/board/boardOptions";
import Players from "../gameComponents/players";
import { isTrue } from "../../store/gameSettingStore";
import { addPlayedGames, setOnlineUsers, setUserStore, useUserStore } from "../../store/userStore";


function OnlineUsers() {

  const { Websocket, connect, session } = useWebsocket();
  const online = useUserStore((state) => state.online);

  useEffect(() => {
    if (!connect)
      return;
    const sub = Websocket.subscribe("/topic/online", (msg) => {
      const body = JSON.parse(msg.body);
      setOnlineUsers(Number(body.count));
    });

    return () => { sub.unsubscribe() }
  }, [connect, Websocket, session])
  return (
    <>
      <div className="hidden md:flex items-center gap-5 bg-[#FFC300] hover:bg-[#FFD640] text-black font-bold py-3 px-5 rounded-full
        transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,195,0,0.4)] w-full md:w-auto justify-between">
        {/* <div className="flex"> */}
        <User className="w-5 h-5" />
        {online > 999 ? online + "k" : online}
      </div>
    </>
  )
}

export default function HomePage() {
  const [data, setData] = useState(null)
  const { setAuthenticated } = useContext(AuthContext)
  const { Websocket, connect } = useWebsocket();
  const [bullet, setBullet] = useState(false);
  const [blitz, setBlitz] = useState(false);
  const [rapid, setRapid] = useState(false);
  const username = useUserStore((s) => s.username);
  const rapidElo = useUserStore((s) => s.rapidElo);
  const blitzElo = useUserStore((s) => s.blitzElo);
  const bulletElo = useUserStore((s) => s.bulletElo);
  const totalGames = useUserStore((s) => s.totalGames);
  const randomGames = useUserStore((s) => s.playedGames);
  const online = useUserStore((s) => s.online);
  const [type, setType] = useState("Top 5 Leaderboard");
  const [topRated, setTopRated] = useState([]);


  const [gametype, setGameType] = useState("bullet");
  const [minutes, setMinutes] = useState(60); // base time in secounds
  const [secound, setSecound] = useState(0); // addition time


  function startGame(type, baseTime, addTime) {

    if (type === "bullet") {
      if (isTrue(bullet)) {
        if (cancelMatchmaking(Websocket, connect, "bullet", baseTime, addTime)) {
          setBullet(false)
          setType("Top 5 Leaderboard");
        }
      }
      else {
        if (isTrue(rapid) || isTrue(blitz)) {
          toast.info("You con't subscribe in to game at the same time");
          return;
        }
        if (joinMatchmaking(Websocket, connect, "bullet", baseTime, addTime)) {
          setBullet(true);
          setType("search");
        }
      }
    } else if (type === "blitz") {
      if (isTrue(blitz)) {
        if (cancelMatchmaking(Websocket, connect, type, baseTime, addTime)) {
          setBlitz(false)
          setType("Top 5 Leaderboard");
        }
      }
      else {
  
        if (isTrue(bullet) || isTrue(rapid)) {
          toast.info("You con't subscribe in to game at the same time");
          return;
        }
        if (joinMatchmaking(Websocket, connect, type, baseTime, addTime)) {
          setBlitz(true);
          setType("search");
        }
      }
    } else if (type === "rapid") {
      if (isTrue(rapid)) {
        if (cancelMatchmaking(Websocket, connect, type, baseTime, addTime)) {
          setRapid(false)
          setType("Top 5 Leaderboard");
        }
      }
      else {
        if (isTrue(bullet) || isTrue(blitz)) {
          toast.info("You con't subscribe in to game at the same time");
          return;
        }
        if (joinMatchmaking(Websocket, connect, type, baseTime, addTime)) {
          setRapid(true);
          setType("search");
        }
      }
    }
  }

  useEffect(() => {
    const login = async () => {
      try {
        const response = await api.get("/v1/user");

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
        const add = [];

        const d = data?.leader?.content.map((value, i) => {
          // { rank: 1, name: "Magnus Carlsen", title: "GM", rating: 2882 },
          const res = {
            // rank: i + 1,
            name: value.username,
            rating: Math.trunc((value.rapidElo + value.blitzElo + value.bulletElo) / 3)
          }
          add.push(res);
        })

        add.sort((a, b) => b.rating - a.rating);

        console.log(add);

        setTopRated(add)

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


  return (
    <div className="min-h-screen w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col lg:flex-row">
      <div className="min-h-full w-full bg-gray-950/85 backdrop-blur-[10px] p-4 md:p-6 lg:p-10 flex flex-col lg:flex-row gap-6 lg:gap-8">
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
                onClick={() => startGame("bullet", 60, 0)}
                hoverColor="hover:border-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]"
                iconColor="text-red-500"
              />
              <GameModeCard
                title="Blitz"
                time="3 min"
                icon={!blitz ? <Zap className="w-6 h-6 md:w-8 md:h-8" /> : <X className="w-6 h-6 md:w-8 md:h-8" />}
                onClick={() => startGame("blitz", 180, 0)}
                hoverColor="hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.2)]"
                iconColor="text-yellow-500"
              />
              <GameModeCard
                title="Rapid"
                time="10 min"
                icon={!rapid ? <Timer className="w-6 h-6 md:w-8 md:h-8" /> : <X className="w-6 h-6 md:w-8 md:h-8" />}
                onClick={() => startGame("rapid", 600, 0)}
                hoverColor="hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]"
                iconColor="text-green-500"
              />
              {type === "Top 5 Leaderboard" ?
                <GameModeCard
                  title="Custom"
                  time="Any time"
                  icon={<Settings className="w-6 h-6 md:w-8 md:h-8" />}
                  onClick={() => setType("Custom Game")}
                  hoverColor="hover:border-[#FFC300] hover:shadow-[0_0_20px_rgba(255,195,0,0.2)]"
                  iconColor="text-[#FFC300]"
                /> :
                <GameModeCard
                  title={type === "search" && !isTrue(bullet || rapid || blitz) ? "Cancel" : "Play"}
                  time=""
                  icon={type === "search" && !isTrue(bullet || rapid || blitz) ? <X className="w-6 h-6 md:w-8 md:h-8 fill-[#FFC300]" /> : <Play className="w-6 h-6 md:w-8 md:h-8 fill-[#FFC300]" />}
                  onClick={() => {
                    if (isTrue(bullet || rapid || blitz)) {
                      toast.error("Pls cancel your searching to make a custom game !");
                      return;
                    }
                    if (type === "search") {
                      setType("Custom Game");
                      cancelMatchmaking(Websocket, connect, gametype, minutes, secound)
                    } else if (type === "Custom Game") {
                      console.log(type);

                      joinMatchmaking(Websocket, connect, gametype, minutes, secound, type);
                      setType("search");
                    }
                  }}
                  hoverColor="hover:border-[#FFC300] hover:shadow-[0_0_20px_rgba(255,195,0,0.2)]"
                  iconColor="text-[#FFC300]"
                />
              }
            </div>
          </div>

          {/* Custom Games */}
          {
            <CostumGames mainType={type} setMainType={setType} topRated={topRated} setGameType={setGameType} setMinutes={setMinutes} setSecound={setSecound} gameType={gametype}
              minutes={minutes} secound={secound}/>
          }



          {/* Live Games */}
          <div className="w-full hidden lg:flex flex-col gap-4 rounded-lg">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-white">Live Games</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full place-items-center">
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
      className={`group bg-gray-900/60 border border-gray-800 gap-2 md:gap-3 rounded-xl lg:rounded-3xl p-3
        md:p-4 lg:p-6 flex flex-col justify-center items-center transition-all duration-300 ${hoverColor} `}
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


function CostumGames({ mainType, setMainType, topRated, gameType, setGameType, setMinutes, setSecound, minutes, secound}) {

  const { Websocket, connect } = useWebsocket();

  console.log("main type is => " + mainType);
  // console.log("game type is => " + type);
  // console.log("game in minuts is => " + minutes);
  // console.log("add time in secound is => " + secound);

  // useEffect(() => {
  //   if (mainType === "search") {
  //     joinMatchmaking(Websocket, connect, type, minutes, secound, type);
  //   }

  // }, [mainType])

  return (
    <div className={`w-full h-full bg-gray-950/80 border border-gray-800 rounded-xl
          md:rounded-2xl p-4 md:p-6 flex flex-col items-center xl:items-start text-center xl:text-left gap-4
          hover:border-gray-700 transition-all shadow-xl `}>
      {
        mainType === "Top 5 Leaderboard" ?
          <div className="flex w-full justify-between items-center pb-2 border-b border-gray-800/60 ">
            <h1 className="text-2xl font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Trophy className="w-5 h-5 text-amber-400" /> Top 5 Leaderboard
            </h1>
            <span className="text-xs font-mono text-gray-500">Global ELO</span>
          </div> :
          <div className="flex justify-between items-center w-full pb-2 border-b border-gray-800/50  ">
            <div className="text-2xl font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Settings className="w-6 h-6 text-amber-400" />
              <h2 className="text-2xl font-bold  tracking-wide">Custom Game</h2>
            </div>
            <ChevronRight className="hover:border hover:border-bright_golden hover:text-bright_golden h-8 w-8 transition-all duration-300 rounded-md"
              onClick={() => setMainType("Top 5 Leaderboard")} />
          </div>
      }
      {
        mainType === "Custom Game"
      }

      {
        mainType === "Top 5 Leaderboard" &&
        <div className="w-full flex flex-col gap-3 mt-2 ">
          <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              {topRated.map((player, rank) => (
                <div
                  key={rank + 1}
                  className="flex items-center justify-between p-2.5 bg-gray-950/50 border border-gray-800/80 rounded-lg hover:border-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 text-center text-xs font-bold font-mono ${rank + 1 === 1
                        ? "text-amber-400"
                        : rank + 1 === 2
                          ? "text-gray-300"
                          : rank + 1 === 3
                            ? "text-amber-600"
                            : "text-gray-500"
                        }`}
                    >
                      #{rank + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                        {
                          rank + 1 === 1 ?
                            <Trophy /> :
                            rank + 1 === 2 ?
                              <Medal className="text-gray-300" />
                              : rank + 1 === 3 ?
                                <Award className="text-amber-600" />
                                : <TrendingUp className="text-gray-500" />
                        }
                      </span>
                      <span className="text-xs md:text-sm font-medium text-gray-200">
                        {player.name}
                      </span>
                    </div>
                  </div>

                  {/* Rating */}
                  <span className="text-xs font-mono font-bold text-gray-400">
                    {player.rating}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      {
        mainType !== "Top 5 Leaderboard" &&

        <div className="w-full flex flex-col gap-6 mt-2 relative">
          <div className={`w-full h-full z-50 absolute items-center justify-center ${mainType === "search" ? "flex flex-col gap-4" : "hidden"}`}>
            <h1 className="text-6xl">Searching For Opponent ...</h1>
            <img src="/src/assets/images/logo.png" className="animate-bounce size-11 "></img>
          </div>
          <div className={`grid grid-cols-3 gap-2 md:gap-4 w-full ${mainType === "search" ? " opacity-35" : ""}`}>
            <GameModeCard
              title="Bullet"
              time=""
              icon={<Flame className="w-5 h-5 md:w-8 md:h-8" />}
              onClick={() => {
                setGameType("bullet")
                setMinutes(60);
                setSecound(0);
              }}
              hoverColor={gameType === "bullet" ? "border-b border-red-500 hover:border-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]" :
                "hover:border-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]"}
              iconColor={gameType === "bullet" ? "text-red-500" : "text-gray-500"}
            />
            <GameModeCard
              title="Blitz"
              time=""
              icon={<Zap className="w-5 h-5 md:w-8 md:h-8" />}
              onClick={() => {
                setGameType("blitz");
                setMinutes(180);
                setSecound(0);
              }}
              hoverColor={gameType === "blitz" ? "border-b border-yellow-500 hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.2)]" :
                "hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.2)]"
              }
              iconColor={gameType === "blitz" ? "text-yellow-500" : "text-gray-500"}
            />
            <GameModeCard
              title="Rapid"
              time=""
              icon={<Timer className="w-5 h-5 md:w-8 md:h-8" />}
              onClick={() => {
                setGameType("rapid");
                setMinutes(600);
                setSecound(0);
              }}
              hoverColor={gameType === "rapid" ? "border-b border-green-500 hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]" :
                "hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]"}
              iconColor={gameType === "rapid" ? "text-green-500" : "text-gray-500"}
            />
          </div>

          <div className={`w-full ${mainType === "search" ? " opacity-35" : ""}`}>
            <GetTime type={gameType} setMin={setMinutes} setSec={setSecound} min={minutes} sec={secound} />
          </div>
        </div>
      }
    </div>
  );
}

function GetTime({ type, setMin, setSec, min, sec }) {
  const [bulletMax, setBulletMax] = useState(() => Math.trunc((180 - 0.5 * 60) / 60));
  const [blitzMax, setBlitzMax] = useState(() => 10 - 3);
  const [rapidMax, setRapidMax] = useState(() => 25 - 10);

  const [bulletMinut, setBulletMinut] = useState(0.5);
  const [blitzMinut, setBlitzMinut] = useState(3);
  const [rapidMinut, setRapidMinut] = useState(10);

  const [bulletSec, setBulletSec] = useState(0);
  const [blitzSec, setBlitzSec] = useState(0);
  const [rapidSec, setRapidSec] = useState(0);

  const [stepsSec, setStepsSec] = useState(1);
  const [stepMin, setStepMin] = useState(1);

  function Stepts() {
    if (type === "bullet")
      return (
        <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
          <span>0.5</span>
          <span>1.0</span>
          <span>1.5</span>
          <span>2.0</span>
          <span>2.5</span>
        </div>
      );
    else if (type === "blitz") {
      return (
        <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
          <span>3</span>
          <span>4</span>
          <span>5</span>
          <span>6</span>
          <span>7</span>
          <span>8</span>
          <span>9</span>
        </div>
      );
    } else if (type === "rapid") {
      return (
        <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
          <span>10</span>
          <span>11</span>
          <span>12</span>
          <span>13</span>
          <span>14</span>
          <span>15</span>
          <span>16</span>
          <span>17</span>
          <span>18</span>
          <span>19</span>
          <span>20</span>
          <span>21</span>
          <span>22</span>
          <span>23</span>
          <span>24</span>
          <span>25</span>
        </div>
      );
    }
  }

  if (type === "rapid")
    return (
      <div className="w-full flex flex-col sm:flex-row justify-center items-center gap-4 md:gap-6">
        {/* range in Minutes */}
        <div className="w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
          <Stepts />
          <input type="range" min="10" max="25" step="1"
            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-green-500"
            onChange={(e) => {
              const value = Number(e.target.value);
              setMin(Number(value * 60));
              const max = Math.trunc(Number(25 - value));
              setRapidMax(Math.trunc(max));
              if (max <= 0)
                setSec(0);
            }}
            value={Number(min / 60)}
          />
          <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Minutes</p>
        </div>

        {/* Range in Seconds */}
        {rapidMax > 0 ?
          <div className="w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
            <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
              <span>0</span>
              <span>{rapidMax}</span>
            </div>
            <input type="range" min="0" max={rapidMax} step="1"
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-green-500"
              onChange={(e) => setSec(e.target.value)}
              value={Number(sec)}
            />
            <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Seconds</p>
          </div> :
          <div className="hover:cursor-not-allowed opacity-45 w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
            <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
              <span>0</span>
              <span>{rapidMax}</span>
            </div>
            <input type="range" min="0" max={rapidMax} step="1"
              className="hover:cursor-not-allowed w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-green-500"
              onChange={(e) => setSec(e.target.value)}
              value={Number(sec)}
            />
            <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Seconds</p>
          </div>
        }
      </div>
    );
  else if (type === "blitz")
    return (
      <div className="w-full flex flex-col sm:flex-row justify-center items-center gap-4 md:gap-6">
        {/* range in Minutes */}
        <div className="w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
          <Stepts />
          <input type="range" min="3" max="9" step="1"
            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            onChange={(e) => {
              const value = Number(e.target.value);
              setMin(Number(value * 60));
              const max = Number(10 - value);
              setBlitzMax(Math.trunc(max));
            }}
            value={Number(min / 60)}
          />
          <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Minutes</p>
        </div>

        {/* Range in Seconds */}
        <div className="w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
          <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
            <span>0</span>
            <span>{blitzMax}</span>
          </div>
          <input type="range" min="0" max={blitzMax} step={stepsSec}
            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            onChange={(e) => setSec(Number(e.target.value))}
            value={Number(sec)}
          />
          <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Seconds</p>
        </div>
      </div>
    );
  else if (type === "bullet") {
    return (
      <div className="w-full flex flex-col sm:flex-row justify-center items-center gap-4 md:gap-6">
        {/* range in Minutes */}
        <div className="w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
          <Stepts />
          <input type="range" min="0.5" max="2.5" step="0.5"
            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-red-500"
            onChange={(e) => {
              const value = Number(e.target.value);
              setMin(Number(value * 60));
              const max = Math.trunc(Number(180 - Number(value * 60)) / 60);
              setBulletMax(max);
              if (max <= 0)
                setSec(0);
            }}
            value={Number(min / 60)}
          />
          <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Minutes</p>
        </div>

        {/* Range in Seconds */}
        {bulletMax > 0 ?
          <div className="w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
            <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
              <span>0</span>
              <span>{bulletMax}</span>
            </div>
            <input type="range" min="0" max={bulletMax} step={stepsSec}
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-red-500"
              onChange={(e) => setSec(Number(e.target.value))}
              value={Number(sec)}
            />
            <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Seconds</p>
          </div>
          :
          <div className=" hover:cursor-not-allowed opacity-45 w-full flex flex-col justify-center items-center bg-gray-900/60 border border-gray-800 p-4 md:p-5 rounded-xl hover:border-gray-700 transition-all">
            <div className="w-full flex justify-between text-[10px] md:text-xs font-mono text-gray-500 px-1 mb-2">
              <span>0</span>
              <span>{bulletMax}</span>
            </div>
            <input type="range" min="0" max={bulletMax} step={stepsSec}
              className="hover:cursor-not-allowed w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-red-500"
              onChange={(e) => setSec(e.target.value)}
              value={Number(sec)}
            />
            <p className="mt-3 text-xs md:text-sm font-semibold text-gray-400 tracking-wider uppercase">Seconds</p>
          </div>
        }
      </div>
    );
  }
}


