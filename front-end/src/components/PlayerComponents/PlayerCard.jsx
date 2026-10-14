import { useGameStore } from "../../store/gameStore";
import { format } from "../gameComponents/players";
import PlayerImage from "./PlayerImage";


function renderRatingChange(player, winner, rating) {

    if (rating === false)
        return;



    if (!winner) {
        if (Number(player.draw) > 0)
            return <>
                <p className="font-mono text-sm">{Number(player.elo) + Number(player.draw)}</p>
                <p className="text-bright_golden text-sm font-mono pl-1">▲ +{player.draw}</p>
            </>
        else if (Number(player.draw) < 0)
            return <>
                <p className="font-mono text-sm">{Number(player.elo) + Number(player.draw)}</p>
                <p className="text-error_text text-sm font-mono pl-1">▼ {player.draw}</p>
            </>;
        return <>
            <p className="font-mono text-sm">{player.elo}</p>
            <p className="text-bright_golden text-sm font-mono pl-1">+0</p>
        </>;
    }

    if (player.username === winner) {
        return <>
            <p className="font-mono text-sm">{Number(player.elo) + Number(player.win)}</p>
            <p className="text-bright_golden text-sm font-mono pl-1">▲ +{player.win}</p>
        </>;
    }


    return <>
        <p className="font-mono text-sm">{Number(player.elo) + Number(player.los)}</p>
        <p className="text-error_text text-sm font-mono pl-1">▼ {player.los}</p>
    </>;
};

export default function PlayerCard({ Player, time, rating }) {

    const winner = useGameStore(state => state.winner);
    const gameStatus = useGameStore(state => state.status);

    console.log(gameStatus);


    return <>
        <div className="bg-hover_border rounded-md md:w-full">
            <div className="flex justify-between items-center ">
                <div className="flex p-3 gap-2 justify-center items-center">
                    <PlayerImage playerdata={Player} size={true} />
                    <div>
                        <h5 className="font-semibold ">{Player.username}</h5>
                        <div className="flex">
                            {/* <p className="font-mono text-sm">{Player.elo}</p> */}
                
                            { gameStatus !== "ABORTED" ? 
                            renderRatingChange(Player, winner) : 
                            <p className="font-mono text-sm">{Player.elo}</p>
                            }

                        </div>
                    </div>
                </div>

                <div className="p-1">
                    <p className="text-bright_golden text-sm">REMAINING</p>
                    <h3 className="font-mono font-semibold text-2xl">{format(time)}</h3>
                </div>
            </div>


            <div className="w-full">
                <div className="flex justify-between items-center">
                    <div className="w-full flex flex-col justify-center items-center">
                        <h2 className="text-bright_golden font-mono">Bullet</h2>
                        <p className="font-mono">{Player.bulletElo}</p>
                    </div>
                    <div className="w-full flex flex-col justify-center items-center">
                        <h2 className="text-bright_golden font-mono">Blitz</h2>
                        <p className="font-mono">{Player.blitzElo}</p>
                    </div>
                    <div className="w-full flex flex-col justify-center items-center">
                        <h2 className="text-bright_golden font-mono">Rapid</h2>
                        <p className="font-mono">{Player.rapidElo}</p>
                    </div>
                </div>
            </div>

        </div>
    </>
}