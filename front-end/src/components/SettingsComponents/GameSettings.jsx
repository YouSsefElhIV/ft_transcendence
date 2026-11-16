import { useEffect, useState } from "react";
import SettingsDialog from "../gameComponents/dialog/settingsDialog";
import { isTrue, setGameSetting, useGameSettingStore } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";


export default function GameSettings() {
    const { premove, auto_Queen, sound_effects, legalMoves, animation } = useGameSettingStore();

    const [myPremove, setMyPremove] = useState(isTrue(premove));
    const [myauto, setMyAuto] = useState(isTrue(auto_Queen));
    const [sounds, setSounds] = useState(isTrue(sound_effects));
    const [legal, setLegal] = useState(isTrue(legalMoves));
    const [animat, setAnimat] = useState(isTrue(animation));
    const [isChange, setIsChange] = useState(false);

    useEffect(() => {
        const settings = async () => {
            const res = await api.get("/v1/game/setting");
            const data = res.data;

            setGameSetting({
                premove: isTrue(data.preMove),
                auto_Queen: isTrue(data.autoQueen),
                sound_effects: isTrue(data.soundEffect),
                legalMoves: isTrue(data.legalMoves),
                animation: isTrue(data.animation)
            })
            setMyPremove(isTrue(data.preMove));
            setMyAuto(isTrue(data.autoQueen));
            setSounds(isTrue(data.soundEffect));
            setLegal(isTrue(data.legalMoves));
            setAnimat(isTrue(data.animation));
        }
        settings();
    }, [premove, auto_Queen, sound_effects, legalMoves, animation])

    console.log(isChange);

    return (
        <>
            <div className="flex flex-col text-white h-full">

                <div className="p-3 grid gap-1">
                    <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
                        <span className="text-sm md:text-base">Enable Pre-Moves</span>
                        <input
                            type="checkbox"
                            checked={myPremove}
                            onChange={(e) => { setMyPremove(e.target.checked); setIsChange(true) }}
                            className="accent-golden size-5 cursor-pointer"
                        />
                    </label>

                    <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
                        <span className="text-sm md:text-base">Auto Queen</span>
                        <input
                            type="checkbox"
                            checked={myauto}
                            onChange={(e) => { setMyAuto(e.target.checked); setIsChange(true) }}
                            className="accent-golden size-5 cursor-pointer"
                        />
                    </label>

                    <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
                        <span className="text-sm md:text-base">Sound Effects</span>
                        <input
                            type="checkbox"
                            checked={sounds}
                            onChange={(e) => { setSounds(e.target.checked); setIsChange(true) }}
                            className="accent-golden size-5 cursor-pointer"
                        />
                    </label>

                    <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
                        <span className="text-sm md:text-base">Show Legal Moves</span>
                        <input
                            type="checkbox"
                            checked={legal}
                            onChange={(e) => { setLegal(e.target.checked); setIsChange(true) }}
                            className="accent-golden size-5 cursor-pointer"
                        />
                    </label>

                    <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
                        <span className="text-sm md:text-base">Animation</span>
                        <input
                            type="checkbox"
                            checked={animat}
                            onChange={(e) => { setAnimat(e.target.checked); setIsChange(true) }}
                            className="accent-golden size-5 cursor-pointer"
                        />
                    </label>
                </div>

                <div className="flex px-4 pb-4 justify-end w-full items-end h-full">
                    <button
                        className="rounded-lg py-2.5 font-semibold text-sm md:text-base 
               bg-success_card_bg border border-success_border text-success_text 
               hover:bg-success_text hover:text-white transition-colors 
               w-1/12 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500 disabled:hover:text-gray-500 disabled:border-gray-700"
                        onClick={() => {
                            setGameSetting({
                                premove: myPremove,
                                auto_Queen: myauto,
                                sound_effects: sounds,
                                legalMoves: legal,
                                animation: animat
                            });
                            const res = async () => {
                                const res = await api.post("/v1/game/save/setting", {
                                    autoQueen: myauto, preMove: myPremove,
                                    soundEffect: sounds, legalMoves: legal, animation: animat
                                });
                                if (res.data)
                                    toast.success(res.data);
                                else
                                    toast.error("Something is wrong !");
                                setIsChange(false);
                            }
                            res();
                        }}
                        disabled={!isChange}
                    >
                        Save
                    </button>
                </div>
            </div>
        </>
    )
}