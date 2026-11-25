import { Chess } from "chess.js";
import { setTime, useBoardStore } from "../../store/boardStore";
import { format } from "../gameComponents/players";
import { Clock1, Clock2, Clock3, Clock4, Clock5, Clock6, Clock7, Clock8, Clock9, Clock10, Clock11, Clock12 } from "lucide-react";
import { useEffect, useState } from "react";
import useGame from "../gameComponents/hooks/useGame";
import { useGameStore } from "../../store/gameStore";

import { signal, useComputed, useSignal } from "@preact/signals-react";


// const Timer = (c) => signal(c);


export default function PlayerClock({ color }) {
    const turn = useBoardStore(state => state.fen.split(" ")[1]);
    const isGhost = useBoardStore(state => state.isGhost);

    const Time = useBoardStore(state => color === "white" ? state.whiteTime : state.blackTime);

    // const Timer = useSignal(Time);

    const [Timer, setTimer] = useState(Time);

    const GameStatus = useGameStore(state => state.status);

    const end = Date.now() + Time;

    let timeColor;

    const ClockIcon = Clock3;



    useEffect(() => {
        if (isGhost)
            return;
        if (GameStatus === "FINISHED" || GameStatus === "DRAW" || GameStatus === "ABORTED") {
            return;
        }
        if (color === "white" && turn === 'b')
            return;
        if (color === "black" && turn === 'w')
            return;

        const interval = setInterval(() => {
            const timeout = end - Date.now();
            setTimer(timeout);
        }, 100);

        return () => clearInterval(interval);
    }, [GameStatus, color, turn, Time]);




    if (color === "white" && turn === 'w') {
        if (Timer <= 60000)
            timeColor = "bg-red-600";
        else
            timeColor = "bg-[#7a6932]";

    }
    else if (color === "black" && turn === 'b') {
        if (Timer <= 60000)
            timeColor = "bg-red-600";
        else
            timeColor = "bg-[#7a6932]";
    }




    return (
        <div className={`p-1 h-7 sm:h-10 ${timeColor} border-2 border-gray-500 rounded-md items-center flex justify-center text-white gap-1`}>
            <ClockIcon size={16} className="md:size-7" />
            <p className="text-white text-sm sm:text-2xl font-mono">
                {format(Timer)}
            </p>
        </div>
    )
}
