import { Gamepad2, Settings, User } from "lucide-react";
import { useState } from "react";
import SettingsTabs from "./SettingsTabs";
import DivLabel from "../ProfileComponents/DivLabel";
import TopCard from "../ui-components/TopCard";
import CardTitle from "../ui-components/card-title";
import GeneralSettings from "./GeneralSettings";
import ProfileSettings from "./ProfileSettings";
import GameSettings from "./GameSettings";




export default function Setting ( ){


    // i would need a useEffect to get the user's default settings ( 2FA and game settings ).

    const [ tabSelected, setTabSelected ] = useState("Profile settings")
    return (
        <>
            <div className="flex w-[80%] h-full min-h-screen m-3 rounded-md border-border_color border-[1px] p-3 bg-primary">
                <div className={`w-[20%] p-4 border-r-[1px] border-border_color pr-0 `}>
                    <SettingsTabs title="Profile settings" tabSelected={tabSelected} setTabSelected={setTabSelected} icon={User} />
                    <SettingsTabs title="General settings" tabSelected={tabSelected} setTabSelected={setTabSelected} icon={Settings} />
                    <SettingsTabs title="Game settings" tabSelected={tabSelected} setTabSelected={setTabSelected} icon={Gamepad2} />
                </div>
                {/* this is the right side with the contetnt */}
                <div className="flex w-[80%] flex-col">
                    <div className={`w-full min-w-[200px] m-2 p-2 border-b-[1px] border-border_color`}>
                        <CardTitle title={tabSelected} ></CardTitle>
                        {tabSelected === "Profile settings" && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>Update your profile data</h1>}
                        {tabSelected === "General settings" && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>Update your general settings</h1>}
                        {tabSelected === "Game settings" && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>Update your game settings for a smooth game</h1>}
                    </div>
                    <div className="w-full h-full">
                        {tabSelected === "Profile settings" && <ProfileSettings />}
                        {tabSelected === "General settings" && <GeneralSettings />}
                        {tabSelected === "Game settings" && <GameSettings />}
                    </div>
                </div>
            </div>
        </>
    )
}
