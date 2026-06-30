
import logo from '../../assets/images/logo.png'

function Logo(){
    return (<>
            <div className='flex justify-center mb-5 mt-5'>
                <img src={logo} alt="2Chess" className='h-[55px]'/>
            </div>
    </>);
}

export default Logo