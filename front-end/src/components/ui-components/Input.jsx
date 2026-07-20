
function Input(props){
    return (
    <>
        <input onChange={props.onChange} className="placeholder:text-[#B8C0CC] placeholder:font-light bg-[#16233e85] w-full h-14 lg:h-20 rounded-lg
        hover:placeholder:opacity-60 hover:border-2 border-white pl-24 mb-5 text-[#B8C0CC] text-[22px]" 
        placeholder={props.placeholder} type={props.type}></input>
    </>);
ƒ}

export default Input;