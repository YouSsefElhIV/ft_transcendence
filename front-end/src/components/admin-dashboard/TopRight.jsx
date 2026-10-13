import { Search, Bell } from "lucide-react";
import ProfileImage from "../../assets/images/winner.png"


export default function TopRight(){
    return (
        <>
            <div className="lg:m-5 m-1 gap-2 flex items-center">
                <Search color='#F5F5F5'  className='w-[10px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} onClick={() => console.log("will show the search bar and hide the home leaderboad.. on the midlle")}/>
                <Bell color='#F5F5F5' className='w-[10px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} onClick={() => console.log("will slide a div with the notifications.")}/>
                <img className="w-6 h-6 md:w-7 md:h-7 lg:w-12 lg:h-12 rounded-full object-cover ring-2 ring-gray-500" src={ProfileImage} onClick={() => console.log("will slide a small div with logout, profile link and settings.")}/>
            </div>  
        </>
    )
}
 