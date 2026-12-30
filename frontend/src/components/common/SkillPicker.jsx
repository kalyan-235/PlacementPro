import React, { useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';

const suggestedSkills = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C',
  'C++',
  'C#',
  'HTML',
  'CSS',
  'React',
  'Angular',
  'Vue',
  'Node.js',
  'Express',
  'MongoDB',
  'SQL',
  'PostgreSQL',
  'AWS',
  'Docker',
  'Git',
  'Machine Learning',
  'Data Analysis',
  'Selenium',
  'Communication',
];

function normalize(skill) {
  return String(skill || '').trim().toLowerCase();
}

export default function SkillPicker({
  value = [],
  onChange,
  hint = 'Select skills you have, or add another skill.',
}) {
  const [open, setOpen] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [customSkills, setCustomSkills] = useState([]);
  const selected = Array.isArray(value) ? value : [];
  const skills = [...new Map(
    [...suggestedSkills, ...customSkills, ...selected]
      .filter(skill => normalize(skill))
      .map(skill => [normalize(skill), String(skill).trim()]),
  ).values()];
  const selectedSkills = new Set(selected.map(normalize));

  function toggleSkill(skill) {
    const key = normalize(skill);
    onChange(selectedSkills.has(key)
      ? selected.filter(item => normalize(item) !== key)
      : [...selected, skill]);
  }

  function addSkill() {
    const valueToAdd = newSkill.trim();
    if (!valueToAdd) return;
    const existing = skills.find(skill => normalize(skill) === normalize(valueToAdd));
    const skill = existing || valueToAdd;
    setCustomSkills(current => current.some(item => normalize(item) === normalize(skill))
      ? current
      : [...current, skill]);
    if (!selectedSkills.has(normalize(skill))) onChange([...selected, skill]);
    setNewSkill('');
  }

  return (
    <div className="branch-select skill-select">
      <button
        type="button"
        className="branch-select-button"
        aria-expanded={open}
        onClick={() => setOpen(current => !current)}
      >
        <span>{selected.length ? selected.join(', ') : 'Select required skills'}</span>
        <ChevronDown size={15}/>
      </button>
      {open && (
        <div className="branch-options skill-options">
          {skills.map(skill => (
            <label className="branch-option" key={normalize(skill)}>
              <input
                type="checkbox"
                checked={selectedSkills.has(normalize(skill))}
                onChange={() => toggleSkill(skill)}
              />
              <span>{skill}</span>
            </label>
          ))}
          <div className="skill-add">
            <input
              value={newSkill}
              onChange={event => setNewSkill(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add another skill"
              aria-label="Add another skill"
            />
            <button type="button" className="primary" onClick={addSkill} disabled={!newSkill.trim()}>
              <Plus size={14}/> Add
            </button>
          </div>
        </div>
      )}
      <small className="skill-hint">{hint}</small>
    </div>
  );
}
