import React from "react";

import Image from "next/image";

// async function playerImage(id: number) {
//     const user = await db.
//     return (
//         <Image src=""></Image>
//     )
// }


function    Elo()
{
    return (200);
}


function PlayerInfo({ player_id, color }: { player_id: any, color: string }) {
    const img_src = color === "black"
        ? "players/black_player.png"
        : "players/white_player.png";

    return (
        <>
            <img src={img_src} className="h-[5%] w-[5%]" />
            <div className="flex p-1">
                <p className="font-mono font-black">Player {player_id} ELO {Elo()}</p>
            </div>

            {/* pacices here */}

            <div className="bord bg-[#000000] m-2 ">

            </div>
        </>
    );
}

function Player({ player_id, color }: { player_id: any, color: string }) {
    return (
        <div>
            <div className="bg-blue-200 flex">
                {/* Call PlayerInfo as a JSX component */}
                <PlayerInfo player_id={player_id} color={color} />
            </div>
        </div>
    );
}

export default Player;