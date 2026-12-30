import { useEffect, useState } from 'react';

const EXAMPLES = ['vasundara chemicals', 'Everline Foods', '100137', 'kaveriya trading'];
const REST = 'Name or number';

/** While nobody is typing, the empty search box types example searches by itself. */
export function useTypedPlaceholder(running) {
  const [text, setText] = useState(REST);
  useEffect(() => {
    if (!running) {
      setText(REST);
      return undefined;
    }
    let example = 0, length = 0, step = 1, timer;
    const next = () => {
      length += step;
      setText(`Try “${EXAMPLES[example].slice(0, length)}”`);
      let wait = step > 0 ? 75 : 30;
      if (length === EXAMPLES[example].length) { step = -1; wait = 1600; }
      if (length === 0) { step = 1; example = (example + 1) % EXAMPLES.length; wait = 350; }
      timer = setTimeout(next, wait);
    };
    timer = setTimeout(next, 1400);
    return () => clearTimeout(timer);
  }, [running]);
  return text;
}
