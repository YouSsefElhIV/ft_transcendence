import { Eye, EyeClosed, KeySquare, Lock, ShieldLock } from "lucide-react";
import Input from "../ui-components/Input";
import MyLabel from "../ui-components/MyLabel";
import ErrorComponent from "../ui-components/ErrorComponent";
import { useEffect, useState } from "react";
import api from "../AuthComponents/axiosInstance";
import SuccessPopUp from "../admin-dashboard/SuccessPopUp";
import ErrorPopUp from "../admin-dashboard/ErrorPopUp";
import { successFunc, errorFunc } from "../functions/errorFunc";


export default function GeneralSettings(){

    const [show, setShow] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [ emptyCurrentPassword, setEmptyCurrentPassword ] = useState(false)
    const [ emptyConfirmPassword, setEmptyConfirmPassword ] = useState(false)
    const [ emptyNewPassword, setEmptyNewPassword ] = useState(false)
    const [ currentPassword, setCurrentPassword] = useState("")
    const [ newPassword, setNewPassword] = useState("")
    const [ confirmPassword, setConfirmPassword] = useState("")

    const [ twoFa, setTwoFa ] = useState(null)

    const [ successMessage, setSuccessMessage ] = useState("")
    const [ errorMessage, setErrorMessage ] = useState("")
    const [ successTimer, setSuccessTimer ] = useState(null)
    const [ errorTimer, setErrorTimer ] = useState(null)


    const isValidPassword = (password) => {
        return password.length >= 8 &&
               password.length <= 64 &&
               /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=?/]).*[a-zA-Z\d!@#$%^&*()_\-+=?/]+$/.test(password);
    };
    const passwordsValid = () => {
        return isValidPassword(currentPassword) &&
               isValidPassword(newPassword) &&
               isValidPassword(confirmPassword) &&
               newPassword === confirmPassword;
    };

    const changePassword = async () => {

        const button = document.getElementById("changePasswordButton");
        button.disabled = true

        if (!isValidPassword(currentPassword))
            setEmptyCurrentPassword(true)
        else
            setEmptyCurrentPassword(false)
        if (!isValidPassword(newPassword) || newPassword === currentPassword)
            setEmptyNewPassword(true)
        else
            setEmptyNewPassword(false)
        if (!isValidPassword(confirmPassword) || newPassword !== confirmPassword)
            setEmptyConfirmPassword(true)
        else
            setEmptyConfirmPassword(false)

        if (currentPassword.length > 0 && currentPassword === newPassword){
            setEmptyNewPassword(true)
            errorFunc(null, "choose another password", null, setErrorMessage, errorTimer, setErrorTimer)
        } else if (passwordsValid()){
            try{
                console.log("OKKKK SENDTT...")
                console.log("okk: sending: " + currentPassword)
                console.log("okk: sending: " + newPassword)
                console.log("okk: sending: " + confirmPassword)
    
                const response = await api.post("/settings/update-password",{
                    currentPassword: currentPassword,
                    password: newPassword,
                    confirmPassword: confirmPassword
                })

                setCurrentPassword("")
                setNewPassword("")
                setConfirmPassword("")

                const input1 = document.getElementById("currInput");
                const input2 = document.getElementById("newInput");
                const input3 = document.getElementById("confirmInput");

                input1.value = ""
                input2.value = ""
                input3.value = ""

                successFunc("Password has been updated successfully", setSuccessMessage, successTimer, setSuccessTimer)
                
            }catch(e){
                console.log("OKKKKKKKKKKKKKKKKKKKKKKKKKKKK: " + e?.response?.data)
                if (e?.response?.data === "Same password")
                    errorFunc(null, "choose another password", null, setErrorMessage, errorTimer, setErrorTimer)
                else if (e?.response?.data === "Incorrect password")
                    errorFunc(null, "Incorrect password", null, setErrorMessage, errorTimer, setErrorTimer)
                else
                    errorFunc(null, "password failed to update", null, setErrorMessage, errorTimer, setErrorTimer)
            }
        }
        button.disabled = false
    }

    const update2Fa = async (value) => {
        try{

            const dialoge = document.getElementById("twoFaDialoge"); 
            dialoge.close();
            
            const response = await api.post("/settings/update-twoFa",{

                twoFa: value
            })

            setTwoFa(value)
            if (value === true)
                successFunc("Two-Factore authentication has been enabled", setSuccessMessage, successTimer, setSuccessTimer)
            else if (value === false)
                successFunc("Two-Factore authentication has been disabled", setSuccessMessage, successTimer, setSuccessTimer)
        }catch (e){
            console.log(e)
            errorFunc(null, "Two-Factore authentication failed to update", null, setErrorMessage, errorTimer, setErrorTimer)

        }
    }

    useEffect (() => {

        const getTwoFaValue = async () => {
            try{
    
                const response = await api.get("/twoFa")
    
                setTwoFa(response?.data?.twoFa)
    
            }catch(e){
                console.log(e)
            }
        }

        getTwoFaValue()
    }, [])

    return(
        <>
            {/* this is for the password */}
            <div className="pl-4">
                { successMessage && <SuccessPopUp successMessage={ successMessage } /> }
                { errorMessage && <ErrorPopUp errorMessage={ errorMessage } /> }
                
                <div className="flex gap-2 items-center">
                    <Lock strokeWidth={2} size={15} className="text-text_primary" />
                    <label className="text-text_primary text-[12px] font-bold">Change password</label>
                </div>
                <div className=" flex justify-between items-center gap-5">
                    <label className="text-text_primary font-semibold text-[8px] text-nowrap"> Current Password </label>
                    <div className='relative mt-1 flex-1'>
                        <input id="currInput" placeholder="current password" type={show ? "text" : "password"} onChange={(e) => {setCurrentPassword(e.currentTarget.value)}}
                        className={`mt-1.5 w-full rounded-sm border bg-[#171735] px-3 py-2.5 text-[8px] text-[#F5F5F5] outline-none
                        placeholder:text-[#777b9b] focus:border-[#997E25]  ${emptyCurrentPassword === true ? "border-red-800" : "border-border_color"} `}/>
                        {!show && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShow(!show)}/>}
                        {show && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                    </div>
                </div>
                <div className=" flex justify-between items-center gap-8">
                    <label className="text-text_primary font-semibold text-[8px] text-nowrap"> New Password </label>
                    <div className='relative mt-1 flex-1'>
                        <input id="newInput" placeholder="New password" type={showNew ? "text" : "password"} onChange={(e) => {setNewPassword(e.currentTarget.value)}}
                        className={`mt-1.5 w-full rounded-sm border border-[#2b2b50] bg-[#171735] px-3 py-2.5 text-[8px] text-[#F5F5F5]
                        outline-none placeholder:text-[#777b9b] focus:border-[#997E25]  ${emptyNewPassword === true ? "border-red-800" : "border-border_color"} `} />
                        {!showNew && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShowNew(!showNew)}/>}
                        {showNew && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 h-[35%]' onClick={()=> setShowNew(!showNew)}/>}
                    </div>
                </div>
                <div className=" flex justify-between items-center gap-5">
                    <label className="text-text_primary font-semibold text-[8px] text-nowrap"> Confirm Password </label>
                    <div className='relative mt-1 flex-1'>
                        <input id="confirmInput" placeholder="Confirm password" type={showConfirm ? "text" : "password"} onChange={(e) => {setConfirmPassword(e.currentTarget.value)}}
                        className={`mt-1.5 w-full rounded-sm border border-[#2b2b50] bg-[#171735] px-3 py-2.5 text-[8px]
                         text-[#F5F5F5] outline-none placeholder:text-[#777b9b] focus:border-[#997E25]  ${emptyConfirmPassword === true ? "border-red-800" : "border-border_color"}`} />
                        {!showConfirm && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShowConfirm(!showConfirm)}/>}
                        {showConfirm && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 h-[35%]' onClick={()=> setShowConfirm(!showConfirm)}/>}
                    </div>
                </div>
                <div className="flex justify-end">
                    <button id="changePasswordButton" className={`flex text-[clamp(6px,1vw,10px)] text-text_secondary border-[1px] border-border_color 
                    bg-light_golden p-2 rounded-md m-2 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed`} onClick={() => changePassword()}>Change password</button>
                </div>
                <div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <ShieldLock strokeWidth={2} size={15} className="text-text_primary" />
                            <label className="text-text_primary text-[12px] font-bold">Two-Factore authentication</label>
                        </div>
                        <label className="text-text_primary text-[8px] font-extralight pl-2">Add an extra layer of protection to your account</label>
                    </div>
                    <div className="flex flex-row items-center gap-4 px-4">
                        {
                            twoFa === true
                            ?<>
                                <label className="text-text_primary font-semibold text-[8px] text-nowrap">2FA is enabled</label>
                                <button className="flex text-[8px] text-error_text border-[1px]
                                px-4 py-2 rounded-md m-2 hover:text-text_secondary hover:bg-secondary border-error_border" onClick={() => { const dialog = document.getElementById("twoFaDialoge"); dialog.showModal(); } }>Disable</button>
                            </>
                            :<>
                                <label className="text-text_primary font-semibold text-[8px] text-nowrap">2FA is disabled</label>
                                <button className="flex text-[8px] text-success_text border-[1px] border-success_border
                                px-4 py-2 rounded-md m-2 hover:text-text_secondary hover:bg-secondary" onClick={() => { const dialog = document.getElementById("twoFaDialoge"); dialog.showModal(); } }>Enable</button>
                            </>
                        }
                    </div>
                </div>
            </div>
                <dialog id='twoFaDialoge' className='bg-primary m-auto p-4 rounded-xl border-[1px] border-golden shadow-black shadow-md max-w-[40%]'>
                    <div className='flex justify-center items-center flex-col'>
                        { twoFa === false && <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[9px] ml-1`}> Enable Two-Factor Authentication?</h1>}
                        { twoFa === true && <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[9px] ml-1`}> Disable Two-Factor Authentication?</h1>}
                        <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                        { twoFa === false && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[7px] ml-1`}>Add an extra layer of security to your account. You'll be required to verify your identity using a second authentication step when signing in.</h1> }
                        { twoFa === true && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[7px] ml-1`}>Your account will no longer require a second verification step when signing in. This makes your account less secure if your password is compromised.</h1> }
                        <div className='flex flex-row justify-around w-full mt-6'>
                        <button className='flex items-center justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const dialoge = document.getElementById("twoFaDialoge");dialoge.close()}}>Cancel</button>
                        { twoFa === false  && <button className='flex items-center justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-success_card_bg border-success_border text-success_text' onClick={() => update2Fa(true)}> Enable </button>}
                        { twoFa === true  && <button className='flex items-center justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-error_card_bg border-error_border text-error_text' onClick={() => update2Fa(false)}> Disable </button>}
                        </div>
                    </div>
                </dialog>
        </>
    )
}