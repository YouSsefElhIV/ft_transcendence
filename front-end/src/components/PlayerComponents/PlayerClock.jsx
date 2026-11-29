import { useBoardStore } from "../../store/boardStore";
import { format } from "../gameComponents/players";
import { Clock3 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../../store/gameStore";

export default function PlayerClock({ color }) {
    const turn = useBoardStore(state => state.turn);

    const Time = useBoardStore(state =>
        color === "white" ? state.whiteTime : state.blackTime
    );

    const GameStatus = useGameStore(state => state.status);

    const [timer, setTimer] = useState(Time);
    const deadline = useRef(null);

    const active =
        (color === "white" && turn === "w") ||
        (color === "black" && turn === "b");

    const finished = ["FINISHED", "DRAW", "ABORTED"].includes(GameStatus);

    useEffect(() => {
        setTimer(Time);

        if (!active || finished) {
            deadline.current = null;
            return;
        }

        deadline.current = performance.now() + Time;

        const update = () => {
            const remaining = Math.max(
                0,
                deadline.current - performance.now()
            );

            setTimer(remaining);
        };

        update();

        const interval = setInterval(update, 100);

        const onVisibilityChange = () => {
            if (!document.hidden) {
                update();
            }
        };

        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener(
                "visibilitychange",
                onVisibilityChange
            );
        };
    }, [Time, active, finished]);

    const timeColor = active
        ? timer <= 60000
            ? "bg-red-600"
            : "bg-[#7a6932]"
        : "";

    return (
        <div className={`p-1 h-7 sm:h-10 ${timeColor} border-2 border-gray-500 rounded-md items-center flex justify-center text-white gap-1`}>
            <Clock3 size={16} className="md:size-7" />
            <p className="text-white text-sm sm:text-2xl font-mono">
                {format(timer)}
            </p>
        </div>
    );
}
