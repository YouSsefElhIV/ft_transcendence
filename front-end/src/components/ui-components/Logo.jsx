
import logo from '../../assets/images/logo.png'

function Logo(){
    return (<>
            <div className='flex mb-5 mt-5'>
                <img src={logo} alt="2Chess" className='h-[50px]'/>
                <div className='text-[#997E25] text-[33px] font-extrabold'> 2Chess </div>
            </div>
    </>);
}

export default Logo