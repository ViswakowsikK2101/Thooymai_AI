'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const languages = [
  { text: 'தூய்மை AI', label: 'Tamil' },
  { text: 'स्वच्छता AI', label: 'Hindi' },
  { text: 'శుభ్రత AI', label: 'Telugu' },
  { text: 'ಶುಚಿತ್ವ AI', label: 'Kannada' },
  { text: 'ശുചിത്വം AI', label: 'Malayalam' },
  { text: 'পরিচ্ছন্নতা AI', label: 'Bengali' },
  { text: 'स्वच्छता AI', label: 'Marathi' },
  { text: 'સ્વચ્છતા AI', label: 'Gujarati' },
  { text: 'ਸਫ਼ਾਈ AI', label: 'Punjabi' },
  { text: 'ପରିଷ୍କାର AI', label: 'Odia' },
  { text: 'পৰিষ্কাৰ AI', label: 'Assamese' },
  { text: 'صفائی AI', label: 'Urdu' },
  { text: 'Thooymai AI', label: 'English' },
];

export default function DissolvedTitle() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % languages.length);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-32 flex flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, filter: 'blur(10px)', y: 10 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          exit={{ opacity: 0, filter: 'blur(10px)', y: -10 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="flex flex-col items-center"
        >
          <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400 pb-2">
            {languages[currentIndex].text}
          </h1>
          <span className="text-sm md:text-base text-gray-400 mt-1 uppercase tracking-widest font-medium">
            {languages[currentIndex].label}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
