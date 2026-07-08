import { useState, useEffect } from 'react'
import './App.css'
import LoginCard from './components/AuthComponents/LoginCard'
import RegisterCard from './components/AuthComponents/RegisterCard'
import ForgotPasswordCard from './components/AuthComponents/ForgotPasswordCard'
import NewPasswordCard from './components/AuthComponents/NewPasswordCard'
import VerifyEmail from './components/AuthComponents/VerifyEmail'
import LeftSide from './components/ui-components/LeftSide'
import LevelInit from './components/AuthComponents/LevelInit'

import Game from './components/gameComponents/game'

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/AuthComponents/Layout'
import ErrorPage from './components/ui-components/ErrorPage'
import HomePage from './components/ui-components/HomePage'

function App() {
  const [token, setToken] = useState(""); //for testing for now.

  return (
    <>
    {/* <BrowserRouter> */}
          <Routes>
            <Route element={<Layout/>}  >
              <Route path="/login" element={<LoginCard token={setToken}/>}/>
              <Route path="/register" element={<RegisterCard/>}  />
              <Route path="/forgot" element={<ForgotPasswordCard/>}  />
            </Route>
            <Route path="*" element={<ErrorPage/>}/>
            <Route path="/home" element={<HomePage token={token}/>}/>
            <Route path='/game/:gameid' element={<Game/>}/>
          </Routes>
    {/* </BrowserRouter> */}
    </>
  );
}


export default App
