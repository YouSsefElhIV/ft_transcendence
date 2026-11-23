import { Eye, EyeClosed, KeySquare, Lock, ShieldLock } from "lucide-react";
import Input from "../ui-components/Input";
import MyLabel from "../ui-components/MyLabel";
import ErrorComponent from "../ui-components/ErrorComponent";
import { useEffect, useState } from "react";
import api from "../AuthComponents/axiosInstance";
import SuccessPopUp from "../admin-dashboard/SuccessPopUp";
import ErrorPopUp from "../admin-dashboard/ErrorPopUp";
import { successFunc, errorFunc } from "../functions/errorFunc";
import { toast } from "sonner";


export default function GeneralSettings( { isOauth2Account }){

    const [show, setShow] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [ emptyCurrentPassword, setEmptyCurrentPassword ] = useState(false)
    const [ emptyConfirmPassword, setEmptyConfirmPassword ] = useState(false)
    const [ emptyNewPassword, setEmptyNewPassword ] = useState(false)
    const [ currentPassword, setCurrentPassword] = useState("")
    const [ newPassword, setNewPassword] = useState("")
    const [ confirmPassword, setConfirmPassword] = useState("")
    
    const [ twoFaPassword, setTwoFaPassword] = useState("")
    const [ showTwoFaPassword, setShowTwoFaPassword ] = useState(false)

    const [ twoFa, setTwoFa ] = useState(null)
    const [ showTwoFa, setShowTwoFa ] = useState(true)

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

        const dialoge = document.getElementById("twoFaDialoge");
        const Input = document.getElementById("twoPasswordInput");
        twoPasswordInput.value = ""
        dialoge.close();

        try{

            const response = await api.post("/settings/update-twoFa",{
                twoFa: value,
                password: twoFaPassword
            })

            setTwoFa(value)
            if (value === true)
                successFunc("Two-Factore authentication has been enabled", setSuccessMessage, successTimer, setSuccessTimer)
            else if (value === false)
                successFunc("Two-Factore authentication has been disabled", setSuccessMessage, successTimer, setSuccessTimer)
        }catch (e){
            toast.error(e.message);
            if (e?.response?.data === "Invalid password")
                errorFunc(null, "Wrong password", null, setErrorMessage, errorTimer, setErrorTimer)
            else
                errorFunc(null, "Two-Factore authentication failed to update", null, setErrorMessage, errorTimer, setErrorTimer)

        }
    }

    useEffect (() => {

        const getTwoFaValue = async () => {
            try{
    
                const response = await api.get("/twoFa")
    
                setTwoFa(response?.data?.twoFa)
    
            }catch(e){
                if (e?.response?.data === "No 2fa for this account"){
                    setShowTwoFa(false)
                }
            }
        }

        getTwoFaValue()
    }, [])

    return(
        <>
            {/* this is for the password */}
            <div className="p-5 gap-3 flex flex-col">
                { successMessage && <SuccessPopUp successMessage={ successMessage } /> }
                { errorMessage && <ErrorPopUp errorMessage={ errorMessage } /> }

                <div className="p-3 rounded-md bg-secondary border-[1px] border-border_color">

                    <div className="flex gap-2 items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#997E25]/15">
                        <Lock size={19} className="text-[#FFC300]" />
                    </div>
                        <label className="text-text_primary sm:text-[14px] text-[10px] font-bold">Change password</label>
                    </div>
                    {/* <div className=""> */}
                        <label className="text-text_primary font-light text-[12px] text-nowrap"> Current Password </label>
                        <div className='relative'>
                            <input id="currInput" placeholder="current password" type={show ? "text" : "password"} onChange={(e) => {setCurrentPassword(e.currentTarget.value)}}
                            className={`mt-1.5 w-full rounded-sm border bg-[#171735] px-3 py-2.5 text-[12px] text-[#F5F5F5] outline-none
                            placeholder:text-[#777b9b] focus:border-[#997E25] transition-all duration-200 ease-in-out ${emptyCurrentPassword === true ? "border-red-800" : "border-border_color"}`}/>
                            {!show && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShow(!show)}/>}
                            {show && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 h-[35%]' onClick={()=> setShow(!show)}/>}
                        </div>
                    {/* </div> */}
                    {/* <div className=" flex justify-between items-center gap-8"> */}
                        <label className="text-text_primary font-light text-[12px] text-nowrap"> New Password </label>
                        <div className='relative'>
                            <input id="newInput" placeholder="New password" type={showNew ? "text" : "password"} onChange={(e) => {setNewPassword(e.currentTarget.value)}}
                            className={`mt-1.5 w-full rounded-sm border border-[#2b2b50] bg-[#171735] px-3 py-2.5 text-[12px] text-[#F5F5F5]
                            outline-none placeholder:text-[#777b9b] focus:border-[#997E25] transition-all duration-200 ease-in-out  ${emptyNewPassword === true ? "border-red-800" : "border-border_color"} `} />
                            {!showNew && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShowNew(!showNew)}/>}
                            {showNew && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 h-[35%]' onClick={()=> setShowNew(!showNew)}/>}
                        {/* </div> */}
                    </div>
                    {/* <div className=" flex justify-between items-center gap-5"> */}
                        <label className="text-text_primary font-light text-[12px] text-nowrap"> Confirm Password </label>
                        <div className='relative'>
                            <input id="confirmInput" placeholder="Confirm password" type={showConfirm ? "text" : "password"} onChange={(e) => {setConfirmPassword(e.currentTarget.value)}}
                            className={`mt-1.5 w-full rounded-sm border border-[#2b2b50] bg-[#171735] px-3 py-2.5 text-[12px]
                            text-[#F5F5F5] outline-none placeholder:text-[#777b9b] focus:border-[#997E25] transition-all duration-200 ease-in-out  ${emptyConfirmPassword === true ? "border-red-800" : "border-border_color"}`} />
                            {!showConfirm && <EyeClosed color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShowConfirm(!showConfirm)}/>}
                            {showConfirm && <Eye color="#F5F5F5" className='absolute right-7 lg:right-10 top-6 -translate-y-1/2 h-[35%]' onClick={()=> setShowConfirm(!showConfirm)}/>}
                        </div>
                    {/* </div> */}
                    <div className="flex justify-end">
                        <button id="changePasswordButton" className={`flex text-[clamp(6px,1vw,10px)] text-text_primary font-bold border-[1px] border-border_color 
                        bg-light_golden p-2 rounded-md m-2 hover:opacity-80 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed`} onClick={() => changePassword()}>Change password</button>
                    </div>

                </div>
                <div>

                    <div className="p-2 rounded-md bg-secondary border-[1px] border-border_color">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#997E25]/15">
                                    <ShieldLock size={19} className="text-[#FFC300]" />
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-text_primary sm:text-[12px] text-[10px] font-bold">Two-Factore authentication</label>
                                    <label className="text-text_primary sm:text-[10px] text-[8px] font-extralight">Add an extra layer of protection to your account</label>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-row items-center gap-4 sm:px-4 px-0">
                            {
                                twoFa === true
                                ?<>
                                <div className="flex items-center w-full justify-between border-[1px] border-border_color rounded-md px-4 mt-2 bg-primary">
                                    <div className="flex flex-col">
                                        <label className="text-text_primary sm:text-[12px] text-[9px] text-nowrap">2FA is enabled</label>
                                        <label className="text-text_primary sm:text-[9px] text-[7px] font-light  md:text-nowrap">Your account has an additional layer of protection.</label>
                                    </div>
                                    <button className="flex text-[8px] text-error_text border-[1px]
                                    px-4 py-2 rounded-md m-2  hover:bg-error_card_bg border-error_border font-bold hover:text-text_primary" onClick={() => { const dialog = document.getElementById("twoFaDialoge"); dialog.showModal(); } }>Disable</button>
                                </div>
                                </>
                                :<>
                                <div className="flex items-center w-full justify-between border-[1px] border-border_color rounded-md px-4 mt-2 bg-primary">
                                    <div className="flex flex-col px-4 mt-2 gap-1">
                                        <label className="text-text_primary sm:text-[12px] text-[9px] text-nowrap">2FA is disabled</label>
                                        <label className="text-text_secondary sm:text-[9px] text-[7px] font-light= md:text-nowrap">Your account is currently protected by your password only.</label>
                                    </div>
                                    <button className="flex text-[8px] text-success_text border-[1px] border-success_border
                                    px-4 py-2 rounded-md m-2  hover:bg-success_card_bg font-bold hover:text-text_primary" onClick={() => { const dialog = document.getElementById("twoFaDialoge"); dialog.showModal(); } }>Enable</button>
                                </div>
                                </>
                            }
                        </div>
                    </div>
                    </div>
            </div>
                <dialog id='twoFaDialoge' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 sm:max-w-[40%] max-w-[80%]'>
                    <div className='flex justify-center items-center flex-col'>
                       <div className="flex gap-2 items-center">
                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg border-[1px] ${twoFa ? "bg-error_bg border-error_border" : "bg-success_card_bg border-success_border"} `}>
                                <ShieldLock size={19} className="text-[#FFC300]" />
                            </div>
                            { twoFa === false && <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[12px] ml-1`}> Enable Two-Factor Authentication?</h1>}
                            { twoFa === true && <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[12px] ml-1`}> Disable Two-Factor Authentication?</h1>}
                            </div>
                        <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                        { twoFa === false && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[12px] ml-1`}>Add an extra layer of security to your account. You'll be required to verify your identity using a second authentication step when signing in.</h1> }
                        { twoFa === true && <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[12px] ml-1`}>Your account will no longer require a second verification step when signing in. This makes your account less secure if your password is compromised.</h1> }

                        <div className='flex justify-center items-center flex-col'>
                            <div className='relative mb-3'>
                                <input id="twoPasswordInput" placeholder="password" type={showTwoFaPassword ? "text" : "password"} onChange={(e) => {setTwoFaPassword(e.currentTarget.value)}}
                                className={`mt-1.5 w-full rounded-sm border bg-[#171735] px-3 py-2.5 text-[12px] text-[#F5F5F5] outline-none
                                placeholder:text-[#777b9b] focus:border-[#997E25] transition-all duration-200 ease-in-out border-border_color `}/>
                                {!showTwoFaPassword && <EyeClosed color="#F5F5F5" className='absolute right-2 lg:right-5 top-7 -translate-y-1/2 lg:h-[35%] h-[25%]' onClick={()=> setShowTwoFaPassword(!showTwoFaPassword)}/>}
                                {showTwoFaPassword && <Eye color="#F5F5F5" className='absolute right-2 lg:right-5 top-7 -translate-y-1/2 h-[35%]' onClick={()=> setShowTwoFaPassword(!showTwoFaPassword)}/>}
                            </div>
                        </div>

                        <div className='flex flex-row justify-end gap-3 w-full mt-6'>
                        <button className='flex items-center justify-center border-[1px] border-border_color px-4 py-2 hover:bg-secondary text-[clamp(8px,1vw,12px)] rounded-md text-text_primary'
                         onClick={() => {const dialoge = document.getElementById("twoFaDialoge");dialoge.close();const Input = document.getElementById("twoPasswordInput");twoPasswordInput.value = ""}}>Cancel</button>
                        { twoFa === false  && <button className='flex items-center justify-center disabled:cursor-not-allowed border-[1px] px-4 py-2 hover:bg-success_card_bg hover:text-text_primary text-[clamp(8px,1vw,12px)] rounded-md bg-transparent border-success_border text-success_text'
                            disabled={twoFaPassword.length < 7} onClick={() => update2Fa(true)}> Enable </button>}
                        { twoFa === true  && <button className='flex items-center justify-center disabled:cursor-not-allowed border-[1px] px-4 py-2 hover:bg-error_bg hover:text-text_primary text-[clamp(8px,1vw,12px)] rounded-md bg-transparent border-error_border text-error_text'
                            disabled={twoFaPassword.length < 7} onClick={() => update2Fa(false)}> Disable </button>}
                        </div>
                    </div>
                </dialog>
        </>
    )
}
