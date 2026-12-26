(() => {
const STORAGE_KEY = 'targetQuestDemo_v1';
const missions = [
{ id: 'welcome', title: 'Welcome to BB', category: 'Getting started', description: 'Find out what your company does and learn how members can take part.', detail: 'Ask an officer to introduce your company, its regular activities and the ways members support one another.', xp: 30, time: '10–15 min', icon: 'flag' },
{ id: 'history', title: 'BB Explorer', category: 'Knowledge', description: 'Discover the story of The Boys’ Brigade and share one thing you learned.', detail: 'Use a company-approved resource or ask an officer to guide you. Write down one interesting fact to discuss.', xp: 50, time: '15–20 min', icon: 'book' },
{ id: 'motto', title: 'Motto Master', category: 'Values', description: 'Learn about the BB motto and what it can mean in everyday life.', detail: 'Discuss the meaning of the motto with an officer and think of one example of how to put it into practice.', xp: 50, time: '10–15 min', icon: 'anchor' },
{ id: 'teamwork', title: 'Teamwork Trail', category: 'Character', description: 'Practise encouraging, listening and helping during a team activity.', detail: 'Take part in an approved group activity. Afterwards, reflect on one way you helped your team.', xp: 70, time: 'One activity', icon: 'users' },
{ id: 'drill', title: 'Drill Apprentice', category: 'Skills', description: 'Practise a basic drill or company skill with guidance from an officer.', detail: 'Ask your officer which practical skill is appropriate for your current stage, practise safely and request feedback.', xp: 100, time: 'One session', icon: 'compass' }
];
const quiz = [
{ q: 'What is a helpful way to show teamwork during a group activity?', a: ['Listen to others and offer help', 'Ignore the group plan', 'Let one person do everything', 'Make fun of mistakes'], correct: 0, why: 'Teamwork means listening, contributing and helping one another.' },
{ q: 'You are unsure how to complete a BB activity safely. What should you do?', a: ['Guess and continue', 'Ask an authorised officer for guidance', 'Copy someone without checking', 'Skip the safety instructions'], correct: 1, why: 'Ask a responsible officer for guidance and follow the activity instructions.' },
{ q: 'What is a good way to learn from a new experience?', a: ['Avoid asking questions', 'Keep the experience to yourself', 'Reflect on what went well and what you can improve', 'Only focus on getting points'], correct: 2, why: 'Reflection helps you recognise what you learned and what you might practise next.' }
];
const badgeDefs = [
{ id: 'first-step', title: 'First Step', desc: 'Send your first mission for review.', icon: 'flag', test: s => Object.values(s.missions).some(Boolean) },
{ id: 'curious-mind', title: 'Curious Mind', desc: 'Answer at least one quiz question correctly.', icon: 'lightbulb', test: s => s.quizBest > 0 },
{ id: 'mission-explorer', title: 'Mission Explorer', desc: 'Send three sample missions for review.', icon: 'map', test: s => Object.values(s.missions).filter(Boolean).length >= 3 },
{ id: 'quiz-starter', title: 'Quiz Starter', desc: 'Finish the practice quiz once.', icon: 'brain', test: s => s.quizFinished },
{ id: 'xp-collector', title: 'XP Collector', desc: 'Earn 150 practice XP.', icon: 'star', test: s => getXP(s) >= 150 },
{ id: 'all-aboard', title: 'All Aboard', desc: 'Send all five sample missions for review.', icon: 'trophy', test: s => Object.values(s.missions).filter(Boolean).length === missions.length }
];
const defaultState = { missions: {}, quizBest: 0, quizFinished: false };
let state = loadState();
let currentView = 'dashboard';
let currentFilter = 'all';
let questionIndex = 0;
let selectedAnswer = null;
let answerChecked = false;
let quizSessionScore = 0;
let quizSessionAnswers = [];
let toastTimer;
const $ = id => document.getElementById(id);
function loadState() {
try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? { ...defaultState, ...JSON.parse(raw) } : structuredClone(defaultState); }
catch { return structuredClone(defaultState); }
}
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e) {  } }
function getXP(s = state) {
const missionXP = missions.reduce((sum, m) => sum + (s.missions[m.id] ? m.xp : 0), 0);
return missionXP + (s.quizBest * 10);
}
function submittedCount() { return Object.values(state.missions).filter(Boolean).length; }
function unlockedBadges() { return badgeDefs.filter(b => b.test(state)); }
function icon(name, size = 20) {
const common = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const paths = {
flag: '<path d="M5 21V4m0 1c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',
book: '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5zM5 4.5v17M9 7h7M9 11h7"/>',
anchor: '<path d="M12 3v13.5a3.5 3.5 0 0 0 7 0V15M9 6h6M5 19l2.2 1.4A9 9 0 0 0 12 22a9 9 0 0 0 4.8-1.6L19 19"/><path d="M12 3 9.5 5.5M12 3l2.5 2.5"/>',
users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6m-3-3h6"/>',
compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8z"/>',
lightbulb: '<path d="M9 18h6m-5 3h4m-2-19a7 7 0 0 0-4 12.7c.6.4 1 1.1 1 1.8h6c0-.7.4-1.4 1-1.8A7 7 0 0 0 12 2z"/>',
map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
brain: '<path d="M12 18V5a3 3 0 0 0-5.8-1A3.5 3.5 0 0 0 4 10a3.5 3.5 0 0 0 2 6.5A3 3 0 0 0 12 18zM12 18V5a3 3 0 0 1 5.8-1A3.5 3.5 0 0 1 20 10a3.5 3.5 0 0 1-2 6.5A3 3 0 0 1 12 18z"/>',
star: '<path d="m12 2 2.5 6.2L21 9l-4.8 4.5 1.3 6.5L12 16.7 6.5 20l1.3-6.5L3 9l6.5-.8L12 2z"/>',
trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v5m-4 3h8m-7-3h6"/>'
};
return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" ${common}>${paths[name] || paths.star}</svg>`;
}
function showToast(message) {
const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
const titles = { dashboard: 'Your dashboard', missions: 'Mission Map', quiz: 'Quiz Arena', achievements: 'Achievements', progress: 'My Progress' };
function navigate(view) {
if (!titles[view]) return;
currentView = view;
document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
document.querySelectorAll('.nav-btn').forEach(b => {
const active = b.dataset.view === view; b.classList.toggle('active', active);
if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
});
$('topTitle').textContent = titles[view];
$('sidebar').classList.remove('open'); $('scrim').classList.remove('show');
window.scrollTo({ top: 0, behavior: 'smooth' });
renderAll();
}
function statusFor(id) { return state.missions[id] ? 'pending' : 'not-started'; }
function statusLabel(id) { return state.missions[id] ? 'Sent for review' : 'Not started'; }
function missionCard(m) {
const sent = !!state.missions[m.id];
return `<article class="card mission-card"><div class="mission-card-top"><div class="mission-symbol">${icon(m.icon,22)}</div><span class="status-pill ${sent ? 'status-pending' : 'status-new'}">${sent ? 'Awaiting officer' : 'Ready to explore'}</span></div><h3>${m.title}</h3><p>${m.description}</p><div class="mission-meta"><span>${m.time} · <strong>${m.xp} XP</strong></span><button class="btn ${sent ? 'btn-done' : 'btn-blue'} btn-small" data-mission="${m.id}" ${sent ? 'disabled' : ''}>${sent ? 'Submitted ✓' : 'View mission'}</button></div></article>`;
}
function renderDashboard() {
const done = submittedCount(); const percent = Math.round(done / missions.length * 100); const xp = getXP(); const badges = unlockedBadges().length;
$('progressRing').style.setProperty('--progress', `${percent * 3.6}deg`);
$('progressPercent').innerHTML = `${percent}%<span>MISSIONS SENT</span>`;
$('submittedCount').textContent = `${done} of ${missions.length}`;
$('statXp').textContent = xp; $('statMissions').textContent = `${done}/${missions.length}`; $('statBadges').textContent = badges; $('statQuiz').textContent = `${state.quizBest}/3`;
$('topXp').textContent = `${xp} XP`;
$('dashboardMissionList').innerHTML = missions.slice(0,3).map(m => `<div class="mission-row"><div class="mission-symbol">${icon(m.icon,21)}</div><div class="mission-info"><strong>${m.title}</strong><span>${state.missions[m.id] ? 'Sent for officer review' : `${m.category} · ${m.time}`}</span></div><span class="mission-reward">${state.missions[m.id] ? 'Sent ✓' : `+${m.xp} XP`}</span></div>`).join('');
}
function renderMissions() {
const filtered = missions.filter(m => currentFilter === 'all' || (currentFilter === 'pending' ? !!state.missions[m.id] : !state.missions[m.id]));
$('missionsGrid').innerHTML = filtered.length ? filtered.map(missionCard).join('') : '<div class="card empty-state" style="grid-column:1/-1">No missions in this filter yet. Try another view.</div>';
document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === currentFilter));
}
function submitMission(id) {
const m = missions.find(x => x.id === id); if (!m || state.missions[id]) return;
state.missions[id] = true; saveState(); renderAll(); showToast(`${m.title} sent for officer review · +${m.xp} practice XP`);
}
function renderAchievements() {
const earned = unlockedBadges(); $('achievementCount').textContent = `${earned.length} of ${badgeDefs.length} unlocked`;
$('achievementGrid').innerHTML = badgeDefs.map(b => {
const unlocked = b.test(state);
return `<article class="card achievement-card ${unlocked ? '' : 'locked'}"><div class="achievement-art">${icon(b.icon,30)}</div><h3>${b.title}</h3><p>${b.desc}</p><div class="achievement-state">${unlocked ? '✓ UNLOCKED' : 'LOCKED'}</div></article>`;
}).join('');
}
function renderProgress() {
$('progressXp').textContent = getXP(); $('progressSubmitted').textContent = `${submittedCount()} / ${missions.length}`;
$('progressRows').innerHTML = missions.map(m => `<div class="progress-table-row"><strong>${m.title}</strong><span><i class="status-pill ${state.missions[m.id] ? 'status-pending' : 'status-new'}" style="font-style:normal">${statusLabel(m.id)}</i></span><span>${state.missions[m.id] ? `+${m.xp} XP` : '—'}</span></div>`).join('');
}
function renderQuizQuestion() {
const q = quiz[questionIndex]; if (!q) return;
$('quizCount').textContent = `QUESTION ${questionIndex+1} OF ${quiz.length}`;
$('quizProgressBar').style.width = `${questionIndex/quiz.length*100}%`;
$('quizQuestion').textContent = q.q; $('quizFeedback').textContent = 'Choose the answer you think is best.';
$('quizNext').disabled = true; $('quizNext').textContent = 'Check answer';
$('answerList').innerHTML = q.a.map((a,i) => `<button class="answer-option" data-answer="${i}"><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${a}</span></button>`).join('');
selectedAnswer = null; answerChecked = false;
}
function chooseAnswer(i) {
if (answerChecked) return;
selectedAnswer = i;
document.querySelectorAll('.answer-option').forEach((b,idx) => b.classList.toggle('selected', idx === i));
$('quizNext').disabled = false;
}
function checkOrNext() {
if (!answerChecked) {
if (selectedAnswer === null) return;
const q = quiz[questionIndex]; answerChecked = true;
const correct = selectedAnswer === q.correct;
if (correct) quizSessionScore++;
quizSessionAnswers[questionIndex] = correct;
document.querySelectorAll('.answer-option').forEach((b,idx) => {
b.disabled = true;
if (idx === q.correct) b.classList.add('correct');
else if (idx === selectedAnswer) b.classList.add('wrong');
});
$('quizFeedback').textContent = `${correct ? 'Correct!' : 'Not quite.'} ${q.why}`;
$('quizFeedback').style.color = correct ? 'var(--green)' : '#9b542c';
$('quizNext').textContent = questionIndex === quiz.length - 1 ? 'See my results' : 'Next question';
} else if (questionIndex < quiz.length - 1) {
questionIndex++; renderQuizQuestion();
} else {
finishQuiz();
}
}
function finishQuiz() {
const previousBest = state.quizBest;
state.quizBest = Math.max(state.quizBest, quizSessionScore);
state.quizFinished = true;
saveState(); renderAll();
$('quizQuestionArea').innerHTML = `<div style="text-align:center;padding:17px 5px 8px"><div class="achievement-art" style="margin-bottom:15px">${icon('trophy',32)}</div><div class="quiz-question-count">PRACTICE ROUND COMPLETE</div><h2 class="quiz-question" style="margin:10px 0 7px">Nice work, Recruit!</h2><p style="font-size:12px;color:var(--muted);line-height:1.6">You answered <strong>${quizSessionScore} out of ${quiz.length}</strong> questions correctly. Your best score is saved on this device.</p><div style="font:800 28px Manrope;color:var(--navy);margin:14px 0 3px">${quizSessionScore * 10} XP</div><div class="muted-small">Practice points from this round</div><div style="margin-top:20px;display:flex;gap:9px;justify-content:center;flex-wrap:wrap"><button class="btn btn-blue" id="replayQuiz">Play again</button><button class="btn" style="background:#eef3f8;color:#52677e" id="quizToProgress">View progress</button></div></div>`;
$('quizProgressBar').style.width = '100%'; $('quizCount').textContent = 'ROUND COMPLETE';
$('replayQuiz').addEventListener('click', startQuiz); $('quizToProgress').addEventListener('click', () => navigate('progress'));
showToast(`Quiz complete · ${quizSessionScore} correct`);
}
function startQuiz() { questionIndex = 0; selectedAnswer = null; answerChecked = false; quizSessionScore = 0; quizSessionAnswers = []; $('quizQuestionArea').innerHTML = `<h2 class="quiz-question" id="quizQuestion"></h2><div class="answer-list" id="answerList"></div><div class="quiz-footer"><div class="feedback" id="quizFeedback" aria-live="polite"></div><button class="btn btn-blue btn-small" id="quizNext" disabled>Check answer</button></div>`; $('quizNext').addEventListener('click', checkOrNext); renderQuizQuestion(); }
function renderAll() {
renderDashboard(); renderMissions(); renderAchievements(); renderProgress();
if (currentView === 'quiz' && !$('quizQuestion')) startQuiz();
}
document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => navigate(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.go)));
$('missionsGrid').addEventListener('click', e => { const btn = e.target.closest('[data-mission]'); if (btn) { const m = missions.find(x => x.id === btn.dataset.mission); showMissionDetails(m); } });
$('dashboardMissionList').addEventListener('click', e => { const row = e.target.closest('.mission-row'); if (row) navigate('missions'); });
function showMissionDetails(m) {
if (!m) return;
const submitted = !!state.missions[m.id];
const html = `<div style="max-width:570px;margin:0 auto"><div class="card" style="padding:23px"><div class="mission-symbol" style="width:52px;height:52px">${icon(m.icon,25)}</div><div class="muted-small" style="margin-top:15px;text-transform:uppercase;letter-spacing:1px;font-weight:800">${m.category}</div><h2 style="font:800 21px Manrope;margin:8px 0">${m.title}</h2><p style="color:var(--muted);font-size:12px;line-height:1.65">${m.description}</p><div style="background:#f6f8fb;border-radius:12px;padding:14px;margin:17px 0"><div style="font-size:10px;color:var(--blue);font-weight:800;margin-bottom:7px">YOUR TASK</div><div style="font-size:12px;line-height:1.65">${m.detail}</div></div><div class="mission-meta"><span>${m.time} · <strong>${m.xp} practice XP</strong></span><span class="status-pill ${submitted?'status-pending':'status-new'}">${submitted?'Awaiting officer':'Not submitted'}</span></div><p style="font-size:10px;color:var(--muted);line-height:1.55;margin:14px 0">When you have completed this practice activity, submit it as ready for an officer to review. This demo does not record evidence or confirm official award completion.</p><div style="display:flex;gap:9px;flex-wrap:wrap"><button class="btn ${submitted?'btn-done':'btn-blue'}" id="detailSubmit" ${submitted?'disabled':''}>${submitted?'Sent for review ✓':'Mark practice complete & submit'}</button><button class="btn" id="detailBack" style="background:#eef3f8;color:#52677e">Back to missions</button></div></div></div>`;
$('missionsGrid').innerHTML = html;
$('detailSubmit')?.addEventListener('click', () => { submitMission(m.id); renderMissions(); });
$('detailBack')?.addEventListener('click', renderMissions);
}
$('missionFilters').addEventListener('click', e => { const b=e.target.closest('[data-filter]'); if (!b) return; currentFilter=b.dataset.filter; renderMissions(); });
$('quizNext').addEventListener('click', checkOrNext);
$('quizQuestionArea').addEventListener('click', e => { const b=e.target.closest('[data-answer]'); if (b) chooseAnswer(Number(b.dataset.answer)); });
$('resetProgress').addEventListener('click', () => {
if (!confirm('Reset all Target Quest demo progress on this device?')) return;
state = structuredClone(defaultState); saveState(); currentFilter='all'; renderAll(); startQuiz(); showToast('Demo progress has been reset.');
});
$('menuToggle').addEventListener('click', () => { $('sidebar').classList.add('open'); $('scrim').classList.add('show'); });
$('scrim').addEventListener('click', () => { $('sidebar').classList.remove('open'); $('scrim').classList.remove('show'); });
$('todayDate').textContent = new Intl.DateTimeFormat(undefined, { weekday:'long', month:'short', day:'numeric' }).format(new Date());
renderAll(); startQuiz();
})();
