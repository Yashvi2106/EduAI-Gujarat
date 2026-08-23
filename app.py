# -*- coding: utf-8 -*-
import os
import json
import re
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from ibm_watsonx_ai import Credentials
from ibm_watsonx_ai.foundation_models import ModelInference
from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
from dotenv import load_dotenv
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"

print("Loading ENV:", ENV_FILE)
print("ENV exists:", ENV_FILE.exists())

load_dotenv(ENV_FILE, override=True)

print("API:", "FOUND" if os.getenv("IBM_API_KEY") else "MISSING")
print("PROJECT:", os.getenv("IBM_PROJECT_ID"))
print("URL:", os.getenv("IBM_WATSONX_URL"))
print("VERSION:", os.getenv("VERSION"))

app = Flask(__name__)
CORS(app)

# ─── Credential helpers ───────────────────────────────────────────────────────

PLACEHOLDERS = {
    "your_ibm_api_key_here",
    "your_project_id_here",
    "",
    None
}


def _cred_issues():
    """Return a list of human-readable problems with the current .env values."""
    issues = []

    api_key = os.getenv("IBM_API_KEY")
    project_id = os.getenv("IBM_PROJECT_ID")
    url = os.getenv("IBM_WATSONX_URL", "")
    version = os.getenv("VERSION")

    if api_key in PLACEHOLDERS:
        issues.append(
            "IBM_API_KEY is missing or still set to the placeholder value."
        )
    elif len(api_key.strip()) < 20:
        issues.append(
            "IBM_API_KEY looks too short — make sure you copied it in full."
        )

    if project_id in PLACEHOLDERS:
        issues.append(
            "IBM_PROJECT_ID is missing or still set to the placeholder value."
        )

    if not url.startswith("https://"):
        issues.append(
            "IBM_WATSONX_URL is missing or malformed."
        )

    return issues
# ─── IBM Watson/Granite LLM Setup ────────────────────────────────────────────

def get_model():
    creds = Credentials(
        url=os.getenv("IBM_WATSONX_URL", "https://us-south.ml.cloud.ibm.com"),
        api_key=os.getenv("IBM_API_KEY")
    )
    model = ModelInference(
        model_id=os.getenv("IBM_MODEL_ID", "ibm/granite-3-8b-instruct"),
        credentials=creds,
        project_id=os.getenv("IBM_PROJECT_ID"),
        params={
            GenParams.MAX_NEW_TOKENS: 1024,
            GenParams.TEMPERATURE: 0.7,
            GenParams.TOP_P: 0.9,
            GenParams.REPETITION_PENALTY: 1.1
        }
    )
    return model


def call_granite(prompt: str) -> str:
    # Fast-fail with a clear message before even calling IBM
    issues = _cred_issues()
    if issues:
        return (
            "CREDENTIAL ERROR — please fix your .env file:\n\n"
            + "\n".join(f"  • {i}" for i in issues)
            + "\n\nSteps:\n"
            "  1. Open ibmproject\\.env in a text editor\n"
            "  2. Set IBM_API_KEY  = your real IBM Cloud API key\n"
            "     (cloud.ibm.com -> Manage -> Access (IAM) -> API keys)\n"
            "  3. Set IBM_PROJECT_ID = your watsonx.ai project ID\n"
            "     (dataplatform.cloud.ibm.com -> project -> Manage tab)\n"
            "  4. Set IBM_WATSONX_URL = https://us-south.ml.cloud.ibm.com\n"
            "     (your IAM calls are hitting the Frankfurt cluster)\n"
            "  5. Save the file and restart: python app.py"
        )
    try:
        model = get_model()
        response = model.generate_text(prompt=prompt)
        return response.strip()
    except Exception as e:
        return f"[LLM Error] {str(e)}"


# ─── Credential test endpoint ─────────────────────────────────────────────────

@app.route("/api/test-credentials", methods=["GET"])
def test_credentials():
    issues = _cred_issues()
    if issues:
        return jsonify({
            "status": "error",
            "message": "One or more credentials are invalid or missing.",
            "issues": issues,
            "fix": {
                "IBM_API_KEY":    "cloud.ibm.com -> Manage -> Access (IAM) -> API keys -> Create",
                "IBM_PROJECT_ID": "dataplatform.cloud.ibm.com -> your project -> Manage tab -> Project ID",
                "IBM_WATSONX_URL":"Use https://us-south.ml.cloud.ibm.com"
            }
        }), 400

    # Try a real lightweight ping to IBM IAM
    try:
        model = get_model()
        # generate a minimal test prompt
        result = model.generate_text(prompt="Say OK")
        return jsonify({"status": "ok", "message": "Credentials are valid. IBM Granite responded.", "sample": result})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# ─── AGENT 1: Personalized Learning Recommendation Agent ─────────────────────

@app.route("/api/agent/personalized-learning", methods=["POST"])
def personalized_learning():
    data = request.json
    student_name = data.get("student_name", "Student")
    grade = data.get("grade", "5")
    subject = data.get("subject", "Mathematics")
    weak_topics = data.get("weak_topics", [])
    strong_topics = data.get("strong_topics", [])
    learning_style = data.get("learning_style", "visual")
    past_score = data.get("past_score", 60)

    weak_str = ", ".join(weak_topics) if weak_topics else "general concepts"
    strong_str = ", ".join(strong_topics) if strong_topics else "basic topics"

    prompt = f"""You are an expert AI Personalized Learning Recommendation Agent for rural and government schools in Gujarat, India.

Student Profile:
- Name: {student_name}
- Grade: {grade}
- Subject: {subject}
- Weak Topics: {weak_str}
- Strong Topics: {strong_str}
- Learning Style: {learning_style}
- Past Score: {past_score}%

Generate a detailed, personalized learning plan that includes:
1. A brief assessment of the student's current level
2. 5 specific learning recommendations with resources (from OER and IBM SkillsBuild where applicable)
3. A weekly study schedule (5 days)
4. 3 targeted practice exercises for weak topics
5. Motivational guidance

Format the response clearly with headings and bullet points."""

    result = call_granite(prompt)
    return jsonify({"agent": "Personalized Learning Recommendation", "result": result})


# ─── AGENT 2: AI Lesson Plan & Content Generation Agent ──────────────────────

@app.route("/api/agent/lesson-plan", methods=["POST"])
def lesson_plan():
    data = request.json
    subject = data.get("subject", "Science")
    grade = data.get("grade", "7")
    topic = data.get("topic", "Photosynthesis")
    duration = data.get("duration", "45 minutes")
    learning_objectives = data.get("learning_objectives", "")
    classroom_size = data.get("classroom_size", 30)
    available_resources = data.get("available_resources", "blackboard, textbook")

    prompt = f"""You are an expert AI Lesson Plan & Content Generation Agent designed for teachers in rural and government schools in Gujarat, India.

Lesson Details:
- Subject: {subject}
- Grade: {grade}
- Topic: {topic}
- Duration: {duration}
- Learning Objectives: {learning_objectives if learning_objectives else "To be determined by you"}
- Classroom Size: {classroom_size} students
- Available Resources: {available_resources}

Generate a comprehensive lesson plan that includes:
1. Clear Learning Objectives (3-5 objectives)
2. Introduction / Hook Activity (5 minutes)
3. Main Teaching Content with step-by-step explanation
4. Interactive Activities and Group Work
5. Real-world Examples relevant to Gujarat rural context
6. Assessment Questions (5 questions - mix of MCQ and short answer)
7. Homework Assignment
8. Differentiated learning strategies for advanced and struggling students
9. Teacher Notes and Tips

Format clearly with time allocations for each section."""

    result = call_granite(prompt)
    return jsonify({"agent": "Lesson Plan & Content Generation", "result": result})


# ─── AGENT 3: Student Performance & Learning Analytics Agent ─────────────────

@app.route("/api/agent/analytics", methods=["POST"])
def analytics():
    data = request.json
    class_name = data.get("class_name", "Class 7A")
    subject = data.get("subject", "Mathematics")
    students = data.get("students", [])

    # Build student performance string
    if students:
        student_str = "\n".join(
            [f"  - {s.get('name','Student')}: Test1={s.get('test1',0)}%, Test2={s.get('test2',0)}%, "
             f"Test3={s.get('test3',0)}%, Attendance={s.get('attendance',0)}%, "
             f"Homework={s.get('homework_completion',0)}%"
             for s in students]
        )
    else:
        student_str = "  - No student data provided. Generate sample analysis for a class of 30 students."

    prompt = f"""You are an expert AI Student Performance & Learning Analytics Agent for schools in Gujarat, India.

Class: {class_name}
Subject: {subject}

Student Performance Data:
{student_str}

Analyze the data and provide:
1. CLASS OVERVIEW: Overall performance statistics (average, highest, lowest scores)
2. PERFORMANCE TIERS: Categorize students into High (>75%), Average (50-75%), Needs Support (<50%)
3. AT-RISK STUDENTS: Identify students who need immediate intervention (low scores + poor attendance)
4. TOPIC-WISE GAPS: Common areas where the class is struggling
5. TREND ANALYSIS: Learning progression over the three tests
6. ACTIONABLE INSIGHTS: 5 specific recommendations for the teacher
7. PARENT COMMUNICATION SUGGESTIONS: Key points to communicate to parents
8. PREDICTED OUTCOMES: Expected performance in next assessment if current trend continues

Format with clear sections, tables where appropriate, and highlight critical findings."""

    result = call_granite(prompt)
    return jsonify({"agent": "Student Performance & Learning Analytics", "result": result})


# ─── AGENT 4: Automated Assessment & Feedback Agent ──────────────────────────

@app.route("/api/agent/assessment", methods=["POST"])
def assessment():
    data = request.json
    subject = data.get("subject", "Science")
    grade = data.get("grade", "8")
    topic = data.get("topic", "Newton's Laws")
    assessment_type = data.get("assessment_type", "quiz")
    num_questions = data.get("num_questions", 10)
    student_answer = data.get("student_answer", "")
    question_paper = data.get("question_paper", "")
    mode = data.get("mode", "generate")  # "generate" or "evaluate"

    if mode == "generate":
        prompt = f"""You are an expert AI Automated Assessment Agent for schools in Gujarat, India.

Generate a {assessment_type} for:
- Subject: {subject}
- Grade: {grade}
- Topic: {topic}
- Number of Questions: {num_questions}

Create a well-balanced assessment with:
1. Multiple Choice Questions (40% of questions) - with 4 options each and answer key
2. Short Answer Questions (30% of questions)
3. Application/Problem-solving Questions (20% of questions)
4. One HOT (Higher Order Thinking) question (10%)

For each question provide:
- The question
- Marks allocated
- Expected answer / answer key
- Bloom's taxonomy level

Also include marking rubric and estimated completion time."""

    else:  # evaluate mode
        prompt = f"""You are an expert AI Automated Assessment & Feedback Agent.

Subject: {subject}, Grade: {grade}, Topic: {topic}

Question Paper:
{question_paper if question_paper else "General assessment on " + topic}

Student's Answer:
{student_answer if student_answer else "Student has not submitted an answer yet."}

Provide detailed automated feedback:
1. SCORE: Estimated score with justification
2. CORRECT RESPONSES: What the student answered correctly
3. INCORRECT/INCOMPLETE: Specific gaps in understanding
4. MISCONCEPTIONS IDENTIFIED: Common misconceptions in the answers
5. PERSONALIZED FEEDBACK: Encouraging, constructive feedback addressed to the student
6. IMPROVEMENT SUGGESTIONS: 3 specific things the student should study/practice
7. NEXT STEPS: Recommended resources and exercises

Write the student feedback in a supportive, encouraging tone appropriate for school students."""

    result = call_granite(prompt)
    return jsonify({"agent": "Automated Assessment & Feedback", "result": result})


# ─── AGENT 5: Teacher Assistant & Classroom Support Agent ────────────────────

@app.route("/api/agent/teacher-assistant", methods=["POST"])
def teacher_assistant():
    data = request.json
    query_type = data.get("query_type", "general")
    teacher_query = data.get("query", "")
    subject = data.get("subject", "")
    grade = data.get("grade", "")
    context = data.get("context", "")

    type_prompts = {
        "parent_communication": "drafting professional parent communication letters/messages",
        "admin_report": "generating administrative reports and documentation",
        "classroom_management": "providing classroom management strategies",
        "differentiated_instruction": "creating differentiated instruction strategies",
        "professional_development": "recommending professional development resources via IBM SkillsBuild",
        "general": "assisting with general teaching queries"
    }

    task_desc = type_prompts.get(query_type, type_prompts["general"])

    prompt = f"""You are an expert AI Teacher Assistant & Classroom Support Agent designed for teachers in rural and government schools in Gujarat, India.

Teacher's Request:
- Task Type: {query_type.replace('_', ' ').title()}
- Subject: {subject if subject else 'Not specified'}
- Grade: {grade if grade else 'Not specified'}
- Query: {teacher_query if teacher_query else 'Please provide general assistance'}
- Additional Context: {context if context else 'None'}

You are specialized in {task_desc}.

Please provide comprehensive assistance that:
1. Directly addresses the teacher's specific query
2. Provides practical, immediately usable solutions
3. Considers the constraints of rural/government schools (limited resources, large classrooms, diverse learning levels)
4. Includes templates or examples where applicable
5. References relevant IBM SkillsBuild or Open Educational Resources where helpful
6. Reduces administrative burden on the teacher

Provide a detailed, actionable response formatted for easy use."""

    result = call_granite(prompt)
    return jsonify({"agent": "Teacher Assistant & Classroom Support", "result": result})


# ─── Dashboard Summary ────────────────────────────────────────────────────────

@app.route("/api/dashboard/summary", methods=["GET"])
def dashboard_summary():
    return jsonify({
        "platform": "AI-Powered Personalized Learning & Teacher Assistant Platform",
        "challenge": "IBM Challenge 20 – Education",
        "technology": ["IBM Granite LLM", "IBM watsonx.ai", "IBM Cloud"],
        "agents": [
            {
                "id": 1,
                "name": "Personalized Learning Recommendation Agent",
                "description": "Creates individualized learning paths based on student performance, learning style, and knowledge gaps",
                "icon": "🎯",
                "status": "active"
            },
            {
                "id": 2,
                "name": "AI Lesson Plan & Content Generation Agent",
                "description": "Generates comprehensive lesson plans with activities, assessments, and differentiated strategies",
                "icon": "📚",
                "status": "active"
            },
            {
                "id": 3,
                "name": "Student Performance & Learning Analytics Agent",
                "description": "Analyzes class-wide performance data to identify at-risk students and learning trends",
                "icon": "📊",
                "status": "active"
            },
            {
                "id": 4,
                "name": "Automated Assessment & Feedback Agent",
                "description": "Generates assessments and provides personalized feedback on student responses",
                "icon": "✅",
                "status": "active"
            },
            {
                "id": 5,
                "name": "Teacher Assistant & Classroom Support Agent",
                "description": "Reduces administrative workload with drafting, reporting, and classroom management support",
                "icon": "🤝",
                "status": "active"
            }
        ],
        "stats": {
            "schools_supported": 450,
            "students_benefited": 18500,
            "teachers_assisted": 620,
            "lessons_generated": 3240
        }
    })


# ─── Health Check ─────────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "platform": "EduAI Gujarat", "version": "1.0.0"})


# ─── Serve Frontend ───────────────────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
