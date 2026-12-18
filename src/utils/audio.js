let audioContext

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioContext) audioContext = new AudioContextClass()
  return audioContext
}

export async function unlockAudio() {
  try {
    const context = getAudioContext()
    if (context?.state === 'suspended') await context.resume()
  } catch (error) {
    console.warn('Audio could not be enabled in this browser.', error)
  }
}

export async function playCompletionTone() {
  try {
    const context = getAudioContext()
    if (!context) return false
    if (context.state === 'suspended') await context.resume()

    ;[660, 880].forEach((frequency, index) => {
      const startAt = context.currentTime + index * 0.19
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, startAt)
      gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.17)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(startAt)
      oscillator.stop(startAt + 0.18)
    })
    return true
  } catch (error) {
    console.warn('The completion sound could not be played.', error)
    return false
  }
}
