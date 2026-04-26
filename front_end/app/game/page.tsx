import React from 'react'
import Side from '../comp/Side'
import  * as fak from '../../db/mockData'

function page() {
  return (
    // <div>page</div>

    <Side data={fak.mockUserInfo[0]}/>
  )
}


export default page
