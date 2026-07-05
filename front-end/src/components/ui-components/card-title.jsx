

function CardTitle(props){
    return (
        <>
            <div className="flex justify-start font-inter font-bold text-[#F5F5F5]
            text-[clamp(30px,2.5vw,40px)] text-center">
                {props.title}
            </div>
        </>
    );
}

export default CardTitle;