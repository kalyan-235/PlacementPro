import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const suggestedRounds = [
  'Resume Screening',
  'Aptitude Test',
  'Online Assessment',
  'Coding Round',
  'Technical Round 1',
  'Technical Round 2',
  'System Design Round',
  'Group Discussion',
  'Managerial Interview',
  'HR Interview',
  'Final Interview',
];

function normalize(round) {
  return String(round || '').trim().toLowerCase();
}

export default function RoundPicker({ value = '', options = [], onChange }) {
  const [adding, setAdding] = useState(false);
  const [newRound, setNewRound] = useState('');
  const [customRounds, setCustomRounds] = useState([]);
  const rounds = [...new Map(
    [...suggestedRounds, ...options, ...customRounds, value]
      .filter(round => normalize(round))
      .map(round => [normalize(round), String(round).trim()]),
  ).values()];

  function addRound() {
    const enteredRound = newRound.trim();
    if (!enteredRound) return;
    const round = rounds.find(item => normalize(item) === normalize(enteredRound)) || enteredRound;
    setCustomRounds(current => current.some(item => normalize(item) === normalize(round))
      ? current
      : [...current, round]);
    onChange(round);
    setNewRound('');
    setAdding(false);
  }

  return (
    <div className="round-picker">
      <select required value={value} onChange={event => onChange(event.target.value)}>
        <option value="">Select interview round</option>
        {rounds.map(round => <option key={normalize(round)} value={round}>{round}</option>)}
      </select>
      {adding ? (
        <div className="round-add">
          <input
            autoFocus
            maxLength={80}
            value={newRound}
            onChange={event => setNewRound(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addRound();
              }
            }}
            placeholder="Enter a new round name"
            aria-label="New interview round name"
          />
          <button type="button" className="primary" onClick={addRound} disabled={!newRound.trim()}>
            <Plus size={14}/> Add
          </button>
          <button type="button" className="ghost" onClick={() => {setAdding(false);setNewRound('');}}>Cancel</button>
        </div>
      ) : (
        <button type="button" className="round-add-trigger" onClick={() => setAdding(true)}>
          <Plus size={13}/> Add a new round
        </button>
      )}
    </div>
  );
}
