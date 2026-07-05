import { useState } from 'react'
import './App.css'
import LoginCard from './components/AuthComponents/LoginCard'
import RegisterCard from './components/AuthComponents/RegisterCard'
import ForgotPasswordCard from './components/AuthComponents/ForgotPasswordCard'
import NewPasswordCard from './components/AuthComponents/NewPasswordCard'
import VerifyEmail from './components/AuthComponents/VerifyEmail'
import LeftSide from './components/ui-components/LeftSide'
import LevelInit from './components/AuthComponents/LevelInit'
import { Route, Routes } from 'react-router-dom'
import Game from './components/gameComponents/game'


function App() {

  return (
    <>
    {/* <div className="grid min-h-screen lg:grid-cols-[60%_40%]"> */}

      {/* <LeftSide/> */}
      
      {/* <div className="w-full bg-[#10182B] pl-10 pr-10 lg:pl-30 lg:pr-30 2xl:pl-36 2xl:pr-36 flex justify-center flex-col">
        <VerifyEmail title="Check your E-mail" /> */}
        {/* <VerifyEmail title="Confirm your E-mail" /> */}
        {/* <LevelInit /> */}
        {/* <RegisterCard/> */}
        {/* <LoginCard/> */}
      {/* </div> */}
      
      {/* </div> */}
      {/* Routes */}
      <Routes>
        <Route path='/game' element={<Game/>}/>
      </Routes>
    </>
  )
}


export default App
