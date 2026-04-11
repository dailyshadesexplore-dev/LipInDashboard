'use client';

import axios from 'axios';
import { useParams, } from 'next/navigation';
import React, { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import Result from './result';
function page({ }) {
    const params = new useParams();
    const [file, setFile] = useState(null);
    const [analysisResult, setAnalysisResult] = useState(false);
    const profileId = params.profileId;
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        console.log(e.target.files);
    };
    if (file) {
        console.log('Selected file:', file);
    }
    const handleAnalyze = () => {
        setAnalysisResult(false);
        if (!file) {
            alert("Please upload a file first!");
            return;
        }
        else {
            const formdata = new FormData();
            formdata.append("file", file);
            formdata.append("profileId", profileId);
            console.log("FormData entries:");

            for (let pair of formdata.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }
            axios.post(`${API_BASE_URL}/profile_analyst/networking`, formdata, {
                "headers": "multipart/form-data"
            }).then(data => {
                console.log("Analysis result:", data);
                if (data.status === 200) {
                    setAnalysisResult(true);
                    alert("File analyzed successfully! Displaying results...");
                }

            }).catch(err => {
                console.error("Error analyzing file:", err);
            });

        }
    }
    useEffect(()=>{
        setAnalysisResult(true)
    },[])
    return (
        <div className="p-4">
            <h3 style={{ color: '#F4287B' }} className="text-xl font-semibold mb-4">Finding Right People</h3>
            <p className="text-gray-700 mb-4">
                Analyze your LinkedIn connections, segment by seniority, and generate targeted outreach strategies
            </p>
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    padding: '1rem',
                    height: '50vh',
                    position: 'relative',
                }}
                className="relative"
            >
                <h4 style={{ color: '#F4287B' }} className="text-lg font-semibold mb-4">
                    Import Connections
                </h4>
                <p>
                    Go to linkedin.com, navigate to "setting" -- "data privacy", click "download data", select large data bullet then "Request Archive". Upload the downloaded CSV here to analyze your network.
                </p>
                <div className='w-full h-full flex items-center justify-center'>
                    <div className='w-1/2 h-3/4 top-0, bottom-0, left-0, right-0 flex items-center justify-center margin: auto bg-slate-100/50'>
                        <input onChange={(e) => { handleFileChange(e) }} type='file' className="mt-4" />
                    </div>

                    <button onClick={handleAnalyze} className='absolute bottom-4 right-4 bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition-colors'>
                        Analyze
                    </button>
                </div>



            </div>
            {analysisResult && <Result setAnalysisResult={setAnalysisResult}/>}

        </div>
    )
}

export default page