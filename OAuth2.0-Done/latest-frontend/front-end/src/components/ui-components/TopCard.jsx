import CardTitle from './card-title'

function TopCard(props){
    return (<>
                <div className={`${props.subtitle ? "mb-5" : "mb-10"} mt-5 lg:mt-20 w-full min-w-[200px]`}>
                    <CardTitle title={props.title} ></CardTitle>
                    {props.subtitle && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}> {props.subtitle}</h1>}
                </div>
            </>);
}

export default TopCard;