import { ArrowUpRight } from "lucide-react";



export default function DivLabel( props ){


    const switchTabs = () => {
        if (props.title === "Game history")
            props.setTabSelected("GAME HISTORY")
        else if (props.title === "Friends")
            props.setTabSelected("FRIENDS")
        else if (props.title === "Elo ratings")
            props.setTabSelected("ELO RATINGS")
        else
            props.setTabSelected("STATS")
    }

    return (
        <div className="flex flex-2 justify-between px-2 ">
            <div className="flex items-center flex-row gap-1 p-2">
                <props.icon size={13} strokeWidth={1.8} className="text-text_primary" />
                <label className="text-text_primary text-[clamp(10px,1vw,14px)] font-bold"> {props.title} </label>
            </div>
            { props.viewAll === "true" && 
            <div className="flex flex-row gap-0 items-center">
                <label className="text-[clamp(8px,1vw,10px)] text-golden font-light hover:cursor-pointer" onClick={switchTabs} >View all</label>
                <ArrowUpRight size={9} strokeWidth={1.5} className="text-golden" />
            </div>}
        </div>
    )
}