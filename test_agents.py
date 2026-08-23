# -*- coding: utf-8 -*-
"""
Test script for EduAI Gujarat - IBM Challenge 20
Validates all 5 AI agent endpoints (requires running Flask server)
"""
import requests
import json

BASE = "http://localhost:5000"

def sep(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print('='*60)

def check(resp, agent_name):
    if resp.status_code == 200:
        data = resp.json()
        result = data.get("result", "")
        preview = result[:120] + "..." if len(result) > 120 else result
        print(f"✅ {agent_name}: OK")
        print(f"   Preview: {preview}")
    else:
        print(f"❌ {agent_name}: HTTP {resp.status_code}")
        print(f"   {resp.text[:200]}")

# ── Health Check ──────────────────────────────────────────────
sep("Health Check")
r = requests.get(f"{BASE}/api/health")
print(f"Status: {r.json()}")

# ── Dashboard ─────────────────────────────────────────────────
sep("Dashboard Summary")
r = requests.get(f"{BASE}/api/dashboard/summary")
data = r.json()
print(f"Platform: {data.get('platform')}")
print(f"Agents:   {[a['name'] for a in data.get('agents',[])]}")

# ── Agent 1: Personalized Learning ───────────────────────────
sep("Agent 1 – Personalized Learning Recommendation")
r = requests.post(f"{BASE}/api/agent/personalized-learning", json={
    "student_name":  "Arjun Patel",
    "grade":         "7",
    "subject":       "Mathematics",
    "weak_topics":   ["Fractions", "Geometry", "Word Problems"],
    "strong_topics": ["Algebra", "Basic Arithmetic"],
    "learning_style": "visual",
    "past_score":    62
})
check(r, "Personalized Learning")

# ── Agent 2: Lesson Plan ──────────────────────────────────────
sep("Agent 2 – AI Lesson Plan & Content Generation")
r = requests.post(f"{BASE}/api/agent/lesson-plan", json={
    "subject":            "Science",
    "grade":              "7",
    "topic":              "Photosynthesis",
    "duration":           "45 minutes",
    "classroom_size":     35,
    "available_resources":"blackboard, charts, textbook"
})
check(r, "Lesson Plan")

# ── Agent 3: Analytics ────────────────────────────────────────
sep("Agent 3 – Student Performance & Learning Analytics")
r = requests.post(f"{BASE}/api/agent/analytics", json={
    "class_name": "Class 7A",
    "subject":    "Mathematics",
    "students": [
        {"name": "Arjun Patel",  "test1": 72, "test2": 68, "test3": 75, "attendance": 88, "homework_completion": 80},
        {"name": "Priya Shah",   "test1": 55, "test2": 50, "test3": 48, "attendance": 72, "homework_completion": 60},
        {"name": "Ravi Kumar",   "test1": 88, "test2": 92, "test3": 90, "attendance": 95, "homework_completion": 95},
        {"name": "Meera Desai",  "test1": 40, "test2": 38, "test3": 35, "attendance": 65, "homework_completion": 45},
        {"name": "Vivek Joshi",  "test1": 63, "test2": 70, "test3": 74, "attendance": 85, "homework_completion": 78},
    ]
})
check(r, "Analytics")

# ── Agent 4: Assessment – Generate ───────────────────────────
sep("Agent 4 – Automated Assessment (Generate Mode)")
r = requests.post(f"{BASE}/api/agent/assessment", json={
    "subject":         "Science",
    "grade":           "8",
    "topic":           "Newton's Laws of Motion",
    "assessment_type": "quiz",
    "num_questions":   10,
    "mode":            "generate"
})
check(r, "Assessment – Generate")

# ── Agent 4: Assessment – Evaluate ───────────────────────────
sep("Agent 4 – Automated Assessment (Evaluate Mode)")
r = requests.post(f"{BASE}/api/agent/assessment", json={
    "subject":       "Science",
    "grade":         "8",
    "topic":         "Newton's Laws of Motion",
    "mode":          "evaluate",
    "question_paper":"Q1: What is Newton's First Law? Q2: Give an example of Newton's Third Law.",
    "student_answer":"Q1: An object stays at rest unless a force is applied. Q2: When we push a wall the wall pushes back."
})
check(r, "Assessment – Evaluate")

# ── Agent 5: Teacher Assistant ────────────────────────────────
sep("Agent 5 – Teacher Assistant & Classroom Support")
r = requests.post(f"{BASE}/api/agent/teacher-assistant", json={
    "query_type": "parent_communication",
    "subject":    "Mathematics",
    "grade":      "7",
    "query":      "Write a parent letter about Meera's declining performance and attendance issues",
    "context":    "Meera has missed 8 classes, scored 35% in last test, was previously scoring 60%"
})
check(r, "Teacher Assistant")

print(f"\n{'='*60}")
print("  All tests completed!")
print('='*60)
