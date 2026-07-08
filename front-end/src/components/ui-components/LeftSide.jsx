import Logo from './Logo'
import BottomLeftComponent from './BottomLeftComponent'
import MiddleLeftComponent from './MiddleLeftComponent'
import background from '../../assets/images/background.png'


// this div/component has 2 major things: the background image && the content on top of it.
function LeftSide(){
    return (<>
    <div className="hidden lg:block relative overflow-hidden select-none">

        <img src={background} className="w-full h-full object-cover" alt="2Chess" />
        <div className='absolute top-0 w-full h-full bg-[#00000077]'></div>

        <div className='absolute top-0 flex flex-col p-16 w-full h-full justify-between'>
            <Logo/>
            <div className='flex flex-col gap-64'>
                <MiddleLeftComponent/>
                <BottomLeftComponent/>
            </div>
        </div>

    </div>
    </>);
}

export default LeftSide;
