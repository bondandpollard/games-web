/* Independent implementation of the GREETER conversation flow. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Greeter = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LIMIT = 20;
  const greeting = 'Good morning! How are you?';
  const prompts = {mood: 'How are you?', name: 'What name are you usually called by?', remark: 'What shall I say when I meet you next time?'};
  const rules = [
    ['ILL', "I'm sorry to hear that."],
    ['NOT', "I'm not feeling too good myself, actually."],
    ['VERY WELL', 'That is good to hear!']
  ];
  function replies(input) {
    const upper = String(input).toUpperCase();
    const matches = rules.filter(([key]) => upper.includes(key)).map(([, response]) => response);
    return matches.length ? matches : ['I am quite well too, thank you.'];
  }
  function create() { return {phase: 'mood', people: [], pending: ''}; }
  function advance(state, input) {
    const value = String(input).trim();
    if (!value) return {state, lines: [], accepted: false};
    const next = {...state, people: state.people.slice()};
    const lines = [];
    function finish() {
      lines.push('May I greet the next person, please?', greeting);
      next.phase = 'mood'; next.pending = '';
    }
    switch (state.phase) {
      case 'mood':
        lines.push(...replies(value), prompts.name);
        next.phase = 'name'; break;
      case 'name': {
        lines.push(`Ah! You are called ${value}. Hello!`);
        const person = state.people.find(p => p.name === value);
        if (person) { lines.push(`${person.remark}! I remember!`); finish(); }
        else if (state.people.length >= LIMIT) { lines.push('My memory is full. I can remember twenty people.'); finish(); }
        else { lines.push("I don't think I have met you before.", prompts.remark); next.phase = 'remark'; next.pending = value; }
        break;
      }
      case 'remark':
        next.people.push({name: state.pending, remark: value});
        lines.push('Thank you! I shall remember that.'); finish(); break;
      default: throw new Error('Unknown conversation phase');
    }
    return {state: next, lines, accepted: true};
  }
  return {LIMIT, greeting, prompts, replies, create, advance};
});
