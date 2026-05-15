"use client";

import { useState } from "react";
import Hero from "@/components/Hero";
import Upload from "@/components/Upload";
import InterviewRoom from "@/components/InterviewRoom";
import FeedbackReport from "@/components/FeedbackReport";

export default function Home() {
  const [appState, setAppState] = useState<'upload' | 'interview' | 'feedback'>('upload');
  const [profileData, setProfileData] = useState<any>(null);
  const [transcript, setTranscript] = useState<any[]>([]);

  const handleUploadSuccess = (data: any) => {
    setProfileData(data.profile);
    setAppState('interview');
  };

  const handleInterviewComplete = (finalTranscript: any[]) => {
    setTranscript(finalTranscript);
    setAppState('feedback');
  };

  const handleRetry = () => {
    setAppState('upload');
    setProfileData(null);
    setTranscript([]);
  };

  return (
    <div className="container">
      {appState === 'upload' && (
        <>
          <Hero />
          <Upload onUploadSuccess={handleUploadSuccess} />
        </>
      )}
      
      {appState === 'interview' && (
        <div className="animate-fade-in" style={{ paddingTop: '2rem' }}>
          <InterviewRoom 
            profile={profileData} 
            onComplete={handleInterviewComplete} 
          />
        </div>
      )}

      {appState === 'feedback' && (
        <FeedbackReport 
          profile={profileData} 
          transcript={transcript} 
          onRetry={handleRetry} 
        />
      )}
    </div>
  );
}
