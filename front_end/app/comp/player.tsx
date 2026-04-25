import React from "react";

import Image from "next/image";

// async function playerImage(id: number) {
//     const user = await db.
//     return (
//         <Image src=""></Image>
//     )
// }

interface PlayerData {
    img: string;
    name: string;
    elo: number;
    color: number;
  }


function    Elo()
{
    return (200);
}


function PlayerInfo({data}: {data: PlayerData}) {
    let img_src;

    if (data.color)
        img_src = "players/black_player.png";
    else
        img_src = "players/white_player.png";

    return (
        <>
            <img src={img_src} className="h-[5%] w-[5%]" />
            <div className="flex p-1">
                <p className="font-mono font-black">Player {data.name} ELO {data.elo}</p>
            </div>

            {/* pacices here */}

            <div className="bord bg-[#000000] m-2 ">

            </div>
        </>
    );
}



function Player({pac}: {pac: any}) {
    return (
        <div>
            <div className="bg-blue-200 flex">
                {/* Call PlayerInfo as a JSX component */}
                <PlayerInfo data={pac.data}/>
            </div>
        </div>
    );
}


export default Player;