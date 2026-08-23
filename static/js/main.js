/* ── EduAI Gujarat – Main Application ────────────────────────── */

const API = '';  // same origin

// ── State ──────────────────────────────────────────────────────
let currentPage = 'dashboard';
let weakTags = [];
let strongTags = [];
let studentRows = [
  { name: 'Arjun Patel',   test1: 72, test2: 68, test3: 75, attendance: 88, homework_completion: 80 },
  { name: 'Priya Shah',    test1: 55, test2: 50, test3: 48, attendance: 72, homework_completion: 60 },
  { name: 'Ravi Kumar',    test1: 88, test2: 92, test3: 90, attendance: 95, homework_completion: 95 },
  { name: 'Meera Desai',   test1: 40, test2: 38, test3: 35, attendance: 65, homework_completion: 45 },
  { name: 'Vivek Joshi',   test1: 63, test2: 70, test3: 74, attendance: 85, homework_completion: 78 },
];

// ── Boot ───────────────────────────────────────────────────────
document.getElementById('app').innerHTML = buildShell();
attachNavListeners();
renderDashboard();
loadDashboardStats();

// ── Shell ──────────────────────────────────────────────────────
function buildShell() {
  return `
  <header>
    <div class="logo">
      <div class="logo-icon">🎓</div>
      EduAI Gujarat
    </div>
    <nav>
      <button class="nav-btn active" data-page="dashboard">Dashboard</button>
      <button class="nav-btn" data-page="learning">Personalized Learning</button>
      <button class="nav-btn" data-page="lesson">Lesson Plans</button>
      <button class="nav-btn" data-page="analytics">Analytics</button>
      <button class="nav-btn" data-page="assessment">Assessment</button>
      <button class="nav-btn" data-page="teacher">Teacher Assistant</button>
    </nav>
    <div class="ibm-badge">
      <span class="dot"></span>
      IBM Granite LLM
    </div>
  </header>
  <main>
    <div id="page-dashboard"  class="page active"></div>
    <div id="page-learning"   class="page"></div>
    <div id="page-lesson"     class="page"></div>
    <div id="page-analytics"  class="page"></div>
    <div id="page-assessment" class="page"></div>
    <div id="page-teacher"    class="page"></div>
  </main>
  <footer>
    &copy; 2025 EduAI Gujarat &mdash; Powered by IBM Granite LLM &amp; IBM watsonx.ai &nbsp;|&nbsp; IBM Challenge 20 &ndash; Education
  </footer>`;
}

// ── Navigation ─────────────────────────────────────────────────
function attachNavListeners() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.dataset.page;
      navigateTo(page);
    });
  });
}

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById(`page-${page}`);
  if (el) {
    el.classList.add('active');
    if (!el.dataset.rendered) {
      renderPage(page, el);
      el.dataset.rendered = '1';
    }
  }
}

function renderPage(page, el) {
  switch(page) {
    case 'dashboard':  renderDashboard();  break;
    case 'learning':   renderLearning(el); break;
    case 'lesson':     renderLesson(el);   break;
    case 'analytics':  renderAnalytics(el);break;
    case 'assessment': renderAssessment(el);break;
    case 'teacher':    renderTeacher(el);  break;
  }
}

// ── DASHBOARD ─────────────────────────────────────────────────
function renderDashboard() {
  const el = document.getElementById('page-dashboard');
  el.innerHTML = `
    <div class="hero">
      <h1>AI-Powered <span>Personalized Learning</span> &amp; Teacher Assistant Platform</h1>
      <p>Empowering teachers and students in Gujarat's rural and government schools with IBM Granite LLM-powered AI agents that personalize learning, automate assessments, and reduce teacher workload.</p>
      <div class="tech-stack">
        <span class="tech-tag primary">IBM Granite LLM</span>
        <span class="tech-tag primary">IBM watsonx.ai</span>
        <span class="tech-tag primary">IBM Cloud</span>
        <span class="tech-tag">Flask / Python</span>
        <span class="tech-tag">IBM SkillsBuild</span>
        <span class="tech-tag">Open Educational Resources</span>
        <span class="tech-tag">Agentic AI</span>
      </div>
    </div>

    <div class="stats-grid" id="stats-grid">
      <div class="stat-card"><div class="num">–</div><div class="label">Schools Supported</div></div>
      <div class="stat-card"><div class="num">–</div><div class="label">Students Benefited</div></div>
      <div class="stat-card"><div class="num">–</div><div class="label">Teachers Assisted</div></div>
      <div class="stat-card"><div class="num">–</div><div class="label">Lessons Generated</div></div>
    </div>

    <p class="section-title">AI Agents</p>
    <div class="agents-grid">
      ${agentCard('🎯','Personalized Learning Recommendation Agent','Creates individualized learning paths based on performance, learning style, and knowledge gaps using OER and IBM SkillsBuild.','learning')}
      ${agentCard('📚','AI Lesson Plan & Content Generation Agent','Generates comprehensive lesson plans with activities, real-world Gujarat context, and differentiated strategies.','lesson')}
      ${agentCard('📊','Student Performance & Learning Analytics Agent','Analyzes class-wide data to identify at-risk students, trend patterns, and actionable insights.','analytics')}
      ${agentCard('✅','Automated Assessment & Feedback Agent','Generates balanced assessments (MCQ, short-answer, HOT questions) and provides detailed personalized feedback.','assessment')}
      ${agentCard('🤝','Teacher Assistant & Classroom Support Agent','Reduces administrative burden with parent communication, reports, and classroom management support.','teacher')}
    </div>`;

  el.querySelectorAll('.agent-card').forEach(card => {
    card.addEventListener('click', () => navigateTo(card.dataset.target));
  });
}

function agentCard(icon, title, desc, target) {
  return `
    <div class="agent-card" data-target="${target}">
      <div class="agent-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${desc}</p>
      <div class="agent-status">Active &mdash; IBM Granite LLM</div>
    </div>`;
}

async function loadDashboardStats() {
  try {
    const r = await fetch(`${API}/api/dashboard/summary`);
    const data = await r.json();
    const stats = data.stats;
    const grid = document.getElementById('stats-grid');
    if (!grid) return;
    const nums = grid.querySelectorAll('.num');
    const vals = [stats.schools_supported, stats.students_benefited, stats.teachers_assisted, stats.lessons_generated];
    nums.forEach((el, i) => animateNum(el, vals[i]));
  } catch(e) {}
}

function animateNum(el, target) {
  let current = 0;
  const step = Math.ceil(target / 40);
  const t = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current.toLocaleString();
    if (current >= target) clearInterval(t);
  }, 30);
}

// ── AGENT 1: PERSONALIZED LEARNING ───────────────────────────
function renderLearning(el) {
  el.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="navigateTo('dashboard')">← Back</button>
      <div class="agent-icon-lg">🎯</div>
      <h2>Personalized Learning Recommendation Agent</h2>
    </div>

    <div class="form-card">
      <h3>Student Profile</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Student Name</label>
          <input type="text" id="pl-name" placeholder="e.g. Arjun Patel" value="Arjun Patel"/>
        </div>
        <div class="form-group">
          <label>Grade / Class</label>
          <select id="pl-grade">
            ${[...Array(10)].map((_,i)=>`<option value="${i+1}" ${i+4===8?'selected':''}>Grade ${i+1}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Subject</label>
          <select id="pl-subject">
            <option>Mathematics</option><option>Science</option><option>English</option>
            <option>Social Studies</option><option>Hindi</option><option>Gujarati</option>
          </select>
        </div>
        <div class="form-group">
          <label>Learning Style</label>
          <select id="pl-style">
            <option value="visual">Visual (diagrams, charts)</option>
            <option value="auditory">Auditory (listening)</option>
            <option value="reading">Reading / Writing</option>
            <option value="kinesthetic">Kinesthetic (hands-on)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Past Score (%)</label>
          <input type="number" id="pl-score" min="0" max="100" value="62"/>
        </div>
        <div class="form-group">
          <label>Weak Topics (press Enter to add)</label>
          <div id="weak-container"></div>
        </div>
        <div class="form-group span2">
          <label>Strong Topics (press Enter to add)</label>
          <div id="strong-container"></div>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" id="pl-submit">
          🎯 Generate Learning Plan
        </button>
        <span id="pl-loading" style="display:none; color:var(--muted); font-size:0.85rem;">⏳ IBM Granite is thinking…</span>
      </div>
    </div>

    <div class="response-panel">
      <div class="response-header">
        <h3>Personalized Learning Plan</h3>
        <div class="response-meta">
          <span class="meta-tag">IBM Granite LLM</span>
          <button class="copy-btn" onclick="copyResponse('pl-response')">Copy</button>
        </div>
      </div>
      <div class="response-body" id="pl-response">
        <div class="response-placeholder">
          <div class="placeholder-icon">🎯</div>
          <p>Fill in the student profile and click Generate to create a personalized learning plan</p>
        </div>
      </div>
    </div>`;

  // Tag inputs
  buildTagInput('weak-container',  weakTags,   'e.g. Fractions');
  buildTagInput('strong-container', strongTags, 'e.g. Algebra');

  document.getElementById('pl-submit').addEventListener('click', async () => {
    const payload = {
      student_name: v('pl-name'),
      grade:        v('pl-grade'),
      subject:      v('pl-subject'),
      learning_style: v('pl-style'),
      past_score:   parseInt(v('pl-score')) || 60,
      weak_topics:  weakTags.slice(),
      strong_topics: strongTags.slice()
    };
    await callAgent('/api/agent/personalized-learning', payload, 'pl-response', 'pl-submit', 'pl-loading');
  });
}

// ── AGENT 2: LESSON PLAN ─────────────────────────────────────
function renderLesson(el) {
  el.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="navigateTo('dashboard')">← Back</button>
      <div class="agent-icon-lg">📚</div>
      <h2>AI Lesson Plan &amp; Content Generation Agent</h2>
    </div>

    <div class="form-card">
      <h3>Lesson Details</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Subject</label>
          <select id="lp-subject">
            <option>Mathematics</option><option>Science</option><option>English</option>
            <option>Social Studies</option><option>Hindi</option><option>Gujarati</option><option>Computer Science</option>
          </select>
        </div>
        <div class="form-group">
          <label>Grade</label>
          <select id="lp-grade">
            ${[...Array(10)].map((_,i)=>`<option value="${i+1}" ${i===6?'selected':''}>Grade ${i+1}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Topic</label>
          <input type="text" id="lp-topic" placeholder="e.g. Photosynthesis" value="Photosynthesis"/>
        </div>
        <div class="form-group">
          <label>Duration</label>
          <select id="lp-duration">
            <option>30 minutes</option><option selected>45 minutes</option>
            <option>60 minutes</option><option>90 minutes</option>
          </select>
        </div>
        <div class="form-group">
          <label>Classroom Size</label>
          <input type="number" id="lp-classsize" value="35" min="5" max="100"/>
        </div>
        <div class="form-group">
          <label>Available Resources</label>
          <input type="text" id="lp-resources" value="blackboard, textbook, charts" placeholder="e.g. blackboard, projector, lab"/>
        </div>
        <div class="form-group span2">
          <label>Learning Objectives (optional – leave blank for AI to define)</label>
          <textarea id="lp-objectives" placeholder="e.g. Students will understand how plants make food using sunlight..."></textarea>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" id="lp-submit">📚 Generate Lesson Plan</button>
        <span id="lp-loading" style="display:none; color:var(--muted); font-size:0.85rem;">⏳ IBM Granite is thinking…</span>
      </div>
    </div>

    <div class="response-panel">
      <div class="response-header">
        <h3>Generated Lesson Plan</h3>
        <div class="response-meta">
          <span class="meta-tag">IBM Granite LLM</span>
          <button class="copy-btn" onclick="copyResponse('lp-response')">Copy</button>
        </div>
      </div>
      <div class="response-body" id="lp-response">
        <div class="response-placeholder">
          <div class="placeholder-icon">📚</div>
          <p>Fill in the lesson details and click Generate to create a comprehensive lesson plan</p>
        </div>
      </div>
    </div>`;

  document.getElementById('lp-submit').addEventListener('click', async () => {
    const payload = {
      subject:           v('lp-subject'),
      grade:             v('lp-grade'),
      topic:             v('lp-topic'),
      duration:          v('lp-duration'),
      classroom_size:    parseInt(v('lp-classsize')) || 35,
      available_resources: v('lp-resources'),
      learning_objectives: v('lp-objectives')
    };
    await callAgent('/api/agent/lesson-plan', payload, 'lp-response', 'lp-submit', 'lp-loading');
  });
}

// ── AGENT 3: ANALYTICS ───────────────────────────────────────
function renderAnalytics(el) {
  el.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="navigateTo('dashboard')">← Back</button>
      <div class="agent-icon-lg">📊</div>
      <h2>Student Performance &amp; Learning Analytics Agent</h2>
    </div>

    <div class="form-card">
      <h3>Class Configuration</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Class Name</label>
          <input type="text" id="an-class" value="Class 7A"/>
        </div>
        <div class="form-group">
          <label>Subject</label>
          <select id="an-subject">
            <option>Mathematics</option><option>Science</option><option>English</option>
            <option>Social Studies</option><option>Hindi</option>
          </select>
        </div>
      </div>
    </div>

    <div class="form-card">
      <h3>Student Data</h3>
      <div class="table-wrapper">
        <table id="student-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Test 1 (%)</th>
              <th>Test 2 (%)</th>
              <th>Test 3 (%)</th>
              <th>Attendance (%)</th>
              <th>Homework (%)</th>
            </tr>
          </thead>
          <tbody id="student-tbody"></tbody>
        </table>
        <button class="add-row-btn" id="add-row-btn">+ Add Student</button>
      </div>
      <div class="form-actions" style="margin-top:16px;">
        <button class="btn btn-primary" id="an-submit">📊 Analyze Performance</button>
        <span id="an-loading" style="display:none; color:var(--muted); font-size:0.85rem;">⏳ IBM Granite is thinking…</span>
      </div>
    </div>

    <div class="response-panel">
      <div class="response-header">
        <h3>Analytics Report</h3>
        <div class="response-meta">
          <span class="meta-tag">IBM Granite LLM</span>
          <button class="copy-btn" onclick="copyResponse('an-response')">Copy</button>
        </div>
      </div>
      <div class="response-body" id="an-response">
        <div class="response-placeholder">
          <div class="placeholder-icon">📊</div>
          <p>Enter student data and click Analyze to get class-wide performance insights</p>
        </div>
      </div>
    </div>`;

  renderStudentTable();

  document.getElementById('add-row-btn').addEventListener('click', () => {
    studentRows.push({ name: '', test1: '', test2: '', test3: '', attendance: '', homework_completion: '' });
    renderStudentTable();
  });

  document.getElementById('an-submit').addEventListener('click', async () => {
    collectStudentRows();
    const payload = {
      class_name: v('an-class'),
      subject:    v('an-subject'),
      students:   studentRows.filter(s => s.name.trim())
    };
    await callAgent('/api/agent/analytics', payload, 'an-response', 'an-submit', 'an-loading');
  });
}

function renderStudentTable() {
  const tbody = document.getElementById('student-tbody');
  if (!tbody) return;
  tbody.innerHTML = studentRows.map((s, i) => `
    <tr>
      <td><input type="text"   class="sr-name" data-i="${i}" value="${s.name}"               placeholder="Student name"/></td>
      <td><input type="number" class="sr-t1"   data-i="${i}" value="${s.test1}"  min="0" max="100" placeholder="0-100"/></td>
      <td><input type="number" class="sr-t2"   data-i="${i}" value="${s.test2}"  min="0" max="100" placeholder="0-100"/></td>
      <td><input type="number" class="sr-t3"   data-i="${i}" value="${s.test3}"  min="0" max="100" placeholder="0-100"/></td>
      <td><input type="number" class="sr-att"  data-i="${i}" value="${s.attendance}"  min="0" max="100" placeholder="0-100"/></td>
      <td><input type="number" class="sr-hw"   data-i="${i}" value="${s.homework_completion}" min="0" max="100" placeholder="0-100"/></td>
    </tr>`).join('');
}

function collectStudentRows() {
  document.querySelectorAll('#student-tbody tr').forEach((row, i) => {
    studentRows[i] = {
      name:                row.querySelector('.sr-name').value,
      test1:               parseFloat(row.querySelector('.sr-t1').value)   || 0,
      test2:               parseFloat(row.querySelector('.sr-t2').value)   || 0,
      test3:               parseFloat(row.querySelector('.sr-t3').value)   || 0,
      attendance:          parseFloat(row.querySelector('.sr-att').value)  || 0,
      homework_completion: parseFloat(row.querySelector('.sr-hw').value)   || 0
    };
  });
}

// ── AGENT 4: ASSESSMENT ──────────────────────────────────────
function renderAssessment(el) {
  el.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="navigateTo('dashboard')">← Back</button>
      <div class="agent-icon-lg">✅</div>
      <h2>Automated Assessment &amp; Feedback Agent</h2>
    </div>

    <div class="form-card">
      <h3>Mode</h3>
      <div class="mode-toggle">
        <button class="mode-btn active" id="mode-generate" onclick="switchAssessMode('generate')">Generate Assessment</button>
        <button class="mode-btn" id="mode-evaluate" onclick="switchAssessMode('evaluate')">Evaluate Answer</button>
      </div>
    </div>

    <div class="form-card">
      <h3>Assessment Details</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Subject</label>
          <select id="as-subject">
            <option>Mathematics</option><option selected>Science</option><option>English</option>
            <option>Social Studies</option><option>Hindi</option>
          </select>
        </div>
        <div class="form-group">
          <label>Grade</label>
          <select id="as-grade">
            ${[...Array(10)].map((_,i)=>`<option value="${i+1}" ${i===7?'selected':''}>Grade ${i+1}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Topic</label>
          <input type="text" id="as-topic" value="Newton's Laws of Motion"/>
        </div>
        <div class="form-group" id="as-type-group">
          <label>Assessment Type</label>
          <select id="as-type">
            <option value="quiz">Quiz</option>
            <option value="unit test">Unit Test</option>
            <option value="worksheet">Worksheet</option>
            <option value="homework">Homework</option>
          </select>
        </div>
        <div class="form-group" id="as-numq-group">
          <label>Number of Questions</label>
          <input type="number" id="as-numq" value="10" min="3" max="30"/>
        </div>
        <div class="form-group span2" id="as-qpaper-group" style="display:none;">
          <label>Question Paper (for evaluation)</label>
          <textarea id="as-qpaper" rows="4" placeholder="Paste the question paper here..."></textarea>
        </div>
        <div class="form-group span2" id="as-answer-group" style="display:none;">
          <label>Student's Answer (for evaluation)</label>
          <textarea id="as-answer" rows="5" placeholder="Paste the student's answer here..."></textarea>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" id="as-submit">✅ Generate Assessment</button>
        <span id="as-loading" style="display:none; color:var(--muted); font-size:0.85rem;">⏳ IBM Granite is thinking…</span>
      </div>
    </div>

    <div class="response-panel">
      <div class="response-header">
        <h3 id="as-response-title">Assessment / Feedback</h3>
        <div class="response-meta">
          <span class="meta-tag">IBM Granite LLM</span>
          <button class="copy-btn" onclick="copyResponse('as-response')">Copy</button>
        </div>
      </div>
      <div class="response-body" id="as-response">
        <div class="response-placeholder">
          <div class="placeholder-icon">✅</div>
          <p>Configure the assessment and click Generate to create questions or evaluate a student answer</p>
        </div>
      </div>
    </div>`;

  document.getElementById('as-submit').addEventListener('click', async () => {
    const mode = document.getElementById('mode-generate').classList.contains('active') ? 'generate' : 'evaluate';
    const payload = {
      subject:         v('as-subject'),
      grade:           v('as-grade'),
      topic:           v('as-topic'),
      assessment_type: v('as-type'),
      num_questions:   parseInt(v('as-numq')) || 10,
      mode,
      question_paper:  v('as-qpaper') || '',
      student_answer:  v('as-answer') || ''
    };
    const label = mode === 'generate' ? '✅ Generate Assessment' : '✅ Evaluate Answer';
    document.getElementById('as-submit').textContent = label;
    await callAgent('/api/agent/assessment', payload, 'as-response', 'as-submit', 'as-loading');
  });
}

function switchAssessMode(mode) {
  document.getElementById('mode-generate').classList.toggle('active', mode === 'generate');
  document.getElementById('mode-evaluate').classList.toggle('active', mode === 'evaluate');
  document.getElementById('as-type-group').style.display  = mode === 'generate' ? '' : 'none';
  document.getElementById('as-numq-group').style.display  = mode === 'generate' ? '' : 'none';
  document.getElementById('as-qpaper-group').style.display = mode === 'evaluate' ? '' : 'none';
  document.getElementById('as-answer-group').style.display = mode === 'evaluate' ? '' : 'none';
  const btn = document.getElementById('as-submit');
  if (btn) btn.textContent = mode === 'generate' ? '✅ Generate Assessment' : '✅ Evaluate Answer';
}

// ── AGENT 5: TEACHER ASSISTANT ───────────────────────────────
function renderTeacher(el) {
  el.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="navigateTo('dashboard')">← Back</button>
      <div class="agent-icon-lg">🤝</div>
      <h2>Teacher Assistant &amp; Classroom Support Agent</h2>
    </div>

    <div class="form-card">
      <h3>Task Details</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Task Type</label>
          <select id="ta-type">
            <option value="general">General Query</option>
            <option value="parent_communication">Parent Communication Letter</option>
            <option value="admin_report">Administrative Report</option>
            <option value="classroom_management">Classroom Management Strategy</option>
            <option value="differentiated_instruction">Differentiated Instruction</option>
            <option value="professional_development">Professional Development (IBM SkillsBuild)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Subject (if applicable)</label>
          <select id="ta-subject">
            <option value="">– Not Applicable –</option>
            <option>Mathematics</option><option>Science</option><option>English</option>
            <option>Social Studies</option><option>Hindi</option><option>Gujarati</option>
          </select>
        </div>
        <div class="form-group">
          <label>Grade (if applicable)</label>
          <select id="ta-grade">
            <option value="">– Not Applicable –</option>
            ${[...Array(10)].map((_,i)=>`<option value="${i+1}">Grade ${i+1}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>&nbsp;</label><!-- spacer -->
        </div>
        <div class="form-group span2">
          <label>Your Query / Request</label>
          <textarea id="ta-query" rows="4" placeholder="e.g. Write a parent communication letter about a student's declining performance and attendance..."></textarea>
        </div>
        <div class="form-group span2">
          <label>Additional Context (optional)</label>
          <textarea id="ta-context" rows="3" placeholder="e.g. Student name is Meera, Grade 6, has missed 8 days in last month..."></textarea>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <p style="font-size:0.8rem; color:var(--muted); margin-bottom:10px; text-transform:uppercase; letter-spacing:0.05em; font-weight:600;">Quick Templates</p>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${quickTemplate('📧 Parent Letter', 'parent_communication', "Write a professional parent letter informing about the student's below-average performance and requesting a meeting.")}
          ${quickTemplate('📋 Progress Report', 'admin_report', "Generate a monthly class progress report for submission to the school principal.")}
          ${quickTemplate('👥 Large Class Tips', 'classroom_management', "Suggest 5 effective strategies for managing a class of 45 students with diverse learning levels.")}
          ${quickTemplate('🎯 Mixed Ability Lesson', 'differentiated_instruction', "Create differentiated activities for a lesson on fractions for students with varying ability levels.")}
          ${quickTemplate('💡 IBM SkillsBuild', 'professional_development', "Recommend IBM SkillsBuild courses for a primary school teacher wanting to improve digital teaching skills.")}
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" id="ta-submit">🤝 Get Assistance</button>
        <span id="ta-loading" style="display:none; color:var(--muted); font-size:0.85rem;">⏳ IBM Granite is thinking…</span>
      </div>
    </div>

    <div class="response-panel">
      <div class="response-header">
        <h3>Teacher Assistant Response</h3>
        <div class="response-meta">
          <span class="meta-tag">IBM Granite LLM</span>
          <button class="copy-btn" onclick="copyResponse('ta-response')">Copy</button>
        </div>
      </div>
      <div class="response-body" id="ta-response">
        <div class="response-placeholder">
          <div class="placeholder-icon">🤝</div>
          <p>Select a task type, enter your query, and click Get Assistance</p>
        </div>
      </div>
    </div>`;

  document.getElementById('ta-submit').addEventListener('click', async () => {
    const payload = {
      query_type: v('ta-type'),
      subject:    v('ta-subject'),
      grade:      v('ta-grade'),
      query:      v('ta-query'),
      context:    v('ta-context')
    };
    await callAgent('/api/agent/teacher-assistant', payload, 'ta-response', 'ta-submit', 'ta-loading');
  });
}

function quickTemplate(label, type, query) {
  return `<button class="btn btn-secondary" style="font-size:0.8rem; padding:6px 12px;"
    onclick="applyTemplate('${type}','${escapeQT(query)}')">${label}</button>`;
}

function applyTemplate(type, query) {
  const typeEl = document.getElementById('ta-type');
  const queryEl = document.getElementById('ta-query');
  if (typeEl) typeEl.value = type;
  if (queryEl) queryEl.value = query;
}

function escapeQT(s) { return s.replace(/'/g, "\\'"); }

// ── SHARED HELPERS ───────────────────────────────────────────

function v(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

async function callAgent(endpoint, payload, responseId, btnId, loadingId) {
  const btn = document.getElementById(btnId);
  const loadEl = document.getElementById(loadingId);
  const resEl = document.getElementById(responseId);

  btn.disabled = true;
  loadEl.style.display = 'inline';
  resEl.innerHTML = `<div class="loading-container"><div class="spinner"></div><div class="loading-text">IBM Granite LLM is generating your response…</div></div>`;

  try {
    const resp = await fetch(`${API}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    const text = data.result || data.error || 'No response received.';
    resEl.innerHTML = `<div class="response-content">${escapeHtml(text)}</div>`;
  } catch(err) {
    resEl.innerHTML = `<div class="response-content" style="color:var(--danger);">Error: ${err.message}\n\nPlease ensure the Flask server is running and IBM credentials are configured in .env</div>`;
  } finally {
    btn.disabled = false;
    loadEl.style.display = 'none';
  }
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function copyResponse(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const text = el.innerText;
  navigator.clipboard.writeText(text).then(() => {
    const btn = el.closest('.response-panel').querySelector('.copy-btn');
    if (btn) { btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy', 2000); }
  });
}

// ── Tag Input ────────────────────────────────────────────────
function buildTagInput(containerId, tagArr, placeholder) {
  const container = document.getElementById(containerId);
  if (!container) return;
  renderTags(container, tagArr, placeholder);
}

function renderTags(container, tagArr, placeholder) {
  container.innerHTML = '';
  container.className = 'tags-input-container';

  tagArr.forEach((tag, i) => {
    const el = document.createElement('span');
    el.className = 'tag';
    el.textContent = tag;
    el.title = 'Click to remove';
    el.addEventListener('click', () => {
      tagArr.splice(i, 1);
      renderTags(container, tagArr, placeholder);
    });
    container.appendChild(el);
  });

  const inp = document.createElement('input');
  inp.type = 'text';
  inp.placeholder = placeholder;
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = inp.value.trim().replace(/,$/, '');
      if (val && !tagArr.includes(val)) {
        tagArr.push(val);
        renderTags(container, tagArr, placeholder);
      }
    }
  });
  container.appendChild(inp);
}
