import { Chess } from "chess.js";
import { setTime, useBoardStore } from "../../store/boardStore";
import { format } from "../gameComponents/players";
import { Clock1, Clock2, Clock3, Clock4, Clock5, Clock6, Clock7, Clock8, Clock9, Clock10, Clock11, Clock12 } from "lucide-react";
import { useEffect, useState } from "react";
import useGame from "../gameComponents/hooks/useGame";
import { useGameStore } from "../../store/gameStore";

import {signal, useComputed, useSignal} from "@preact/signals-react";


// const Timer = (c) => signal(c);


export default function PlayerClock({ color }) {
    const turn = useBoardStore(state => state.turn);
    const isGhost = useBoardStore(state => state.isGhost);


    const Time = useBoardStore(state => color === "white" ? state.whiteTime : state.blackTime);


    // const [myTime, setMyTime] = useState(Time);

    const Timer = useSignal(Time);

    // const [ilement, setIlement] = useState(1);
    const GameStatus = useGameStore(state => state.status);

    const clocks = {
        // 1: Clock1,
        // 2: Clock2,
        1: Clock3,
        // 4: Clock4,
        // 5: Clock5,
        2: Clock6,
        // 7: Clock7,
        // 8: Clock8,
        3: Clock9,
        // 10: Clock10,
        // 11: Clock11,
        4: Clock12
    }

    let timeColor;

    const ClockIcon = clocks[1];
    const formattedTime = useComputed(() => format(Timer.value));

    useEffect(() => {
        Timer.value = Time;
    }, [Time])



    useEffect(() => {
        // setMyTime(Time);
        if (isGhost)
            return ;
        if (GameStatus === "FINISHED" || GameStatus === "DRAW" || GameStatus === "ABORTED") {
            // if (turn === 'b') {
            //     setTime("black", Number(Timer.value));
            // }
            // else {
            //     setTime("white", Number(Timer.value));
            // }
            return;
        }
        if (color === "white" && turn === 'b')
            return;
        if (color === "black" && turn === 'w')
            return;

        const interval = setInterval(() => {
            Timer.value = Math.max(0, Timer.value - 100);
        }, 100);
        // const colok = setInterval(() => {
        //     setIlement(prev => {
        //         if (prev < 4)
        //             setIlement(prev + 1);
        //         else
        //             setIlement(1);
        //     })
        // }, 1000);

        return () => clearInterval(interval);
    }, [GameStatus, color, turn, Time]);




    if (color === "white" && turn === 'w') {
        if (Time <= 60000)
            timeColor = "bg-red-600";
        else
            timeColor = "bg-[#7a6932]";

    }
    else if (color === "black" && turn === 'b') {
        if (Time <= 60000)
            timeColor = "bg-red-600";
        else
            timeColor = "bg-[#7a6932]";
    }




    return (
        <div className={`p-1 h-7 sm:h-10 ${timeColor} border-2 border-gray-500 rounded-md items-center flex justify-center text-white gap-1`}>
            <ClockIcon size={16} className="md:size-7" />
            <p className="text-white text-sm sm:text-2xl font-mono">
                {/* {format(Timer.value)}
                 */}
                 {formattedTime}
            </p>
        </div>
    )
}

// <Clock1 />





// to update !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

// import { Chess } from "chess.js";
// import { setTime, useBoardStore } from "../../store/boardStore";
// import { format } from "../gameComponents/players";
// import { Clock1, Clock2, Clock3, Clock4, Clock5, Clock6, Clock7, Clock8, Clock9, Clock10, Clock11, Clock12 } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import useGame from "../gameComponents/hooks/useGame";
// import { useGameStore } from "../../store/gameStore";

// import { signal, useComputed, useSignal } from "@preact/signals-react";


// // const Timer = (c) => signal(c);


// export default function PlayerClock({ color }) {
//     const turn = useBoardStore(state => state.fen.split(" ")[1]);

//     const Time = useBoardStore(state => color === "white" ? state.whiteTime : state.blackTime);
//     const Timer = useSignal(Time);
//     const GameStatus = useGameStore(state => state.status);

//     const startTimeRef = useRef(Date.now());
//     const lastTimeRef = useRef(Time);

//     const clocks = {
//         // 1: Clock1,
//         // 2: Clock2,
//         1: Clock3,
//         // 4: Clock4,
//         // 5: Clock5,
//         2: Clock6,
//         // 7: Clock7,
//         // 8: Clock8,
//         3: Clock9,
//         // 10: Clock10,
//         // 11: Clock11,
//         4: Clock12
//     }

//     const ClockIcon = clocks[1];
//     const isTick = GameStatus === "PLAYING" && ((color === "white" && turn === 'w') || (color === "black" && turn === 'b'))

//     const prevIsTick = useRef(isTick);

//     useEffect(() => {
//         // Timer.value = Time;
//         if (isTick) {
//             lastTimeRef.current = Time;
//             startTimeRef.current = Date.now();
//             Timer.value = Time;
//         } else if (prevIsTick.current === true) {

//         } else {
//             Timer.value = Time;
//         }
//         prevIsTick.current = isTick;
//     }, [Time, isTick])




//     useEffect(() => {
//         if (!isTick) {
//             Timer.value = Time;
//             return;
//         }
//         let animation;
//         const tick = () => {
//             const elapsed = Date.now() - startTimeRef.current;
//             const currentTime = Math.max(0, lastTimeRef.current - elapsed);

//             Timer.value = currentTime;
//             if (currentTime > 0)
//                 animation = requestAnimationFrame(tick);
//         };
//         animation = requestAnimationFrame(tick);
//         return () => { cancelAnimationFrame(animation) }
//     }, [isTick]);


//     const timeColor = Timer.value <= 60000 && isTick ? "bg-red-600" : "bg-[#7a6932]";
//     const formattedTime = useComputed(() => format(Timer.value));


//     return (
//         <div className={`p-1 h-7 sm:h-10 ${timeColor} border-2 border-gray-500 rounded-md items-center flex justify-center text-white gap-1`}>
//             <ClockIcon size={16} className="md:size-7" />
//             <p className="text-white text-sm sm:text-2xl font-mono">
//                 {/* {format(Timer.value)}
//                  */}
//                 {formattedTime}
//             </p>
//         </div>
//     )
// }