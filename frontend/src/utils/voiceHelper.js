// Utility for natural, friendly teacher voices (Male & Female) using Web Speech API
// Handles async voice loading correctly - browsers load voices asynchronously

/**
 * Loads all available voices, waiting for async voice population if needed.
 * Returns a Promise that resolves to the voice list.
 */
export const loadVoices = () => {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      resolve(voices);
      return;
    }

    // Voices not yet loaded — wait for the onvoiceschanged event
    const onChanged = () => {
      const v = window.speechSynthesis.getVoices();
      resolve(v || []);
    };
    window.speechSynthesis.onvoiceschanged = onChanged;

    // Fallback timeout in case onvoiceschanged never fires (some browsers)
    setTimeout(() => {
      const v = window.speechSynthesis.getVoices();
      resolve(v || []);
    }, 500);
  });
};

/**
 * Finds the best matching friendly teacher voice for the given gender.
 */
export const findTeacherVoice = (voices, gender = 'female') => {
  if (!voices || voices.length === 0) return null;

  const englishVoices = voices.filter(v => v.lang && (
    v.lang.startsWith('en-') || v.lang === 'en'
  ));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  if ((gender || 'female').toLowerCase() === 'female') {
    // Prioritise warm, natural-sounding female voices
    return (
      pool.find(v => /google us english|samantha|zira|jenny|aria|fiona|karen|victoria|veena/i.test(v.name)) ||
      pool.find(v => /female|woman/i.test(v.name)) ||
      pool.find(v => !(/male|man|david|mark|daniel|alex|george|guy|christopher|fred/i.test(v.name))) ||
      pool[0]
    );
  } else {
    // Prioritise warm, natural-sounding male voices
    return (
      pool.find(v => /google uk english male|daniel|david|mark|alex|george|guy|christopher/i.test(v.name)) ||
      pool.find(v => /male|man/i.test(v.name)) ||
      pool[pool.length > 1 ? 1 : 0]
    );
  }
};

/**
 * Speaks text immediately with a friendly teacher voice.
 * Handles async voice loading internally.
 *
 * @param {string} text - The text to speak
 * @param {string} gender - 'female' or 'male'
 * @param {number} speed - Playback rate (0.7 to 2.0)
 * @param {Function} onStart - Called when speech starts
 * @param {Function} onEnd - Called when speech ends
 * @param {Function} onError - Called on error
 */
export const speakWithTeacherVoice = async (text, gender = 'female', speed = 1.0, { onStart, onEnd, onError } = {}) => {
  if (!('speechSynthesis' in window)) {
    if (onError) onError(new Error('Speech synthesis not supported'));
    return;
  }

  window.speechSynthesis.cancel();

  const voices = await loadVoices();
  const selectedVoice = findTeacherVoice(voices, gender);

  const utterance = new SpeechSynthesisUtterance(text);

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.pitch = gender === 'male' ? 0.95 : 1.08;
  utterance.rate = Math.max(0.7, Math.min(2.0, speed * 0.95));
  utterance.volume = 1.0;
  utterance.lang = 'en-US';

  utterance.onstart = () => { if (onStart) onStart(); };
  utterance.onend = () => { if (onEnd) onEnd(); };
  utterance.onerror = (e) => { if (onError) onError(e); };

  window.speechSynthesis.speak(utterance);
};
