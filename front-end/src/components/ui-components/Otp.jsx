
import { useRef } from "react";


function Otp({ code, setCode, wrongOtp, setWrongOtp, disable }){

    const inputsRef = useRef([])

    const updateCode = (index, num) => {
        const newArr = [...code]
        newArr[index] = num;
        setCode(newArr)
        setWrongOtp(false)
        if (index < 5){
            inputsRef.current[index + 1]?.select()
        }

    }

    return (
        <>
            <div className="flex gap-[clamp(1px,0.5vw,12px)] justify-center">
                
                {
                    code.map( ( num, index ) => {
                        return <input disabled={disable === 5} placeholder="_" type="text" inputMode="numeric" maxLength={1} key={ index }
                        className={`w-[clamp(47px,5vw,60px)] h-[clamp(50px,5vw,60px)] bg-primary text-center rounded-2xl
                        text-[clamp(18px,1.5vw,20px)] font-semibold text-text_secondary border-2 ${disable === 5 ? "opacity-50" : "opacity-100"}
                        ${wrongOtp === true ? `border-1 border-error_border animate-[spin_750ms_linear_1] duration-75 ease-in-out`: "border-[#997e25c6]"}
                        focus:outline-none focus:opacity-75 transition-colors duration-500`}
                        onChange={(e) => updateCode(index, e.currentTarget.value) }
                        value={ num }  onPaste={(e) => setCode(e.clipboardData.getData("text").trimStart().slice(0,6).split(""))} ref={(e) => inputsRef.current[index] = e }/>
                        }
                    )
                }
            </div>
        </>
    );
}

export default Otp;