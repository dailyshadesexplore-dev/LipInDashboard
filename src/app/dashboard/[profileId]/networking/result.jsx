'use client'
import axios from 'axios'
import { useParams } from 'next/navigation';
import React, {useEffect,useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, TooltipContentProps} from 'recharts';
import { RechartsDevtools } from '@recharts/devtools';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
function Result({setAnalysisResult}) {
    const params = new useParams();
    const profileId = params.profileId;
    const [checkNetworkData, setCheckNetworkData] = useState(false)
    const [profilelevelData, setProfileLevelData] = useState([]);
    const [industryLevelData, setIndustryLevelData] = useState([]);
    const [searchQueryData, setSearchQueryData] = useState([])
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
    useEffect(()=>{
        axios.get(`${API_BASE_URL}/profile_analyst/networkingRes`,{
            params:{
                profileId:profileId
            }
        }).then((data)=>{
            console.log('network res', data)
            if(data.data.success == true){
                setCheckNetworkData(true)
            }
            else{
                setCheckNetworkData(false)
            }
        }).catch((err)=>{
            console.log(err)
             setCheckNetworkData(false)
        })

    },[])

    useEffect(()=>{
        axios.get(`${API_BASE_URL}/profile_analyst/networking_postion_level`,{
            params: {
                profileId: profileId
            }
        }).then(data=>{
            setProfileLevelData(data.data.data);
        }).catch(err=>{
            console.error("Error fetching networking analysis result:", err);
        })
        // API for industry level data is called here
        axios.get(`${API_BASE_URL}/profile_analyst/networking_industry_breakdown`,{
            params: {
                profileId: profileId
            }
        }).then(data=>{
            console.log("Networking industry analysis result:", data);
            setIndustryLevelData(data.data.data);
        }).catch(err=>{
            console.error("Error fetching networking industry analysis result:", err);
        })
        // Load the Binary queries
        axios.get(`${API_BASE_URL}/profile_analyst/search_suggestions`,{
            params:{
                profileId: profileId, 
            }
        }).then(data=>{
            setSearchQueryData(data.data);
            console.log("Search query suggestions:", data);
        }).catch(err=>{
            console.error("Error fetching search query suggestions:", err);
        })
    },[])
    if(profilelevelData.length>0){
        console.log("Profile level data:", profilelevelData);
    }
   const CustomTooltip = ({ active, payload, label }) => {
  const isVisible = active && payload && payload.length;
    console.log(checkNetworkData)
  return (
    <div
      className="custom-tooltip"
      style={{ visibility: isVisible ? "visible" : "hidden" }}
    >
      {isVisible && (
        <>
          <p className="label" style={{backgroundColor:"white", width:'fit-content', padding:'1rem',}}>
            <b>{`${label}`}</b> : {`${payload[0]?.payload?.keywords.toString() }`}
          </p>
        </>
      )}
    </div>
  );
};
if(searchQueryData.length!==0){
    console.log(searchQueryData)
}
  return (
    <div className='w-full mt-4'>
    {checkNetworkData?<div className='w-full'>
    <div className='flex gap-2 justify-evenly align-center w-full'>
        {profilelevelData.length!==0?<div className='bg-white w-1/2 p-2'>
        <h3 style={{color:'rgb(244, 40, 123)'}} className='font-bold'>Distribution of postion in your network</h3>
            <BarChart
      style={{ width: '100%', maxWidth: '700px', maxHeight: '70vh', aspectRatio: 1.618 }}
      responsive
      data={profilelevelData}
      margin={{
        top: 5,
        right: 0,
        left: 0,
        bottom: 5,
      }}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="position" />
      <YAxis dataKey='count' width="auto" />
      <Tooltip />
      <Legend />
      <Bar dataKey="count" fill="#82ca9d" activeBar={{ fill: 'gold', stroke: 'purple' }} radius={[10, 10, 0, 0]} />
      <RechartsDevtools />
    </BarChart></div> :<p className='color-slate-600 text-center'>loading...</p>}
     {industryLevelData.length!==0? 
     <div className='bg-white w-1/2 p-2'>
        <h3 style={{color:'rgb(244, 40, 123)'}} className='font-bold'>Distribution of industries in your network</h3>
     <BarChart
      style={{ width: '100%', maxWidth: '700px', maxHeight: '70vh', aspectRatio: 1.618 }}
      responsive
      data={industryLevelData}
      margin={{
        top: 5,
        right: 0,
        left: 0,
        bottom: 5,
      }}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="industry_name" />
      <YAxis dataKey='count' width="auto" />
      <Tooltip content={CustomTooltip}/>
      <Legend />
      <Bar dataKey="count" fill="#82ca9d" activeBar={{ fill: 'gold', stroke: 'purple' }} radius={[10, 10, 0, 0]} />
      <RechartsDevtools />
    </BarChart></div>:<p className='color-slate-600 text-center'>loading...</p>}
    </div>

     <div className='flex justify-between gap-6 align-center w-full h-96 mt-4' >
        <div className='w-1/4 bg-white p-4 rounded' style={{overflow:'scroll', scrollbarWidth:'none'}}>
        <h3 style={{color:'rgb(244, 40, 123)'}} className='font-bold'>Gaps</h3>
        {searchQueryData.length!==0?<ul className='h-full'>
            {searchQueryData.gaps?.map((it,index)=><li key={index} className='p-2 flex flex-col' style={{gap:'1rem'}}>
                {it}
                <hr/>
             </li>)}
        </ul>:<p className='color-slate-600 text-center'>loading...</p>}
        
        </div>
        <div className='w-3/4 bg-white p-4 rounded' style={{overflow:'scroll', scrollbarWidth:'none'}}>
        <h3 style={{color:'rgb(244, 40, 123)'}} className='font-bold'>Search Queries</h3>
        {searchQueryData.length!==0? searchQueryData.searches?.map((it,index)=>
        <div >
            <h3 key={index}>{it.goal}</h3>
        <div className='bg-black w-full p-3 flex justify-between rounded'>
            <p key={index} style={{color:'rgb(244, 40, 123)'}} className='font-bold'>{it.query}</p>
            <ContentCopyIcon sx={{color:'white'}} fontSize='medium' />
        </div>
            </div>
        
        ):<p className='color-slate-600 text-center'>loading...</p>}
        </div>
     </div>
    </div>:
    <div className='bg-white w-full flex align-center justify-center color-slate-600'>
        <p>There is no exsisting data please upload connection csv file above.</p>
    </div>}
    </div>
  )
}

export default Result