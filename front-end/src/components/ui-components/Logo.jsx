
import logo from '../../assets/images/logo.png'

function Logo(){
    return (<>
            <div className='flex lg:mb-5 lg:mt-5'>
                <img src={logo} alt="2Chess" className='h-[30px] lg:h-[50px] ml-5 mr-10 lg:mr-0'/>
                <div className={`text-golden text-[33px] hidden lg:block font-extrabold`}> 2Chess </div>
            </div>
    </>);
} 
 
export default Logo  