import { createContext, useContext, useState, useRef, ReactNode } from 'react';
import type { AudioChapter } from '../types/book';

interface AudioPlayerContextType {
  isAudioPlayerOpen: boolean;
  setIsAudioPlayerOpen: (isOpen: boolean) => void;
  isAudioPlayerMinimized: boolean;
  setIsAudioPlayerMinimized: (isMinimized: boolean) => void;
  currentAudioRef: React.MutableRefObject<HTMLAudioElement | null>;
  currentChapter: AudioChapter | null;
  setCurrentChapter: (chapter: AudioChapter | null) => void;
  pauseCurrentAudio: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);

export const AudioPlayerProvider = ({ children }: { children: ReactNode }) => {
  const [isAudioPlayerOpen, setIsAudioPlayerOpen] = useState(false);
  const [isAudioPlayerMinimized, setIsAudioPlayerMinimized] = useState(false);
  const [currentChapter, setCurrentChapter] = useState<AudioChapter | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const pauseCurrentAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
    }
  };

  return (
    <AudioPlayerContext.Provider value={{ 
      isAudioPlayerOpen, 
      setIsAudioPlayerOpen,
      isAudioPlayerMinimized,
      setIsAudioPlayerMinimized,
      currentAudioRef,
      currentChapter,
      setCurrentChapter,
      pauseCurrentAudio
    }}>
      {children}
    </AudioPlayerContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (context === undefined) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
};

