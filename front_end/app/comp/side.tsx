import React from "react";
import Nav from "./nav";

import Bord from "../game/chess";
import Chat_move from "../game/chat_move";
import Player from './player';


function side() {
    return (
        <>
            <div className="drawer lg:drawer-open">
                <div className="drawer-content">
                    <div className="h-screen flex flex-nowrap">
                        <Nav></Nav>
                        <div className="flex-1"></div>
                        <div className="flex-4 p-4 m-5 grid">
                            <Player player_id="1" color="black"></Player>
                            <Bord />
                            <Player player_id="2" color="white"></Player>
                            {/* {/* <Chat_move/> */}
                        </div>
                        <div className="flex-2 bg-yellow-200">Chat</div>
                        <div className="flex-1">Box 4</div>
                    </div>
                </div>
            </div >
        </>
    )
}

export default side;