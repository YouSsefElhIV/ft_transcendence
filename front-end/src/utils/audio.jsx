import capture from "../assets/sounds/capture.mp3"
import move from "../assets/sounds/move.mp3"
import castle from "../assets/sounds/castle.mp3"
import check from "../assets/sounds/check.mp3"
import error from "../assets/sounds/error.mp3"
import gameOver from "../assets/sounds/game_over.mp3"
import promotion from "../assets/sounds/promote.mp3"
import start from "../assets/sounds/start.mp3"
import notificaion from "../assets/sounds/notifcation.wav"


const audio = {
    capture: new Audio(capture),
    move: new Audio(move),
    castle: new Audio(castle),
    check: new Audio(check),
    error: new Audio(error),
    gameOver: new Audio(gameOver),
    promotion: new Audio(promotion),
    start: new Audio(start),
    notificaion: new Audio(notificaion)
}


export const play = (sound) => {
    if (sound) {
        const effect = audio[sound];
        effect.currentTime = 0;
        effect.play().catch((e) => console.log("Error in playing audio!!! " + e));
    }
}