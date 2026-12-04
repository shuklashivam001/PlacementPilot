# PlacementPilot – An Agentic AI Platform for Personalized Placement Preparation

PlacementPilot is an AI-powered web platform designed to help students prepare systematically for campus placements and job opportunities. It provides personalized placement preparation by analyzing job descriptions, evaluating resumes, conducting online assessments, and providing AI-based mock interviews.

The platform integrates Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), and agentic workflows to deliver an organized and personalized placement preparation experience.

## 🎯 Project Objectives

- Help students identify the skills and knowledge required for specific job roles.
- Analyze resumes and identify skill gaps according to job descriptions.
- Provide structured aptitude, technical MCQ, and coding practice.
- Conduct AI-powered technical and HR mock interviews.
- Provide a RAG-based learning assistant with supporting source references.
- Generate personalized preparation plans based on student performance.
- Track preparation progress, scores, strengths, and weaknesses.

## ✨ Key Features

### 1. Job Description Analyzer
- Analyze company job descriptions.
- Identify required technical and non-technical skills.
- Extract eligibility criteria.
- Identify placement selection stages.
- Generate role-specific preparation topics.

### 2. Resume Analyzer
- Upload and analyze student resumes.
- Extract skills, education, and project information.
- Compare resume skills with job requirements.
- Identify missing skills and skill gaps.
- Provide targeted improvement recommendations.
- Generate project-based interview questions.

### 3. Online Assessment Module
- Aptitude practice questions.
- Technical multiple-choice questions.
- Coding practice.
- Structured online assessments.
- Performance evaluation and score tracking.

### 4. AI-Based Mock Interview
- AI-powered technical mock interviews.
- AI-powered HR mock interviews.
- Resume-based and job-profile-based questions.
- Relevant follow-up questions.
- Evaluation of student responses.
- Structured interview feedback and improvement suggestions.

### 5. RAG-Based Learning Assistant
- Answer technical questions using curated study materials.
- Retrieve relevant information from the knowledge base.
- Generate context-based responses using an LLM.
- Provide supporting source references.

### 6. Agentic Preparation Planner
- Analyze online assessment results.
- Identify weak areas and improvement opportunities.
- Consider AI interview feedback.
- Recommend personalized learning and practice activities.
- Update preparation tasks according to student performance.

### 7. Student Dashboard
- Personalized preparation roadmap.
- Assessment scores and performance.
- Strengths and weaknesses.
- Learning recommendations.
- Preparation progress tracking.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Frontend Technologies | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| AI Backend | Python, FastAPI |
| Database | MongoDB |
| Large Language Model | LLM API |
| AI Frameworks | LangChain, LangGraph |
| Vector Database | Chroma |
| Version Control | Git, GitHub |
| Development Environment | Visual Studio Code |

## 🏗️ Proposed System Architecture

The platform will use a modular architecture consisting of a frontend application, a backend service, an AI service, and databases.

```text
                 Student
                    |
                    v
             React + Vite
              Frontend
                    |
                    v
             Node.js + Express
               Backend
                    |
          +---------+---------+
          |                   |
          v                   v
       MongoDB           Python FastAPI
      Database             AI Service
                               |
                   +-----------+-----------+
                   |           |           |
                   v           v           v
                 LLM API   LangChain    LangGraph
                               |
                               v
                         Chroma Vector DB
```

## 📁 Project Structure

```text
PlacementPilot/
│
├── frontend/
│
├── backend/
│
├── ai-service/
│
├── docs/
│
├── .gitignore
│
└── README.md
```

*The project structure will be expanded as individual modules are developed.*

## ⚙️ Software Requirements

- Windows or Linux operating system.
- Minimum 8 GB RAM recommended.
- Visual Studio Code.
- Node.js.
- Python.
- MongoDB.
- Git and GitHub.
- Modern web browser.
- Internet connection.
- Access to an LLM API.

## 🚀 Project Development

The project will be developed in the following phases:

1. Requirement Analysis and Project Planning
2. Technology Learning and Environment Setup
3. UI/UX Design, Database and System Design
4. Job Description and Resume Analyzer
5. Online Assessment Module
6. AI-Based Mock Interview Module
7. RAG-Based Learning Assistant
8. Agentic Preparation Planner and Dashboard Integration
9. Testing, Deployment and Documentation

## 👥 Project Team

**Project Group:** 300

**Project Members:**

1. Nitin Awasthi
2. Shivam Shukla
3. Aditya Saxena
4. Adarsh Gupta
5. Kamal

**Project Supervisor:** Dr. Abhay Pratap Singh Bhadauria

**Department:** Department of Computer Engineering & Applications

**University:** GLA University, Mathura

**Academic Session:** B.Tech. CSE 2026–27

## 💡 Innovation

- Job-description-driven personalized preparation roadmaps.
- Resume-to-job skill-gap analysis.
- Adaptive AI mock interviews with relevant follow-up questions.
- RAG-based technical learning assistant with source references.
- Agentic preparation planner that adapts to student performance.

## 🎯 Project Goal

The primary goal of PlacementPilot is to bring multiple placement preparation activities together into one accessible platform, helping students prepare more effectively for campus recruitment and job opportunities through personalized recommendations and AI-powered guidance.

**Note:** PlacementPilot will use an existing Large Language Model through an API rather than training a language model from scratch.

---

*PlacementPilot – Prepare Smarter. Practice Better. Get Placement Ready.*