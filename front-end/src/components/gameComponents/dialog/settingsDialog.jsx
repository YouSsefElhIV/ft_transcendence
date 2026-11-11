import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePlayer } from "../../../store/playerStore";
import { useGameSettingStore, isTrue, setGameSetting } from "../../../store/gameSettingStore";
import api from "../../AuthComponents/axiosInstance";


export default function SettingsDialog({ settingRef }) {
  const { premove, auto_Queen, sound_effects, legalMoves, animation } = useGameSettingStore();

  const [myPremove, setMyPremove] = useState(isTrue(premove));
  const [myauto, setMyAuto] = useState(isTrue(auto_Queen));
  const [sounds, setSounds] = useState(isTrue(sound_effects));
  const [legal, setLegal] = useState(isTrue(legalMoves));
  const [animat, setAnimat] = useState(isTrue(animation));

  // return (
  //   <dialog
  //     ref={settingRef}
  //     className="bg-primary text-white rounded-xl z-50 p-2 m-auto w-full lg:w-fit fixed top-1/2 bottom-1/2"
  //   >
  //     <div className="flex flex-col justify-center items-center">
  //       <div className="flex justify-center items-center w-full">
  //         <h2 className="text-xl font-semibold">GAME SETTINGS</h2>
  //         {/* <button className="w-fit h-fit hover:bg-red-500 rounded-md p-1" onClick={() => { settingRef.current.close() }}><X /></button> */}
  //       </div>
  //       {/* game settings here !!!! */}

  //       <hr className="h-1 w-full border-0 bg-red-600 m-4" />
  //       <div className="w-full p-2 grid gap-4">
  //         <label className="flex justify-between hover:bg-slate-700 gap-24 items-center">
  //           <span className="text-sm sm:text-xl">Enable Pre-Moves</span>
  //           <input type="checkbox" checked={myPremove}
  //             onChange={(e) => { setMyPremove(e.target.checked) }}
  //             className=" accent-golden checkbox-sm sm:size-6"></input>
  //         </label>
  //         <label className="flex justify-between hover:bg-slate-700 items-center">
  //           <span className="text-sm sm:text-xl">Auto Queen</span>
  //           <input type="checkbox" checked={myauto}
  //             onChange={(e) => { setMyAuto(e.target.checked) }}
  //             className=" accent-golden checkbox-sm sm:size-6"></input>
  //         </label>
  //         <label className="flex justify-between hover:bg-slate-700 items-center">
  //           <span className="text-sm sm:text-xl">Sound Effects</span>
  //           <input type="checkbox" checked={sounds} className="accent-golden checkbox-sm sm:size-6"
  //             onChange={(e) => { setSounds(e.target.checked) }}></input>
  //         </label>
  //         <label className="flex justify-between hover:bg-slate-700 items-center">
  //           <span className="text-sm sm:text-xl">Show Legal Moves</span>
  //           <input type="checkbox" checked={legal} className="accent-golden checkbox-sm sm:size-6"
  //             onChange={(e) => { setLegal(e.target.checked) }}></input>
  //         </label>
  //         <label className="flex justify-between hover:bg-slate-700 items-center">
  //           <span className="text-sm sm:text-xl">Animation</span>
  //           <input type="checkbox" checked={animat} className="accent-golden checkbox-sm sm:size-6"
  //             onChange={(e) => { setAnimat(e.target.checked) }}></input>
  //         </label>

  //         {/* I think I will add board theme here !!!! */}

  //         {/* <div className="flex justify-between hover:bg-slate-700" >
  //           <span className="text-sm sm:text-xl">Board Themes</span>
  //           <div className={`${theme? "bg-[linear-gradient(to_right,rgba(29,_56,_111,_1)_50%,white_50%)]": "bg-[linear-gradient(to_right,white_50%,black_50%)]"}
  //                           aspect-square
  //                           size-9 border-2
  //                           border-golden`} onClick={() => {
  //                             setTheme(!theme)
  //           }}></div>
  //         </div> */}

  //       </div>
  //       {/* <hr className="h-1 w-full border-0 bg-red-600 mb-4"/> */}
  //       <div className="flex justify-between w-full pt-4 pl-4 pr-4">
  //         <button className="hover:bg-error_text rounded-xl p-2 w-20 font-semibold" onClick={() => {
  //           settingRef.current.close();
  //         }}>Cancel</button>
  //         <button className="hover:bg-success_text rounded-xl p-2 w-20 font-semibold" onClick={() => {
  //           // setBoardPosition(document.getElementById('position').value === 'white' ? true: false);
  //           // Save setting 

  //           const setting = {
  //             preMove: myPremove,
  //             autoQueen: myauto,
  //             soundEffect: sounds,
  //             legalMoves: legal,
  //             animation: animat
  //           }
  //           console.log(setting);
  //           setGameSetting({
  //             premove: myPremove,
  //             auto_Queen: myauto,
  //             sound_effects: sounds,
  //             legalMoves: legal,
  //             animation: animat
  //           });
  //           const res = async () => {
  //             await api.post("/api/v1/game/save/setting", {
  //               autoQueen: myauto, preMove: myPremove,
  //               soundEffect: sounds, legalMoves: legal, animation: animat
  //             })
  //           }
  //           res();
  //           // localStorage.setItem("position", document.getElementById('position').value);
  //           settingRef.current.close();
  //         }}>Save</button>
  //       </div>
  //     </div>
  //   </dialog>
  // );

  return (
    <dialog
      ref={settingRef}
      className="bg-primary text-white rounded-2xl m-auto w-[min(95vw,480px)]
      border border-golden/40 shadow-2xl shadow-black/70
      backdrop:bg-black/70 backdrop:backdrop-blur-sm
      p-0 overflow-hidden"
    >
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
              onChange={(e) => { setMyPremove(e.target.checked) }}
              className="accent-golden size-5 cursor-pointer"
            />
          </label>

          <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
            <span className="text-sm md:text-base">Auto Queen</span>
            <input
              type="checkbox"
              checked={myauto}
              onChange={(e) => { setMyAuto(e.target.checked) }}
              className="accent-golden size-5 cursor-pointer"
            />
          </label>

          <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
            <span className="text-sm md:text-base">Sound Effects</span>
            <input
              type="checkbox"
              checked={sounds}
              onChange={(e) => { setSounds(e.target.checked) }}
              className="accent-golden size-5 cursor-pointer"
            />
          </label>

          <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
            <span className="text-sm md:text-base">Show Legal Moves</span>
            <input
              type="checkbox"
              checked={legal}
              onChange={(e) => { setLegal(e.target.checked) }}
              className="accent-golden size-5 cursor-pointer"
            />
          </label>

          <label className="flex justify-between items-center gap-4 px-3 py-2.5 rounded-lg
          hover:bg-secondary/60 transition-colors cursor-pointer">
            <span className="text-sm md:text-base">Animation</span>
            <input
              type="checkbox"
              checked={animat}
              onChange={(e) => { setAnimat(e.target.checked) }}
              className="accent-golden size-5 cursor-pointer"
            />
          </label>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <button
            className="flex-1 rounded-lg py-2.5 font-semibold text-sm md:text-base
            text-text_primary bg-secondary/60 border border-border_color
            hover:bg-secondary hover:border-hover_border transition-colors"
            onClick={() => { settingRef.current.close(); }}
          >
            Cancel
          </button>
          <button
            className="flex-1 rounded-lg py-2.5 font-semibold text-sm md:text-base
            bg-success_card_bg border border-success_border text-success_text
            hover:bg-success_text hover:text-white transition-colors"
            onClick={() => {
              const setting = {
                preMove: myPremove,
                autoQueen: myauto,
                soundEffect: sounds,
                legalMoves: legal,
                animation: animat
              }
              console.log(setting);
              setGameSetting({
                premove: myPremove,
                auto_Queen: myauto,
                sound_effects: sounds,
                legalMoves: legal,
                animation: animat
              });
              const res = async () => {
                await api.post("/api/v1/game/save/setting", {
                  autoQueen: myauto, preMove: myPremove,
                  soundEffect: sounds, legalMoves: legal, animation: animat
                })
              }
              res();
              settingRef.current.close();
            }}
          >
            Save
          </button>
        </div>
      </div>
    </dialog>
  );
}


{/* <Repeat color="#ffffff" /> */ }
{/* <Maximize2 color="#000000" /> */ }