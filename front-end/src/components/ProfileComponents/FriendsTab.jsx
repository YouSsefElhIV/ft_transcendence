import { Search, User, Users } from "lucide-react";
import DivLabel from "./DivLabel";
import OneFriend from "./OneFriend";
import SearchBar from "../admin-dashboard/SearchBar";


export default function FriendsTab(){

    // useEffect to fetch the friends with pagination and searching by name...


    return (
    <div className=" bg-primary border-[1px] border-border_color rounded-md">
        <div className="flex flex-2 justify-between px-2 py-3">
            <DivLabel icon={Users} title="Friends" viewAll="false" />
            <div className="flex items-center justify-center relative">
                    <input placeholder="Search for friends" className={`bg-secondary placeholder:text-text_secondary placeholder:font-light w-full h-9
                        hover:placeholder:opacity-60 pl-10 outline-none text-text_secondary  text-[9px] border-border_color border-[1px] overflow-ellipsis`} />
                    <Search color="#F5F5F5" className='absolute top-[14px] left-4 ' size={10}/>
            </div>
        </div>
                            <div className="grid grid-cols-2">
                                {/* <span className="text-[8px] flex items-center justify-center p-4 border-t-[1px] border-border_color text-text_primary opacity-50"> No friends yet </span> */}
                                <OneFriend username="test" image="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" elo="1900" />
                                <OneFriend username="test" image="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" elo="1900" />
                                <OneFriend username="test" image="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" elo="1900" />
                                <OneFriend username="test" image="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" elo="1900" />
                            </div>
                        </div>
    )
}