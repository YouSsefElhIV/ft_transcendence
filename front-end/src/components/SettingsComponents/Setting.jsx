import { Gamepad2, Settings, User } from "lucide-react";
import { useEffect, useState } from "react";
import SettingsTabs from "./SettingsTabs";
import DivLabel from "../ProfileComponents/DivLabel";
import TopCard from "../ui-components/TopCard";
import CardTitle from "../ui-components/card-title";
import GeneralSettings from "./GeneralSettings";
import ProfileSettings from "./ProfileSettings";
import GameSettings from "./GameSettings";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";




export default function Setting ( ){

    const [ isOauth2Account, setIsOauth2Account ] = useState(false)
    const [ tabSelected, setTabSelected ] = useState("Profile settings")

    useEffect (() => {

        const getProvider = async () => {
            try{
    
                const response = await api.get("/provider")
                setIsOauth2Account(response?.data?.isOauth2Account)
    
            }catch(e){
                toast.error(e.message);
            }
        }

        getProvider()
    }, [])

    return (
        <>
            <div className="flex w-[80%] h-full m-3 rounded-md border-border_color border-[1px] p-3 bg-primary">
                <div className={`w-[20%] pt-4 border-r-[1px] border-border_color`}>
                    <SettingsTabs title="Profile settings" tabSelected={tabSelected} setTabSelected={setTabSelected} icon={User} />
                    { !isOauth2Account && <SettingsTabs title="General settings" tabSelected={tabSelected} setTabSelected={setTabSelected} icon={Settings} />}
                    <SettingsTabs title="Game settings" tabSelected={tabSelected} setTabSelected={setTabSelected} icon={Gamepad2} />
                </div>
                {/* this is the right side with the contetnt */}
                <div className="flex w-[80%] flex-col">
                    <div className={`w-full min-w-[200px] m-2 p-2 border-b-[1px] border-border_color`}>
                        <CardTitle title={tabSelected} ></CardTitle>
                        {tabSelected === "Profile settings" && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>Update your profile data</h1>}
                        {tabSelected === "General settings" && !isOauth2Account && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>Update your general settings</h1>}
                        {tabSelected === "Game settings" && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>Update your game settings for a smooth game</h1>}
                    </div>
                    <div className="flex-1">
                        {tabSelected === "Profile settings" && <ProfileSettings />}
                        {tabSelected === "General settings" && !isOauth2Account && <GeneralSettings isOauth2Account={ isOauth2Account } />}
                        {tabSelected === "Game settings" && <GameSettings />}
                    </div>
                </div>
            </div>
        </>
    )
}
