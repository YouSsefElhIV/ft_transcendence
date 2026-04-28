import React from "react";
import Nav from "./nav";

import Bord from "../game/chess";
import Chat_move from "../game/chat_move";
import Player from './player';
import * as fik from '../../db/mockData';



function side(data : any) {


    return (
        <>
            <div className="drawer lg:drawer-open">
                <div className="drawer-content">
                    <div className="h-[100dvh] flex-row flex overflow-hidden">
                        <Nav></Nav>
                        <div className="flex-1 hidden lg:block"></div>
                        <div className="flex-4 flex items-center justify-center">
                            <div className="flex gap-1 flex-col p-1 m-5 aspect-square w-full h-full overflow-hidden">

                                <Player pac={data}/>
                                <Bord p={data} status={fik.game[0]}/>
                                <Player pac={data} />

                            </div>
                        </div>
                        <div className="flex-2 bg-yellow-200 mt-5 mb-5 overflow-hidden"><Chat_move></Chat_move></div>
                        <div className="flex-1">Box 4</div>
                    </div>
                </div>
            </div >
        </>
    )
}

export default side;