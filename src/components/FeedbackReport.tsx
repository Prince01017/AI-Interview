import { useEffect, useState } from 'react';
import styles from './FeedbackReport.module.css';
import { Award, CheckCircle, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';

export default function FeedbackReport({ 
  profile, 
  transcript, 
  onRetry 
}: { 
  profile: any; 
  transcript: any[]; 
  onRetry: () => void 
}) {
  const [evaluation, setEvaluation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvaluation = async () => {
      try {
        const response = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: transcript, profile })
        });
        
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error || 'Failed to evaluate interview');
        
        setEvaluation(data.evaluation);
      } catch (err: any) {
        setError(err.message || 'An error occurred during evaluation.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvaluation();
  }, [profile, transcript]);

  if (isLoading) {
    return (
      <div className={styles.loadingState}>
        <Loader2 size={48} className="animate-spin text-primary mb-4" />
        <h2>Analyzing Your Performance...</h2>
        <p>Our AI is reviewing the transcript and generating detailed feedback.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorState}>
        <AlertTriangle size={48} className="text-danger mb-4" />
        <h2>Evaluation Failed</h2>
        <p>{error}</p>
        <button className="btn btn-primary mt-4" onClick={onRetry}>Try Again</button>
      </div>
    );
  }

  if (!evaluation) return null;

  // Determine color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2>Interview Results</h2>
          <p>Review your performance and get actionable feedback to improve.</p>
        </div>
        <button className={`btn ${styles.retryBtn}`} onClick={onRetry}>
          <RefreshCw size={18} /> Practice Again
        </button>
      </div>

      <div className={styles.scoreSection}>
        <div className={styles.scoreCircleWrapper}>
          <svg className={styles.scoreCircle} viewBox="0 0 36 36">
            <path
              className={styles.circleBg}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={styles.circleChart}
              strokeDasharray={`${evaluation.overall_score}, 100`}
              stroke={getScoreColor(evaluation.overall_score)}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <text x="18" y="20.35" className={styles.scoreText}>
              {evaluation.overall_score}
            </text>
          </svg>
          <div className={styles.recommendationBadge} style={{ background: `${getScoreColor(evaluation.overall_score)}20`, color: getScoreColor(evaluation.overall_score), border: `1px solid ${getScoreColor(evaluation.overall_score)}50` }}>
            <Award size={16} /> {evaluation.hire_recommendation}
          </div>
        </div>

        <div className={styles.detailedFeedback}>
          <h3>Overall Assessment</h3>
          <p>{evaluation.detailed_feedback}</p>
        </div>
      </div>

      <div className={styles.listsContainer}>
        <div className={styles.listCard}>
          <h3><CheckCircle size={20} className="text-success" /> Strengths</h3>
          <ul>
            {evaluation.strengths.map((strength: string, i: number) => (
              <li key={i}>{strength}</li>
            ))}
          </ul>
        </div>
        
        <div className={styles.listCard}>
          <h3><AlertTriangle size={20} className="text-warning" /> Areas for Improvement</h3>
          <ul>
            {evaluation.areas_for_improvement.map((area: string, i: number) => (
              <li key={i}>{area}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
