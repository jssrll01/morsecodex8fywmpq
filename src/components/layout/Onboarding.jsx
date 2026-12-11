import { useEffect, useState } from 'react';
import { Download, GraduationCap, Languages, Radio, Volume2 } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { Signal } from '../ui/Signal.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';

const STEPS = [
  { icon: Languages, title: 'Translate instantly', text: 'Type text or Morse and see the other side appear live. Prosigns like SOS are supported.', p: '...---...' },
  { icon: Volume2, title: 'Hear and see it', text: 'Play as tone, flash the screen or vibrate. Adjust speed, pitch and spacing.', p: '-.-.-' },
  { icon: GraduationCap, title: 'Practice daily', text: 'Learn with the Koch method, flashcards, quizzes and a daily challenge. Build a streak.', p: '.-..-' },
  { icon: Radio, title: 'Key it by hand', text: 'Tap the on-screen key or use the space bar. Your taps decode as you send.', p: '-.-' },
  { icon: Download, title: 'Install and go offline', text: 'Add Morse Codex to your home screen. It works without a connection.', p: '.-.-.' }
];

export default function Onboarding() {
  const { settings, update } = useSettings();
  const [i, setI] = useState(0);
  const open = !settings.onboarded;
  useEffect(() => { if (open) setI(0); }, [open]);
  const st = STEPS[i];
  const last = i === STEPS.length - 1;
  const done = () => update({ onboarded: true });
  return (
    <Modal
      open={open}
      onClose={done}
      title="Welcome"
      variant="sheet"
      footer={
        <>
          {i > 0 ? <Button variant="ghost" onClick={() => setI(i - 1)}>Back</Button> : <Button variant="ghost" onClick={done}>Skip</Button>}
          <Button onClick={() => (last ? done() : setI(i + 1))}>{last ? 'Get started' : 'Next'}</Button>
        </>
      }
    >
      <div key={i} className="onb">
        <span className="page-ic"><st.icon size={30} aria-hidden="true" /></span>
        <h3>{st.title}</h3>
        <p>{st.text}</p>
        <Signal pattern={st.p} />
      </div>
      <div className="dots" aria-hidden="true">{STEPS.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
    </Modal>
  );
}
