import { Swords } from "lucide-react";


export default function Elos( { type, elo } ){
    return (
        <div className="p-4 flex flex-row justify-between border-b-[1px] border-border_color">
            <div className="flex items-center text-[10px] gap-2">
                <Swords size={13} strokeWidth={1.8} className={`${type === "Rapid" ? "text-success_text" : type === "Blitz" ? "text-golden" : "text-orange-400"}`} />
                <span className="text-text_primary">{ type }</span>
            </div>
            <span className="text-[11px] text-text_secondary opacity-70"> { elo } </span>
        </div>
    )
}