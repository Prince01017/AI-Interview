import styles from './Hero.module.css';
import { Mic, FileText, BrainCircuit } from 'lucide-react';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <div className={`glass-panel ${styles.badge} animate-fade-in`}>
          <BrainCircuit size={16} className={styles.icon} />
          <span>Powered by Gemini AI</span>
        </div>
        
        <h1 className={`animate-fade-in ${styles.title}`}>
          Master Your Next <span className="text-gradient">Interview</span>
        </h1>
        
        <p className={`animate-fade-in ${styles.subtitle}`}>
          Upload your resume. Practice with a realistic AI interviewer. Get immediate feedback and score.
          Land your dream job with confidence.
        </p>

        <div className={`animate-fade-in ${styles.features}`}>
          <div className={styles.feature}>
            <div className={styles.featureIcon}><FileText size={24} /></div>
            <h3>Smart Parsing</h3>
            <p>Automatically extracts skills and experience from your PDF or DOCX resume.</p>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}><BrainCircuit size={24} /></div>
            <h3>Dynamic Questions</h3>
            <p>Generates tailored interview questions based on your unique profile.</p>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}><Mic size={24} /></div>
            <h3>Voice Interaction</h3>
            <p>Practice speaking out loud. The AI listens and responds naturally.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
