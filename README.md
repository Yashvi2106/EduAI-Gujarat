# EduAI Gujarat – AI-Powered Personalized Learning & Teacher Assistant Platform
### IBM Challenge 20 – Education Domain

---

## Overview

An **Agentic AI platform** built with **IBM Granite LLM** (via IBM watsonx.ai) and **IBM Cloud** that personalizes student learning, assists teachers in lesson planning, automates assessments, and provides actionable class-wide analytics — specifically designed for **rural and government schools in Gujarat**.

---

## 5 AI Agents

| Agent | Description |
|-------|-------------|
| 🎯 **Personalized Learning Recommendation** | Creates individualized learning paths based on student performance, learning style, and knowledge gaps using OER & IBM SkillsBuild |
| 📚 **AI Lesson Plan & Content Generation** | Generates comprehensive lesson plans with activities, Gujarat rural context, and differentiated strategies |
| 📊 **Student Performance & Learning Analytics** | Analyzes class-wide data to identify at-risk students, learning trends, and provides actionable insights |
| ✅ **Automated Assessment & Feedback** | Generates balanced assessments (MCQ, short-answer, HOT questions) and provides personalized student feedback |
| 🤝 **Teacher Assistant & Classroom Support** | Reduces administrative workload with parent letters, progress reports, and classroom management strategies |

---

## Technology Stack

- **IBM Granite LLM** (`ibm/granite-13b-instruct-v2`) via **IBM watsonx.ai**
- **IBM Cloud** – hosting and AI services
- **IBM SkillsBuild** – referenced learning resources for students and teachers
- **Open Educational Resources (OER)** – integrated into recommendations
- **Python / Flask** – backend REST API
- **Vanilla JS + CSS** – lightweight responsive frontend

---

## Project Structure

```
ibmproject/
├── app.py                  # Flask app + all 5 AI agent endpoints
├── requirements.txt        # Python dependencies
├── .env.example            # Environment variable template
├── test_agents.py          # Agent validation tests
├── templates/
│   └── index.html          # Main HTML shell
└── static/
    ├── css/
    │   └── style.css       # Full UI stylesheet
    └── js/
        └── main.js         # SPA frontend (all 5 agent UIs)
```

---

## Setup & Run

### 1. Clone & Install
```bash
pip install -r requirements.txt
```

### 2. Configure IBM Credentials
```bash
cp .env.example .env
# Edit .env with your IBM API Key, Project ID, and watsonx.ai URL
```

### 3. Run the Platform
```bash
python app.py
```

Visit `http://localhost:5000`

---

## API Endpoints

| Method | Endpoint | Agent |
|--------|----------|-------|
| GET  | `/api/health` | Health check |
| GET  | `/api/dashboard/summary` | Dashboard stats |
| POST | `/api/agent/personalized-learning` | Agent 1 |
| POST | `/api/agent/lesson-plan` | Agent 2 |
| POST | `/api/agent/analytics` | Agent 3 |
| POST | `/api/agent/assessment` | Agent 4 (generate) |
| POST | `/api/agent/assessment` (mode=evaluate) | Agent 4 (feedback) |
| POST | `/api/agent/teacher-assistant` | Agent 5 |

---

## Sample API Usage

```python
import requests

# Agent 1 – Personalized Learning
resp = requests.post("http://localhost:5000/api/agent/personalized-learning", json={
    "student_name": "Arjun Patel",
    "grade": "7",
    "subject": "Mathematics",
    "weak_topics": ["Fractions", "Geometry"],
    "strong_topics": ["Algebra"],
    "learning_style": "visual",
    "past_score": 62
})
print(resp.json()["result"])

# Agent 2 – Lesson Plan
resp = requests.post("http://localhost:5000/api/agent/lesson-plan", json={
    "subject": "Science",
    "grade": "7",
    "topic": "Photosynthesis",
    "duration": "45 minutes",
    "classroom_size": 35,
    "available_resources": "blackboard, charts, textbook"
})
print(resp.json()["result"])

# Agent 3 – Analytics
resp = requests.post("http://localhost:5000/api/agent/analytics", json={
    "class_name": "Class 7A",
    "subject": "Mathematics",
    "students": [
        {"name": "Arjun Patel",   "test1": 72, "test2": 68, "test3": 75, "attendance": 88, "homework_completion": 80},
        {"name": "Meera Desai",   "test1": 40, "test2": 38, "test3": 35, "attendance": 65, "homework_completion": 45}
    ]
})
print(resp.json()["result"])
```

---

## IBM Cloud Deployment

```bash
# Install IBM Cloud CLI and Cloud Foundry plugin
ibmcloud login
ibmcloud target --cf
ibmcloud cf push eduai-gujarat
```

---

## Challenge Alignment

| Challenge Requirement | Implementation |
|-----------------------|----------------|
| Personalize student learning | Agent 1 – Learning Recommendation |
| Assist in lesson planning | Agent 2 – Lesson Plan Generator |
| Real-time student insights | Agent 3 – Analytics Agent |
| Automate assessment & feedback | Agent 4 – Assessment Agent |
| Reduce teacher workload | Agent 5 – Teacher Assistant |
| IBM SkillsBuild integration | Referenced in Agents 1 & 5 |
| OER integration | Referenced in Agent 1 |
| IBM Granite LLM | All 5 agents |
| IBM Cloud | Deployment ready |
