import "dotenv/config";
import { analyseResume } from "@/lib/ats";

analyseResume(
  `Sakshi Kadu
935-693-4562 • kadusakshi945@gmail.com • LinkedIn • GitHub • LeetCode
Summary
Aspiring Software Developer and Computer Science undergraduate with 500+ DSA problem solved, full-stack
development, and databases, building applications using React.js, Next.js, Node.js, RAG, and LLM prompting.
National hackathon finalist (Top 30, MIT-WPU) with hands-on experience in Git-based team workflows and a
focus on scalable software solutions.
Education
Yeshwantrao Chavan College of Engineering, Nagpur Aug 2023 – June 2027
B.Tech in Computer Science & Engineering (CSE) | Minor in Data Science CGPA: 8.7
Dr. Ambedkar College, Nagpur 2021 – 2023
Higher Secondary Certificate (HSC) 89.33%
Experience
Software Developer Volunteer, Hasnain Energy Private Limited Aug 2025 – Apr 2026
- Contributed to a distributed team’s codebase using Git/GitHub, working through feature branches and pull
requests to deliver deployment-ready code.
- Diagnosed and resolved LF/CRLF line-ending inconsistencies that caused repeated merge conflicts, standardizing
line endings across the team’s repository.
Projects
1. MockMind AI – AI-Powered Career Preparation Platform • Next.js, Groq (Llama 3.3-70b), Pinecone, Clerk
• Built a RAG pipeline with Pinecone over a shared knowledge-base index, grounding both interview questions
and ATS resume–JD analysis in retrieved context.
• Developed a voice-based mock interview module (Web Speech API) with adaptive, difficulty-calibrated
questioning using prompt-engineered Groq LLMs.
• Developed an ATS keyword-matching engine for resume-JD comparison, with RAG-powered analysis and
anti-fabrication resume rewrites.
• Modeled schemas with Prisma ORM (PostgreSQL/Neon) and integrated Clerk for secure authentication.
2. ShieldHer– Dynamic Women Safety Network• React.js, Node.js, Express.js, MongoDB, Twilio API | Live Demo
• Developed backend REST APIs using Node.js and Express.js for an emergency-tracking web application
supporting voice-triggered distress alerts upto 5km range.
• Integrated Twilio APIs to trigger real-time SMS and voice call alerts with live geolocation data to 3 contacts.
• Designed NoSQL schemas in MongoDB for storing and retrieving user profile and contact data.
3. AI-Enabled Precision Agriculture System • ESP32, IoT, Computer Vision • Ongoing
• Contributing to a 5-member team building an IoT-based precision agriculture system combining soil sensors,
computer vision, and ML for plant health analysis.
• Designed the frontend UI structure and contributed to the system workflow connecting sensor data, AI-based
analysis, and automated actuation.
• Authored research documentation covering system architecture and the integration of a MobileNetV2-based
plant-disease classification module.
Technical Skills
Languages: C++, JavaScript, SQL, Python (Basics)
Backend: Node.js, Express.js, REST APIs
Frontend React.js, Next.js, Tailwind CSS, Bootstrap, HTML/CSS
AI/GenAI: RAG, Pinecone, Prompt Engineering
Databases: Prisma, MongoDB, PostgreSQL
Core CS: OOP, DBMS, OS, Computer Networks
Tools: Git, GitHub, Postman, VS Code
Achievements & Hackathons
• Problem Solving: Solved 500+ DSA problems across LeetCode, CodeChef, and GeeksforGeeks.
• National Hackathon Finalist: Ranked among the Top 30 teams at MIT-WPU, Pune.
• Regional Recognitions: Ranked Top 20 at the Elite Women’s Hackathon.
• Cloud Certification: Completed the Google Cloud Arcade Program track.
• Event Lead, YASH (YCCE Annual function) - Led an event Avishkar(science Exhibition), coordinating 50 teams.`,
  "MERN Stack Developer",
).then((r) => console.log(JSON.stringify(r, null, 2)));
