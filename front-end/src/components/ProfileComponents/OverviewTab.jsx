import { BarChart3, ChartNoAxesCombined, Swords, Trophy, Users } from "lucide-react";
import DivLabel from "./DivLabel";
import Elos from "./Elos";
import OneFriend from "./OneFriend";
import OneGameHistory from "./OneGameHistory";
import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";



export default function OverviewTab( { setTabSelected, playerData } ){

    const data = Array.from(
        { length: Math.max(
            playerData.rapidGames.length,
            playerData.blitzGames.length,
            playerData.bulletGames.length
        ) },
        (currElement, i) => ({
            number: i + 1,
            rapid: playerData.rapidGames[i]?.opponentElo ?? null,
            blitz: playerData.blitzGames[i]?.opponentElo ?? null,
            bullet: playerData.bulletGames[i]?.opponentElo ?? null
        })
    );

    return (
                <div className="flex gap-3 flex-col">
                    <div className="flex flex-col min-h-[170px] bg-primary rounded-md border-[1px] border-border_color pb-2">
                        
                        <DivLabel title="Stats" icon={BarChart3} setTabSelected={setTabSelected} viewAll="true"  />

                        {/* this is the div that group the 5 divs and the graph */}
                        <div className="flex flex-1 sm:flex-row flex-col gap-2">
                            {/* this is the 5 info divs section */}
                            <div className="flex flex-row justify-center items-center">
                                
                                <div className="flex justify-between flex-col p-3 gap-1">
                                    <div className="text-text_primary flex items-center justify-between min-w-[100px] rounded-sm px-2 py-1 border-[1px] border-border_color">
                                        <label className="font-medium  text-[10px]"> { playerData.totalGamesPlayed === 0 ? "-" : playerData.totalGamesPlayed } </label>
                                        <label className="font-light text-[8px] opacity-50">Games played</label>
                                    </div>
                                    <div className="text-text_primary flex items-center justify-between min-w-[100px] rounded-sm px-2 py-1 border-[1px] border-border_color">
                                        <label className="font-medium  text-[10px]"> { Math.max( playerData.rapidElo, playerData.blitzElo, playerData.bulletElo ) === 0 ? "-" : Math.max( playerData.rapidElo, playerData.blitzElo, playerData.bulletElo ) } </label>
                                        <label className="font-light text-[8px] opacity-50">Highest rating</label>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 items-center justify-center">
                                    <div className="text-text_primary flex items-center justify-between min-w-[100px] rounded-sm px-2 py-1 border-[1px] border-border_color">
                                        <label className="font-medium  text-[10px] text-success_text"> { playerData.totalGamesPlayed === 0 ? "0" : Math.ceil(playerData.win/playerData.totalGamesPlayed * 100)  }% </label>
                                        <label className="font-light text-[8px] opacity-50">Win Rate</label>
                                    </div>
                                    <div className="text-[8px] text-text_primary flex items-center justify-between min-w-[100px] rounded-sm px-2 py-1  border-[1px] border-border_color">
                                        <label className="font-medium  text-[10px] text-error_text">{ playerData.totalGamesPlayed === 0 ? "0" : Math.floor(playerData.lost/playerData.totalGamesPlayed * 100)  }% </label>
                                        <label className="font-light text-[8px] opacity-50">Lose Rate</label>
                                    </div>
                                    <div className="text-[8px] text-text_primary flex items-center justify-between min-w-[100px] rounded-sm px-2 py-1  border-[1px] border-border_color">
                                        <label className="font-medium  text-[10px] text-gray-600">{ playerData.totalGamesPlayed === 0 ? "0" : playerData.games === null ? "0" : Math.floor(playerData.draw/playerData.totalGamesPlayed * 100)  }% </label>
                                        <label className="font-light text-[8px] opacity-50">Draw Rate</label>
                                    </div>
                                </div>
                            </div>
                            {/* this is the graph section */}
    
                            <div className="w-full pr-4 sm:h-auto h-[200px]">
                            {
                                data.length === 0 ?
                                    <div className="h-full flex flex-col items-center justify-center gap-2">
                                        <ChartNoAxesCombined size={32} className="text-[#997E25]" />
                                        <p className="text-sm text-text_primary">
                                            No rating history yet
                                        </p>
                                        <p className="text-[10px] text-text_secondary text-center max-w-[220px]">
                                            Play your first game to start tracking your rating progression.
                                        </p>
                                    </div>
                                    :
                                    <ResponsiveContainer width="100%" height="100%" >
                                        <LineChart data={data}>
                                            <Line strokeDasharray="1" type="monotone" dataKey="rapid" strokeWidth={1} stroke="#30D158" fillOpacity={ 0.25 } fill="#133101" />
                                            <Line strokeDasharray="1" type="monotone" dataKey="blitz" strokeWidth={1} stroke="#c5b500" fillOpacity={ 0.25 } fill="#c5b500" />
                                            <Line strokeDasharray="1" type="monotone" dataKey="bullet" strokeWidth={1} stroke="#fb923c" fillOpacity={ 0.25 } fill="#fb923c" />
                                            <CartesianGrid strokeOpacity={0.16} vertical={false} />
                                            <XAxis dataKey="number" tick={{ fill: "#777690", fontSize: 9 }} />
                                            <YAxis domain={['auto', 'auto']} tick={{ fill: "#777690", fontSize: 9 }} />
                                            <Tooltip labelFormatter={ (label) => `Game ${label}`}
                                                contentStyle={{ backgroundColor: "#10182B", border: "1px solid #302e55", borderRadius: "8px", color: "#F5F5F5", padding: "10px", fontSize:"10px"}}
                                                labelStyle={{color: "#B8C0CC", marginBottom: "5px", fontSize:"10px"}}
                                                itemStyle={{ fontSize:"10px"}}/>
                                        </LineChart>
                                    </ResponsiveContainer>
                            }
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.8fr_0.8fr_0.8fr]">
                        <div className="bg-primary border-[1px] border-border_color rounded-md">
                            <DivLabel title="Game history" icon={Swords} setTabSelected={setTabSelected} viewAll="true" />
                                <div className="grid grid-cols-[minmax(0,1.55fr)_0.65fr_0.65fr_0.9fr] text-text_secondary px-4 pb-2 text-[8px] border-b-[1px] border-border_color">
                                    <span>Opponent</span>
                                    <span>Result</span>
                                    <span>Type</span>
                                    <span>Date</span>
                                </div>
                                {/* <span className="text-[8px] flex items-center justify-center p-4 text-text_primary opacity-50"> No games yet </span> */}
                                {
                                    playerData.totalGamesPlayed === 0
                                    ? <label className="p-4 text-text_secondary opacity-50 text-center flex items-center justify-center h-full text-[9px]">No games yet</label>
                                    : playerData.games.slice(0,4).map( (game) =>
                                            <OneGameHistory username={ game.opponentUsername }
                                                userImage={ game.opponentImage }
                                                result={ game.results === 'draw' ? "DRAW"
                                                    : ( (game.opponentColor === 'white' && game.results === 'white win') || (game.opponentColor === 'black' && game.results === 'black win') )
                                                    ? "LOST" : "WIN"
                                                 }
                                                date={game.timestamp.split('T')[0]} type={ game.gameType } key={game.game_id} />)
                                }

                        </div>
                        <div className="bg-primary border-[1px] border-border_color rounded-md">
                            <DivLabel title="Friends" icon={Users} setTabSelected={setTabSelected} viewAll="true" />
                            {
                                playerData.totalFriends === 0
                                ? <span className="text-[8px] flex items-center justify-center p-4 border-t-[1px] border-border_color text-text_primary opacity-50"> No friends yet </span>
                                : playerData.friends.map( (friend) => {
                                    return <OneFriend username={friend.username} image={friend.image} elo={friend.elo} key={friend.username}/>
                                })
                            }

                        </div>

                        <div className="bg-primary border-[1px] border-border_color rounded-md">

                            <DivLabel title="Elo Ratings" icon={Trophy} setTabSelected={setTabSelected} viewAll="false" />

                            <Elos type="Rapid" elo={playerData.rapidElo === null ? "-" : playerData.rapidElo} />
                            <Elos type="Blitz" elo={playerData.blitzElo === null ? "-" : playerData.blitzElo} />
                            <Elos type="Bullet" elo={playerData.bulletElo === null ? "-" : playerData.bulletElo} />
                        
                        </div>
                    </div>

                </div>
    )
}