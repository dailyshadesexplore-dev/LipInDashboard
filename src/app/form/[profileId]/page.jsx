'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import {
  Button,
  FormControl,
  InputLabel,
  FormHelperText,
  Input,
  TextareaAutosize,
  Select,
  MenuItem,
  OutlinedInput,
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import LoadingScreen from '@/components/LoadingScreen';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export default function InputForm() {
  const params = useParams();
  const router = useRouter();
  const profileId = params.profileId;

  const Nichenames = [
    "I'm looking for a new job",
    "I want to grow faster within my current organisation",
    "I want to become a thought leader in my space",
    "I want to attract consulting / advisory opportunities",
    "I want to build an audience and monetize later",
    "I want to earn side income through LinkedIn",
    "I'm starting or scaling a business",
    "I'm exploring options / not fully sure yet",
  ];

  const myValueOptions = [
    "Career guidance",
    "Business or growth decisions",
    "Strategy / clarity",
    "Execution / operations",
    "Leadership / people problems",
    "Problem-solving in chaos",
  ];

  const [isLoadingNiche, setIsLoadingNiche] = useState(false);
  const [errors, setErrors] = useState({});
  const [inputForm, setInputForm] = useState({
    url: profileId || '',
    email: '',
    name: '',
    userDescription: '',
    purpose: [],
    careerVision: '',
    headline: '',
    ssiScore: [],
    profileFile: [],
    resume: [],
    currentExp: '',
    topics: [],
    skills: [],
    myValue: [],
  });
  useEffect(()=>{
    // Scraping the public LinkedIn profile
    axios.post(`${API_BASE_URL}/profile_analyst/scrape`,{
      "profile_url": `https://www.linkedin.com/in/${profileId}`,
      "headless": true
    }).then((res)=>{
      console.log("Scraping completed", res.data);
    }).catch((err)=>{
      console.error("Scraping error:", err.response?.data || err);
    })

  },[profileId])

  const handleChange = (e) => {
    const { name, type, value, files } = e.target;
    setInputForm((prev) => ({
      ...prev,
      [name]: type === 'file' ? [...prev[name], ...Array.from(files)] : value,
    }));
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setInputForm((prev) => ({
      ...prev,
      [name]: typeof value === 'string' ? value.split(',') : value,
    }));
  };

  const handleArrChange = (e) => {
    const { name, value } = e.target;
    if (e.key === 'Enter') {
      e.preventDefault();
      const valuesArr = value.split(',').map((item) => item.trim()).filter((item) => item !== '');
      setInputForm((prev) => ({
        ...prev,
        [name]: [...prev[name], ...valuesArr],
      }));
      e.target.value = '';
    }
  };

  const removeFile = (fileName, fileIndex) => {
    setInputForm((prev) => ({
      ...prev,
      [fileName]: prev[fileName].filter((_, index) => index !== fileIndex),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    // Check required fields
    if (!inputForm.email?.trim()) newErrors.email = 'Email is required';
    if (!inputForm.name?.trim()) newErrors.name = 'Name is required';
    if (!inputForm.userDescription?.trim()) newErrors.userDescription = 'Description is required';
    if (!inputForm.careerVision?.trim()) newErrors.careerVision = 'Career vision is required';
    if (!inputForm.headline?.trim()) newErrors.headline = 'Headline is required';
    if (!inputForm.currentExp?.trim()) newErrors.currentExp = 'Current experience is required';
    if (!inputForm.purpose?.length) newErrors.purpose = 'Purpose is required';

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (inputForm.email && !emailRegex.test(inputForm.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitForm = async () => {
    // Validate form before submission
    if (!validateForm()) {
      console.log('Form validation failed:', errors);
      return;
    }
    
    setIsLoadingNiche(true);
    const formData = new FormData();

    formData.append('url', inputForm.url || '');
    formData.append('email', inputForm.email || '');
    formData.append('name', inputForm.name || '');
    formData.append('userDescription', inputForm.userDescription || '');
    formData.append('careerVision', inputForm.careerVision || '');
    formData.append('headline', inputForm.headline || '');
    formData.append('currentExp', inputForm.currentExp || '');
    formData.append('pastExperience', '');
    formData.append('myValue', inputForm.myValue || '');

    if (Array.isArray(inputForm.purpose)) {
      inputForm.purpose.forEach((ele) => formData.append('purpose', ele));
    }
    if (Array.isArray(inputForm.myValue)) {
      inputForm.myValue.forEach((ele) => formData.append('myValue', ele));
    }
    if (Array.isArray(inputForm.ssiScore)) {
      inputForm.ssiScore.forEach((file) => {
        if (file instanceof File) formData.append('ssiScore', file);
      });
    }
    if (inputForm.topics) {
      inputForm.topics.forEach((ele) => formData.append('topics', ele));
    }
    if (inputForm.skills) {
      inputForm.skills.forEach((ele) => formData.append('skills', ele));
    }
    if (Array.isArray(inputForm.profileFile)) {
      inputForm.profileFile.forEach((file) => {
        if (file instanceof File) formData.append('profileFile', file);
      });
    }
    if (Array.isArray(inputForm.resume)) {
      inputForm.resume.forEach((file) => {
        if (file instanceof File) formData.append('resume', file);
      });
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/personalInfo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        setIsLoadingNiche(true);

        const nicheResponse = await axios.get(`${API_BASE_URL}/profileAnalysis`, {
          params: { profile_url: profileId },
        });

        if (nicheResponse.data.success) {
          setIsLoadingNiche(false);
          router.push(`/niche-recommendation?profileId=${profileId}&data=${encodeURIComponent(JSON.stringify(nicheResponse.data))}`);
        }
      }
    } catch (error) {
      console.error('Error:', error.response?.data || error);
      setIsLoadingNiche(false);
    }
  };

  if (isLoadingNiche) {
    return <LoadingScreen message="Generating your personalized niche recommendations..." />;
  }

  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  };

  return (
    <div className="form-main">
      <main style={{ paddingLeft: '2rem', paddingRight: '2rem', width: '100%', maxWidth: '800px' }}>
        <div>
          <h1 className="text-3xl font-light mb-4">Help me know you,</h1>
          <p className="text-gray-600 mb-8">
            Your inputs for this form will help the agent understand your persona and your goals which will help it to build a plan for your LinkedIn presence.
          </p>

          <div className="input-form">
            {/* Email */}
            <div>
              <InputLabel htmlFor="email">Email address *</InputLabel>
              <Input
                type="email"
                name="email"
                value={inputForm.email}
                onChange={handleChange}
                id="email"
                fullWidth
                error={!!errors.email}
              />
              {errors.email ? (
                <FormHelperText error>{errors.email}</FormHelperText>
              ) : (
                <FormHelperText>We&apos;ll never share your email.</FormHelperText>
              )}
            </div>

            {/* Name */}
            <div>
              <InputLabel htmlFor="name">Your full name *</InputLabel>
              <Input
                type="text"
                name="name"
                value={inputForm.name}
                onChange={handleChange}
                id="name"
                fullWidth
                error={!!errors.name}
              />
              {errors.name && (
                <FormHelperText error>{errors.name}</FormHelperText>
              )}
            </div>

            {/* About Me */}
            <div>
              <InputLabel htmlFor="userDescription">How would you describe yourself? *</InputLabel>
              <TextareaAutosize
                name="userDescription"
                value={inputForm.userDescription}
                onChange={handleChange}
                minRows={4}
                placeholder="Include your education, work experience, currently located, hobbies, passion, etc.."
                style={{
                  width: '100%',
                  padding: '1rem',
                  border: `1px solid ${errors.userDescription ? '#f44336' : 'rgba(169, 169, 169, 0.29)'}`,
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.24)',
                }}
              />
              {errors.userDescription && (
                <FormHelperText error>{errors.userDescription}</FormHelperText>
              )}
            </div>

            {/* Purpose */}
            <div>
              <InputLabel>Purpose to optimize LinkedIn *</InputLabel>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {inputForm.purpose.map((value, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '5px 10px',
                      borderRadius: '10rem',
                      backgroundColor: '#d5d5d5',
                    }}
                  >
                    <span style={{ fontSize: '0.875rem' }}>{value}</span>
                    <button
                      onClick={() => removeFile('purpose', index)}
                      style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <HighlightOffIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
              <Select
                multiple
                name="purpose"
                value={inputForm.purpose}
                onChange={handleSelectChange}
                input={<OutlinedInput />}
                MenuProps={MenuProps}
                fullWidth
                error={!!errors.purpose}
              >
                {Nichenames.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
              {errors.purpose && (
                <FormHelperText error>{errors.purpose}</FormHelperText>
              )}
            </div>

            {/* Career Vision */}
            <div>
              <InputLabel htmlFor="careerVision">Describe your ideal career trajectory in next 5 years *</InputLabel>
              <Input
                name="careerVision"
                type="text"
                value={inputForm.careerVision}
                onChange={handleChange}
                fullWidth
                placeholder="Building Network/Finding Job/Promoting Company/Hiring"
                error={!!errors.careerVision}
              />
              {errors.careerVision && (
                <FormHelperText error>{errors.careerVision}</FormHelperText>
              )}
            </div>

            {/* Headline */}
            <div>
              <InputLabel htmlFor="headline">LinkedIn Headline *</InputLabel>
              <Input
                name="headline"
                type="text"
                value={inputForm.headline}
                onChange={handleChange}
                fullWidth
                placeholder="Your current LinkedIn headline"
                error={!!errors.headline}
              />
              {errors.headline ? (
                <FormHelperText error>{errors.headline}</FormHelperText>
              ) : (
                <FormHelperText>
                  <a href="https://business.linkedin.com/sales-solutions/social-selling/the-social-selling-index-ssi" target="_blank" rel="noopener noreferrer">
                    You can get your SSI score here (click on Get your SSI score after going into the page)
                  </a>
                </FormHelperText>
              )}
            </div>

            {/* SSI Score Files */}
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {inputForm.ssiScore.map((file, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '5px 10px',
                      borderRadius: '10rem',
                      backgroundColor: '#d5d5d5',
                    }}
                  >
                    {file.name}
                    <button
                      onClick={() => removeFile('ssiScore', index)}
                      style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <HighlightOffIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
              <InputLabel
                htmlFor="ssiScore"
                style={{
                  background: 'rgba(82, 168, 255, 0.09)',
                  padding: '1rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                Attach your SSI Analytics Complete Screenshot <AttachFileIcon />
                <input
                  type="file"
                  name="ssiScore"
                  id="ssiScore"
                  onChange={handleChange}
                  multiple
                  style={{ display: 'none' }}
                />
              </InputLabel>
              <FormHelperText>You can find it in your profile page scroll to Analytics tab and take a screen shot</FormHelperText>
            </div>

            {/* Profile File */}
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {inputForm.profileFile.map((file, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '5px 10px',
                      borderRadius: '10rem',
                      backgroundColor: '#d5d5d5',
                    }}
                  >
                    {file.name}
                    <button
                      onClick={() => removeFile('profileFile', index)}
                      style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <HighlightOffIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
              <InputLabel
                htmlFor="profileFile"
                style={{
                  background: 'rgba(82, 168, 255, 0.09)',
                  padding: '1rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                Attach your all LinkedIn profile related analytics files <AttachFileIcon />
                <input
                  type="file"
                  name="profileFile"
                  id="profileFile"
                  onChange={handleChange}
                  multiple
                  style={{ display: 'none' }}
                />
              </InputLabel>
              <FormHelperText>You can download by selecting Resources button in your LinkedIn profile page. If you have a premium account you can download more analytics data.</FormHelperText>
            </div>

            {/* Resume */}
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {inputForm.resume.map((file, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '5px 10px',
                      borderRadius: '10rem',
                      backgroundColor: '#d5d5d5',
                    }}
                  >
                    {file.name}
                    <button
                      onClick={() => removeFile('resume', index)}
                      style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <HighlightOffIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
              <InputLabel
                htmlFor="resume"
                style={{
                  background: 'rgba(82, 168, 255, 0.09)',
                  padding: '1rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                Attach your resume <AttachFileIcon />
                <input
                  type="file"
                  name="resume"
                  id="resume"
                  onChange={handleChange}
                  multiple
                  style={{ display: 'none' }}
                />
              </InputLabel>
            </div>

            {/* Current Experience */}
            <div>
              <InputLabel htmlFor="currentExp">Current Experience *</InputLabel>
              <TextareaAutosize
                name="currentExp"
                value={inputForm.currentExp}
                onChange={handleChange}
                minRows={4}
                placeholder="Describe your current experience"
                style={{
                  width: '100%',
                  padding: '1rem',
                  border: `1px solid ${errors.currentExp ? '#f44336' : 'rgba(169, 169, 169, 0.29)'}`,
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.24)',
                }}
              />
              {errors.currentExp && (
                <FormHelperText error>{errors.currentExp}</FormHelperText>
              )}
            </div>

            {/* Skills */}
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {inputForm.skills.map((skill, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '5px 10px',
                      borderRadius: '10rem',
                      backgroundColor: '#d5d5d5',
                    }}
                  >
                    {skill}
                    <button
                      onClick={() => removeFile('skills', index)}
                      style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <HighlightOffIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
              <InputLabel htmlFor="skills">Skills</InputLabel>
              <Input
                type="text"
                name="skills"
                onKeyDown={handleArrChange}
                fullWidth
                placeholder="Enter skills separated by comma, press Enter to add"
              />
            </div>

            {/* Topics */}
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {inputForm.topics.map((topic, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '5px 10px',
                      borderRadius: '10rem',
                      backgroundColor: '#d5d5d5',
                    }}
                  >
                    {topic}
                    <button
                      onClick={() => removeFile('topics', index)}
                      style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <HighlightOffIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
              <InputLabel htmlFor="topics">Topics of interest</InputLabel>
              <Input
                type="text"
                name="topics"
                onKeyDown={handleArrChange}
                fullWidth
                placeholder="Enter topics separated by comma, press Enter to add"
              />
            </div>

            {/* My Value */}
            <div>
              <InputLabel>What do people already come to you for?</InputLabel>
              <Select
                multiple
                name="myValue"
                value={inputForm.myValue}
                onChange={handleSelectChange}
                input={<OutlinedInput />}
                MenuProps={MenuProps}
                fullWidth
              >
                {myValueOptions.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
              <TextareaAutosize
                name="myValue"
                value={inputForm.myValue}
                onChange={handleChange}
                minRows={4}
                placeholder="This includes your work history, certifications, college or personal projects. Elaborate as thoroughly as you can."
                style={{
                  width: '100%',
                  marginTop: '1rem',
                  padding: '1rem',
                  border: '1px solid rgba(169, 169, 169, 0.29)',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.24)',
                }}
              />
            </div>

            <Button
              variant="contained"
              onClick={submitForm}
              sx={{
                backgroundColor: '#0B68A6',
                border: 'none',
                borderRadius: '1rem',
                padding: '1rem',
                color: 'white',
                width: '300px',
                margin: '2rem auto',
              }}
            >
              Submit
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
