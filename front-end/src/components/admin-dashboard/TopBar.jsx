import Logo from "../ui-components/Logo"
import Tabs from "./Tabs"
import TopRight from "./TopRight"


export default function TopBar(){
    
    
    return (
        <>
            <div className="w-full flex justify-between items-center border-b-[1px] border-border_color bg-secondary xl:pr-16 xl:pl-16 md:pl-5 md:pr-5">
                <Logo/>
                <Tabs/>
                <TopRight />
                
            </div>
        </>
    )
} 