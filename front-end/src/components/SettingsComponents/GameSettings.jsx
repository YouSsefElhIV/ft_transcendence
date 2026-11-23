import { useEffect, useState } from "react";
import SettingsDialog from "../gameComponents/dialog/settingsDialog";
import { isTrue, setGameSetting, setSqureStyle, useGameSettingStore } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";


export default function GameSettings() {
    const { premove, auto_Queen, sound_effects, legalMoves, animation } = useGameSettingStore();

    const [myPremove, setMyPremove] = useState(isTrue(premove));
    const [myauto, setMyAuto] = useState(isTrue(auto_Queen));
    const [sounds, setSounds] = useState(isTrue(sound_effects));
    const [legal, setLegal] = useState(isTrue(legalMoves));
    const [animat, setAnimat] = useState(isTrue(animation));
    const [theme, setTheme] = useState(1);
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
                animation: isTrue(data.animation),
                theme: Number(data.theme)
            })
            setMyPremove(isTrue(data.preMove));
            setMyAuto(isTrue(data.autoQueen));
            setSounds(isTrue(data.soundEffect));
            setLegal(isTrue(data.legalMoves));
            setAnimat(isTrue(data.animation));
            setTheme(Number(data.theme));
        }
        try {
            settings();
        } catch (e) {
            toast.error(e.message);
        }
    }, [premove, auto_Queen, sound_effects, legalMoves, animation])


    useEffect(() => {
        if (theme === 1) {
            setSqureStyle("#4B5A78", "#E8EBF0");
        } else if (theme === 2) {
            setSqureStyle("#769656", "#EEEED2");
        } else if (theme === 3) {
            setSqureStyle("#B7C0D8", "#E8EDF9");
        } else if (theme === 4) {
            setSqureStyle("#B8734C", "#EAD5B7");
        } else if (theme === 5) {
            setSqureStyle("#583E26", "#DDB88C")
        } else {
            setSqureStyle("#4B5A78", "#E8EBF0");
        }
    }, [theme])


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

                    <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer"
                        onClick={() => {
                            if (theme < 5)
                                setTheme(prev => prev + 1);
                            else
                                setTheme(1);
                            setIsChange(true);
                        }}
                    >
                        <span className="text-sm md:text-base">Theme</span>
                        <div className="aspect-square min-w-10 min-h-10 flex flex-col justify-center border border-gray-600 overflow-hidden">
                            <Themes />
                        </div>
                    </label>

                </div>

                <div className="flex px-4 pb-4 justify-end w-full items-end h-full">
                    <button
                        className="rounded-lg font-semibold text-sm md:text-base 
               bg-success_card_bg border border-success_border text-success_text 
               hover:bg-success_text hover:text-white transition-colors min-w-fit w-14 max-h-fit h-12
                disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500 disabled:hover:text-gray-500 disabled:border-gray-700"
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
                                    soundEffect: sounds, legalMoves: legal, animation: animat,
                                    theme: Number(theme)
                                });
                                if (res.data)
                                    toast.success(res.data);
                                else
                                    toast.error("Something is wrong !");
                                setIsChange(false);
                            }
                            try {
                                res();
                            } catch (e) {
                                toast.error("Error, pls try again");
                            }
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


export function Themes() {

    const dark = useGameSettingStore(state => state.dark);
    const light = useGameSettingStore(state => state.light);


    return (
        <>
            <div className="flex">
                <div className="aspect-square w-full h-full" style={{ backgroundColor: dark }}>
                </div>
                <div className="aspect-square w-full h-full" style={{ backgroundColor: light }}>
                </div>
            </div>
            <div className="flex">
                <div className="aspect-square w-full h-full" style={{ backgroundColor: light }}>
                </div>
                <div className="aspect-square w-full h-full" style={{ backgroundColor: dark }}>
                </div>
            </div>
        </>
    )
}