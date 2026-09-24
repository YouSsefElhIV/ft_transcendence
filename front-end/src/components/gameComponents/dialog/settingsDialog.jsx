import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePlayer } from "../../../store/playerStore";
import { useGameSettingStore, isTrue, setGameSetting } from "../../../store/gameSettingStore";
import axios, { Axios } from "axios"


async function sendGameSetting(settings) {
  axios.defaults.withCredentials = true;
  try {
      const response = await axios.post("http://localhost:8080/api/v1/game/save/setting", settings);
    }
    catch (e) {
      console.log(e);
    }
  
}

export default function SettingsDialog({ settingRef }) {
  const {premove, auto_Queen, sound_effects, legalMoves} = useGameSettingStore();
  

  const [theme, setTheme] = useState(true);
  const [local, setLocal] = useState({
    premove: true,
    auto_Queen: true,
    sound_effects: true,
    legalMoves: true
  });


  useEffect(() => {
    setLocal({
      premove: isTrue(premove),
      auto_Queen: isTrue(auto_Queen),
      sound_effects: isTrue(sound_effects),
      legalMoves: isTrue(legalMoves),
    });
  }, [settingRef.current?.open, premove, auto_Queen, sound_effects, legalMoves])


  const updateLocal = (key, value) => {
    setLocal((prev) => ({...prev, [key]: value}))
  }


  return (
    <dialog
      ref={settingRef}
      className="bg-primary text-white rounded-3xl p-4 m-auto "
    >
      <div className="flex flex-col justify-center items-center">
        <div className="flex justify-center items-center w-full">
          <h2 className="text-xl font-semibold">GAME SETTINGS</h2>
          {/* <button className="w-fit h-fit hover:bg-red-500 rounded-md p-1" onClick={() => { settingRef.current.close() }}><X /></button> */}
        </div>
        {/* game settings here !!!! */}

        <hr className="h-1 w-full border-0 bg-red-600 m-4" />
        <div className="w-full p-2 grid gap-4">
          <label className="flex justify-between hover:bg-slate-700 gap-24 items-center">
            <span className="text-sm sm:text-xl">Enable Pre-Moves</span>
            <input type="checkbox" checked={local.premove}
            onChange={(e) => {updateLocal("premove", e.target.checked)}}
             className=" accent-golden checkbox-sm sm:size-6"></input>
          </label>
          <label className="flex justify-between hover:bg-slate-700 items-center">
            <span className="text-sm sm:text-xl">Auto Queen</span>
            <input type="checkbox" checked={local.auto_Queen}
            onChange={(e) => {updateLocal("auto_Queen", e.target.checked)}}
            className=" accent-golden checkbox-sm sm:size-6"></input>
          </label>
          <label className="flex justify-between hover:bg-slate-700 items-center">
            <span className="text-sm sm:text-xl">Sound Effects</span>
            <input type="checkbox" checked={local.sound_effects} className="accent-golden checkbox-sm sm:size-6"
            onChange={(e) => {updateLocal("sound_effects", e.target.checked)}}></input>
          </label>
          <label className="flex justify-between hover:bg-slate-700 items-center">
            <span className="text-sm sm:text-xl">Show Legal Moves</span>
            <input type="checkbox" checked={local.legalMoves} className="accent-golden checkbox-sm sm:size-6"
            onChange={(e) => {updateLocal("legalMoves", e.target.checked)}}></input>
          </label>

              {/* I think I will add board theme here !!!! */}

          <div className="flex justify-between hover:bg-slate-700" >
            <span className="text-sm sm:text-xl">Board Themes</span>
            <div className={`${theme? "bg-[linear-gradient(to_right,rgba(29,_56,_111,_1)_50%,white_50%)]": "bg-[linear-gradient(to_right,white_50%,black_50%)]"}
                            aspect-square
                            size-9 border-2
                            border-golden`} onClick={() => {
                              setTheme(!theme)
            }}></div>
          </div>
          
        </div>
        {/* <hr className="h-1 w-full border-0 bg-red-600 mb-4"/> */}
        <div className="flex justify-between w-full pt-4 pl-4 pr-4">
          <button className="hover:bg-error_text rounded-xl p-2 w-20 font-semibold" onClick={() => { settingRef.current.close();
          }}>Cancel</button>
          <button className="hover:bg-success_text rounded-xl p-2 w-20 font-semibold" onClick={() => {
            // setBoardPosition(document.getElementById('position').value === 'white' ? true: false);
            // Save setting 

            const setting = {
              preMove: local.premove,
              autoQueen: local.auto_Queen,
              soundEffect: local.sound_effects,
              legalMoves: local.legalMoves,
            }
            console.log(setting);
            setGameSetting({
              premove: local.premove,
              auto_Queen: local.auto_Queen,
              sound_effects: local.sound_effects,
              legalMoves: local.legalMoves
            });
            sendGameSetting(setting);
            // localStorage.setItem("position", document.getElementById('position').value);
            settingRef.current.close();
          }}>Save</button>
        </div>
      </div>
    </dialog>
  );
}


{/* <Repeat color="#ffffff" /> */}
{/* <Maximize2 color="#000000" /> */}