
import { Outlet } from 'react-router-dom'
import LeftSide from '../ui-components/LeftSide';



export default function Layout(){
    return (
        <div className="grid min-h-screen lg:grid-cols-[60%_40%]">
            <LeftSide/>
            <div className="w-full bg-[#10182B] pl-10 pr-10 lg:pl-30 lg:pr-30 2xl:pl-36 2xl:pr-36 flex justify-center flex-col">
                <Outlet/>
            </div>
        </div>
    );

}