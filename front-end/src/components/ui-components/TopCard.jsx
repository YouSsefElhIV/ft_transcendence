import Logo from './Logo'
import CardTitle from './card-title'


function TopCard(props){
    return (<>
                <div className={`${props.subtitle ? "mb-5" : "mb-10"}`}>
                    <Logo/>
                    <CardTitle title={props.title} ></CardTitle>
                    {props.subtitle && <h1 className='text-[#BCC4BF] font-semibold mb-5 flex justify-center text-[clamp(15px,1vw,18px)]'> {props.subtitle}</h1>}
                </div>
            </>);
}

export default TopCard;