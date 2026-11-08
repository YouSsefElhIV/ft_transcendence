
// import { Outlet } from 'react-router-dom'
// import LeftSide from '../ui-components/LeftSide';
// import { CircleX, CircleCheck } from 'lucide-react'
// import { useContext } from 'react';
// import { ErrorContext } from '../../App'


// export default function Layout(){
//     const {errorTitle, errorMessage, successMessage} = useContext(ErrorContext)
//     return (
//     <> 
//         <div className="grid min-h-screen lg:grid-cols-[60%_40%]">
//             <LeftSide/>
//             <div className={`w-full h-full bg-primary pl-10 pr-10 2xl:pl-36 2xl:pr-36 flex justify-center flex-col relative`}>
//                 {errorTitle && //apply motion on this div so the pop up come from the top sliding then slid back when it leaves.
//                     <> <div className={` rounded-md absolute bg-error_card_bg border-2 border-error_border text-white top-3 
//                     left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5 w-[80%] 2xl:max-w-[40%] z-40`}>
//                         <div className='flex gap-2 items-center'>
//                             <CircleX color="#FF5F57" />
//                             <span className={`text-error_text text-[clamp(15px,1.2vw,20px)]`}> {errorTitle} </span>
//                         </div>
//                         <span className={`text-text_primary text-[clamp(12px,1.2vw,15px)] text-center`}> {errorMessage} </span>
//                     </div>
//                     </>}
//                 {successMessage && //apply motion on this div so the pop up come from the top sliding then slid back when it leaves.
//                     <> <div className={` rounded-md absolute bg-success_card_bg border-2 border-success_border text-white top-3 
//                     left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-2 p-2 lg:p-5 w-[80%] 2xl:max-w-[40%] z-40`}>
//                         <div className='flex gap-2 items-center'>
//                             <CircleCheck color="#30D158" />
//                             <span className={`text-text_primary text-[clamp(12px,1.2vw,15px)] text-center`}> {successMessage} </span>
//                         </div>
//                     </div>
//                     </>}
//                 <Outlet/>
//             </div>
//         </div>
//     </>
//     );

// }


import { Outlet } from 'react-router-dom';
import LeftSide from '../ui-components/LeftSide';
import { CircleX, CircleCheck } from 'lucide-react';
import { useContext } from 'react';
import { ErrorContext } from '../../App';

export default function Layout() {
    const { errorTitle, errorMessage, successMessage } = useContext(ErrorContext);
    
    return (
        <div className="flex flex-col min-h-screen w-full lg:grid lg:grid-cols-[55%_45%] xl:grid-cols-[60%_40%] bg-primary overflow-x-hidden">
            {/* Left Branding/Hero Area - Hidden on small mobile or stacked smoothly */}
            <div className="hidden lg:block h-full">
                <LeftSide />
            </div>

            {/* Main Auth Form Container */}
            <div className="w-full min-h-screen lg:min-h-0 h-full bg-primary px-4 py-8 sm:px-8 md:px-12 xl:px-20 2xl:px-32 flex justify-center flex-col items-center relative overflow-y-auto">
                {errorTitle && (
                    <div className="rounded-xl fixed sm:absolute bg-error_card_bg/95 backdrop-blur-md border border-error_border text-white top-4 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-1.5 p-3 sm:p-4 w-[90%] sm:w-[80%] max-w-md z-50 shadow-2xl transition-all duration-300">
                        <div className="flex gap-2 items-center">
                            <CircleX className="w-5 h-5 text-error_text shrink-0" />
                            <span className="text-error_text font-semibold text-sm sm:text-base"> {errorTitle} </span>
                        </div>
                        <span className="text-text_primary text-xs sm:text-sm text-center leading-relaxed"> {errorMessage} </span>
                    </div>
                )}
                
                {successMessage && (
                    <div className="rounded-xl fixed sm:absolute bg-success_card_bg/95 backdrop-blur-md border border-success_border text-white top-4 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-1.5 p-3 sm:p-4 w-[90%] sm:w-[80%] max-w-md z-50 shadow-2xl transition-all duration-300">
                        <div className="flex gap-2 items-center">
                            <CircleCheck className="w-5 h-5 text-success_text shrink-0" />
                            <span className="text-text_primary text-xs sm:text-sm text-center font-medium"> {successMessage} </span>
                        </div>
                    </div>
                )}

                <div className="w-full max-w-md flex flex-col justify-center my-auto py-6">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}