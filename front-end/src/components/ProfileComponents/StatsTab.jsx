import { ActivityIcon, ChartNoAxesCombined } from "lucide-react";
import { CartesianGrid, LineChart, BarChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar } from "recharts";
import DivLabel from "./DivLabel";

export default function StatsTab ( { playerData }){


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

    const results = [
        { type: "results", wins: playerData.win, lost: playerData.lost, draws: playerData.draw }
    ]


    const elo = [
        { type: "elo", rapid: playerData.rapidElo, blitz: playerData.blitzElo, bullet: playerData.bulletElo }
    ]
    return (<>
        <div className="gap-2 flex flex-col">

            {/*  this is the first div, same as the one in the overview  */}
            <div className="flex flex-col bg-primary w-full h-[220px] border-[1px] border-border_color p-3">
                <DivLabel title="Rating Progression" icon={ActivityIcon} steSelectedTab={null} viewAll="false" />
                <div className="w-full pr-4 h-[200px]">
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

            {/*  this is the second div, its a pie chart for the wins, lost and draws ++   */}
            <div className="flex flex-col sm:flex-row gap-2">
                {/* this is the first, the pie chart */}
                <div className="flex flex-col bg-primary w-full h-[220px] border-[1px] border-border_color p-3">
                    <DivLabel title="Game results" icon={ActivityIcon} steSelectedTab={null} viewAll="false" />
                    <div className="w-full pr-4 h-[200px]">
                        <ResponsiveContainer width="100%" height="100%" >
                            <BarChart data={results} barGap={40} >
                                <Tooltip cursor={false} labelFormatter={ (label) => `Game results`}
                                    contentStyle={{ backgroundColor: "#10182B", border: "1px solid #302e55", borderRadius: "8px", color: "#F5F5F5", padding: "10px", fontSize:"10px"}}
                                    labelStyle={{color: "#B8C0CC", marginBottom: "5px", fontSize:"10px"}}
                                    itemStyle={{ fontSize:"10px"}}/>
                                <Bar dataKey="wins"  fill="#146B2E" barSize={35}  radius={[2, 2, 0, 0]} />
                                <Bar dataKey="lost" fill="#750000" barSize={35}  radius={[2, 2, 0, 0]} />
                                <Bar dataKey="draws" fill="#262925" barSize={35}  radius={[2, 2, 0, 0]} />
                                <CartesianGrid strokeOpacity={0.16} />
                                <XAxis dataKey="type" tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
                                <YAxis domain={[0, 'auto']} tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* this is the sec, its the chart for the elos */}
                <div className="flex flex-col bg-primary w-full h-[220px] border-[1px] border-border_color p-3">
                    <DivLabel title="Rating Progression" icon={ActivityIcon} steSelectedTab={null} viewAll="false" />
                    <div className="w-full pr-4 h-[200px]">
                        <ResponsiveContainer width="100%" height="100%" >
                            <BarChart data={elo} barGap={40} >
                                <Tooltip cursor={false} labelFormatter={ (label) => `Rating Progression`}
                                    contentStyle={{ backgroundColor: "#10182B", border: "1px solid #302e55", borderRadius: "8px", color: "#F5F5F5", padding: "10px", fontSize:"10px"}}
                                    labelStyle={{color: "#B8C0CC", marginBottom: "5px", fontSize:"10px"}}
                                    itemStyle={{ fontSize:"10px"}}/>
                                <Bar dataKey="rapid"  fill="#30D158" barSize={35}  radius={[2, 2, 0, 0]} />
                                <Bar dataKey="blitz" fill="#c5b500" barSize={35}  radius={[2, 2, 0, 0]} />
                                <Bar dataKey="bullet" fill="#fb923c" barSize={35}  radius={[2, 2, 0, 0]} />
                                <CartesianGrid strokeOpacity={0.16} />
                                <XAxis dataKey="type" tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
                                <YAxis domain={[0, 'auto']} tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

        </div>
    </>)
}