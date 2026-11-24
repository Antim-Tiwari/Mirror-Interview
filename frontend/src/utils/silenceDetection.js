let silenceTimer = null;

export const resetSilenceTimer = (callback, delay = 4000) => {
  clearTimeout(silenceTimer);

  silenceTimer = setTimeout(() => {
    callback();
  }, delay);
};

export const clearSilenceTimer = () => {
  clearTimeout(silenceTimer);
};