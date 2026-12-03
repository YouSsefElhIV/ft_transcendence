import { useGameStore } from "../../store/gameStore";
import { format } from "../gameComponents/players";
import PlayerImage from "./PlayerImage";


function renderRatingChange(player, winner, rating) {
    if (rating === false)
        return;

    if (!winner) {
        if (Number(player.draw) > 0)
            return (
                <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm">
                    <span className="text-gray-200">{Number(player.elo)}</span>
                    <span className="text-bright_golden font-medium">▲ +{player.draw}</span>
                </div>
            );
        else if (Number(player.draw) < 0)
            return (
                <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm">
                    <span className="text-gray-200">{Number(player.elo)}</span>
                    <span className="text-error_text font-medium">▼ {player.draw}</span>
                </div>
            );
        return (
            <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm">
                <span className="text-gray-200">{player.elo}</span>
                <span className="text-bright_golden font-medium">+0</span>
            </div>
        );
    }

    if (player.username === winner) {
        return (
            <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm">
                <span className="text-gray-200">{Number(player.elo)}</span>
                <span className="text-bright_golden font-medium">▲ +{player.win}</span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm">
            <span className="text-gray-200">{Number(player.elo)}</span>
            <span className="text-error_text font-medium">▼ {player.los}</span>
        </div>
    );
};

export default function PlayerCard({ Player, time }) {
    const winner = useGameStore(state => state.winner);
    const gameStatus = useGameStore(state => state.status);

    return (
        <div className="bg-gray-900/60 border border-gray-800/80 rounded-2xl p-3 sm:p-4 shadow-xl backdrop-blur-md w-full transition-all">
            <div className="flex justify-between items-center gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <PlayerImage playerdata={Player} size={true} />
                    <div className="min-w-0 flex flex-col justify-center">
                        <h5 className="font-bold text-sm sm:text-base text-gray-100 truncate tracking-wide">
                            {Player.username}
                        </h5>
                        <div className="flex items-center mt-0.5">
                            {gameStatus !== "ABORTED" ? (
                                renderRatingChange(Player, winner)
                            ) : (
                                <p className="font-mono text-xs sm:text-sm text-gray-300">{Player.elo}</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-gray-950/70 border border-gray-800/80 rounded-xl px-3 py-2 text-right shrink-0">
                    <p className="text-bright_golden text-[10px] sm:text-xs font-bold tracking-wider uppercase">
                        REMAINING
                    </p>
                    <h3 className="font-mono font-bold text-lg sm:text-2xl text-white mt-0.5">
                        {format(time)}
                    </h3>
                </div>
            </div>

            <div className="w-full mt-3 pt-3 border-t border-gray-800/60">
                <div className="grid grid-cols-3 divide-x divide-gray-800/60 text-center">
                    <div className="flex flex-col items-center px-1">
                        <span className="text-bright_golden font-mono font-medium tracking-wide">
                            Bullet
                        </span>
                        <p className="font-mono text-xs sm:text-sm font-semibold text-gray-200 mt-0.5">
                            {Player.bulletElo}
                        </p>
                    </div>
                    <div className="flex flex-col items-center px-1">
                        <span className="text-bright_golden font-mono font-medium tracking-wide">
                            Blitz
                        </span>
                        <p className="font-mono text-xs sm:text-sm font-semibold text-gray-200 mt-0.5">
                            {Player.blitzElo}
                        </p>
                    </div>
                    <div className="flex flex-col items-center px-1">
                        <span className="text-bright_golden font-mono font-medium tracking-wide">
                            Rapid
                        </span>
                        <p className="font-mono text-xs sm:text-sm font-semibold text-gray-200 mt-0.5">
                            {Player.rapidElo}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}