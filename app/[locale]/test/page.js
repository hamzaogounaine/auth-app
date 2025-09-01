"use client"
import { useApi } from '@/config/useApi';
import React from 'react'

const Page = () => {
    const api = useApi();

    const fetchData = async () => {
        const res = await api.get("/test");
        console.log(res.data);
      };

      fetchData()
    

  return (
    <div>
      Page
    </div>
  )
}

export default Page
