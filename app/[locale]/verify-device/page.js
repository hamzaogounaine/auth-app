"use client"
import React from 'react'

const page = () => {
  const email = sessionStorage.getItem('email')

  return (
    <div>
      {email && email}
    </div>
  )
}

export default page
