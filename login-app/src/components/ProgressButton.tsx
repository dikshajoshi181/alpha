import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { isCompleted, markComplete } from '../utils/progress';

interface ProgressButtonProps {
  algoId: string;
  onUpdated?: (percent: number) => void;
  className?: string;
}

const ProgressButton: React.FC<ProgressButtonProps> = ({ algoId, onUpdated, className }) => {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid as string | undefined;
  const completed = isCompleted(algoId, uid);

  const handleClick = () => {
    if (completed) return;
    const { percent } = markComplete(algoId, uid);
    onUpdated?.(percent);
  };

  return (
    <button
      className={className || 'btn primary'}
      onClick={handleClick}
      disabled={completed}
      title={completed ? 'Already completed' : 'Mark as completed'}
    >
      {completed ? 'Completed' : 'Mark Complete'}
    </button>
  );
};

export default ProgressButton;


