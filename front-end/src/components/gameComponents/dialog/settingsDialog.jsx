import { useEffect, useState } from "react";
import { useGameSettingStore, isTrue, setGameSetting, setSqureStyle } from "../../../store/gameSettingStore";
import api from "../../AuthComponents/axiosInstance";
import { Themes } from "../../SettingsComponents/GameSettings";
import { toast, Toaster } from "sonner";


export default function SettingsDialog({ settingRef }) {
  const { premove, auto_Queen, sound_effects, legalMoves, animation, theme } = useGameSettingStore();

  const [myPremove, setMyPremove] = useState(isTrue(premove));
  const [myauto, setMyAuto] = useState(isTrue(auto_Queen));
  const [sounds, setSounds] = useState(isTrue(sound_effects));
  const [legal, setLegal] = useState(isTrue(legalMoves));
  const [animat, setAnimat] = useState(isTrue(animation));
  const [isChange, setIsChange] = useState(false);
  const [Theme, setTheme] = useState(1);

  useEffect(() => {
    setTheme(theme);
  }, [theme])

  useEffect(() => {
    if (Theme === 1) {
      setSqureStyle("#4B5A78", "#E8EBF0");
    } else if (Theme === 2) {
      setSqureStyle("#769656", "#EEEED2");
    } else if (Theme === 3) {
      setSqureStyle("#B7C0D8", "#E8EDF9");
    } else if (Theme === 4) {
      setSqureStyle("#B8734C", "#EAD5B7");
    } else if (Theme === 5) {
      setSqureStyle("#583E26", "#DDB88C")
    } else {
      setSqureStyle("#4B5A78", "#E8EBF0");
    }
  }, [Theme])

  return (
    <dialog
      ref={settingRef}
      className="bg-primary text-white rounded-2xl m-auto w-[min(95vw,480px)]
      border border-golden/40 shadow-2xl shadow-black/70
      backdrop:bg-black/70 backdrop:backdrop-blur-sm
      p-0 overflow-hidden"
    >
      <Toaster />
      <div className="flex flex-col">
        <div className="flex justify-center items-center px-4 py-3 border-b border-border_color">
          <h2 className="text-lg md:text-xl font-bold tracking-wide">GAME SETTINGS</h2>
        </div>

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
              if (Theme < 5)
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

        <div className="flex gap-2 px-4 pb-4">
          <button
            className="flex-1 rounded-lg py-2.5 font-semibold text-sm md:text-base
            text-text_primary bg-secondary/60 border border-border_color
            hover:bg-secondary hover:border-hover_border transition-colors"
            onClick={() => {
              setAnimat(isTrue(animation));
              setLegal(isTrue(legalMoves));
              setSounds(isTrue(sound_effects));
              setMyAuto(isTrue(auto_Queen));
              setMyPremove(isTrue(premove));
              setTheme(theme);
              setIsChange(false);
              settingRef.current.close();
            }}
          >
            Cancel
          </button>
          <button
            className="flex-1 rounded-lg transition-colorsrounded-lg py-2.5 font-semibold text-sm md:text-base 
               bg-success_card_bg border border-success_border text-success_text 
               hover:bg-success_text hover:text-white transition-colors 
               w-1/12 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500 disabled:hover:text-gray-500 disabled:border-gray-700"
            onClick={() => {
              setGameSetting({
                premove: myPremove,
                auto_Queen: myauto,
                sound_effects: sounds,
                legalMoves: legal,
                animation: animat,
                theme: Number(Theme)
              });
              const res = async () => {
                try {
                  const res = await api.post("/v1/game/save/setting", {
                    autoQueen: myauto, preMove: myPremove,
                    soundEffect: sounds, legalMoves: legal, animation: animat,
                    theme: Number(Theme)
                  });
                  toast.success(res.data ? res.data : "Settings update successfully");
                  setIsChange(false);
                } catch (e) {
                  toast.error(e.message);
                }
              }
              res();
              settingRef.current.close();
            }}
            disabled={!isChange}
          >
            Save
          </button>
        </div>
      </div>
    </dialog>
  );
}
