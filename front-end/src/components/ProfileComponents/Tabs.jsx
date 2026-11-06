


export default function Tabs( { tabSelected, setTabSelected } ){
    return (
        <div className="flex gap-12 pl-5 sm:pl-10 border-b-[1px] p-2 border-border_color">
            <button onClick={ () => setTabSelected("OVERVIEW")} 
            className={`${tabSelected === "OVERVIEW" ? "text-bright_golden font-bold" : "text-text_primary font-light hover:opacity-50" } text-[clamp(8px,1vw,10px)]`} >
                OVERVIEW
            </button>
            {/* <span className="absolute -bottom-2 w-[10%] left-7 h-[2px] bg-[#c5b500]" /> */}
            <button onClick={ () => setTabSelected("GAME HISTORY")} 
            className={`${tabSelected === "GAME HISTORY" ? "text-bright_golden font-bold" : "text-text_primary font-light hover:opacity-50" } text-[clamp(8px,1vw,10px)]`} >
                GAME
             HISTORY</button>
            <button onClick={ () => setTabSelected("STATS")} 
            className={`${tabSelected === "STATS" ? "text-bright_golden font-bold" : "text-text_primary font-light hover:opacity-50" } text-[clamp(8px,1vw,10px)]`} >
                STATS
            </button>
            <button onClick={ () => setTabSelected("FRIENDS")} 
            className={`${tabSelected === "FRIENDS" ? "text-bright_golden font-bold" : "text-text_primary font-light hover:opacity-50" } text-[clamp(8px,1vw,10px)]`} >
                FRIENDS
            </button>
        </div>
    )
}