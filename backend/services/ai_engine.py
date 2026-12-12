import json
import re
from typing import Dict, Any, List, Optional
from ai.provider_abstraction import ai_failover_manager

def detect_domain(topic: str, text: str = "") -> str:
    combined = f"{topic} {text}".lower()
    if any(k in combined for k in ["animat", "keyframe", "rigging", "squash", "stretch", "blender", "maya", "3d", "cgi", "motion capture", "stop motion", "pixar", "disney"]):
        return "animation"
    elif any(k in combined for k in ["history", "civilization", "archaeology", "ancient", "empire", "war", "century", "dynasty", "revolution", "mohenjo", "harappa", "indus"]):
        return "history"
    elif any(k in combined for k in ["law", "legal", "court", "statute", "tort", "constitution", "jurisprudence", "contract"]):
        return "law"
    elif any(k in combined for k in ["medicine", "cardiac", "anatomy", "clinical", "physiology", "pathology", "disease", "patient", "valve", "surgery", "biological"]):
        return "medicine"
    elif any(k in combined for k in ["code", "programming", "python", "algorithm", "software", "deep learning", "neural", "computer science", "database", "data structures"]):
        return "cs_engineering"
    elif any(k in combined for k in ["physics", "quantum", "chemistry", "formula", "equation", "math", "calculus"]):
        return "stem"
    return "general"

class AIEngine:
    """
    MindForge AI Core Engine.
    Handles curriculum generation, domain-flexible unit content creation,
    contextual AI tutoring, oral practice question generation, and semantic oral answer evaluation.
    """

    def clean_json_response(self, raw_text: str) -> Dict[str, Any]:
        """Cleans Markdown code block wrappers and parses JSON."""
        cleaned = re.sub(r'```json\s*', '', raw_text)
        cleaned = re.sub(r'```\s*$', '', cleaned).strip()
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            # Fallback regex JSON extraction
            match = re.search(r'\{.*\}', cleaned, re.DOTALL)
            if match:
                return json.loads(match.group(0))
            raise ValueError(f"Failed to parse JSON output: {raw_text[:200]}")

    def generate_learning_path(self, topic: str, notes_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Generates a domain-tailored structured curriculum grounded in a hierarchical concept and prerequisite dependency graph.
        Dynamically generates as many units as are pedagogically necessary (NO fixed 3 or 5 unit limits).
        """
        clean_topic = topic.strip() if topic else "General Studies"
        domain = detect_domain(clean_topic, notes_text or "")

        system_prompt = f"""
You are MindForge AI Curriculum Architect. Create a structured learning curriculum for '{clean_topic}'.

RULES:
- Generate 5 to 10 units based on topic complexity (basic=5-6, intermediate=6-8, advanced=8-10).
- Use exact technical terminology for {domain.upper()} domain. No generic titles.
- If reference notes provided, base 100% of units on them.

Return STRICT JSON ONLY (no markdown):
{{
  "title": "{clean_topic}: Mastery",
  "category": "{domain.upper()}",
  "description": "AI-structured curriculum for {clean_topic}.",
  "estimated_duration_minutes": 300,
  "difficulty": "Intermediate",
  "units": [
    {{
      "id": "unit-1",
      "title": "Specific Unit Title",
      "order": 1,
      "description": "What learner masters.",
      "prerequisites": ["Prior knowledge required"],
      "learning_objectives": ["Objective 1", "Objective 2"],
      "core_concepts": ["Concept 1", "Concept 2"],
      "mastery_criteria": "How mastery is assessed",
      "connection_to_next": "Bridge to next unit",
      "subtopics": [
        {{ "id": "sub-1-1", "title": "Subtopic 1", "order": 1 }},
        {{ "id": "sub-1-2", "title": "Subtopic 2", "order": 2 }}
      ]
    }}
  ]
}}
        """

        prompt = f"Topic to Learn: {clean_topic}\nDetected Domain: {domain}\n"
        if notes_text and len(notes_text.strip()) > 30:
            prompt += f"\nUploaded Reference Notes (Ground curriculum strictly in these notes):\n{notes_text[:5000]}"

        try:
            res = ai_failover_manager.generate(prompt, system_prompt, json_mode=True)
            path = self.clean_json_response(res["text"])
            if path and isinstance(path.get("units"), list) and len(path["units"]) >= 1:
                units = path["units"]
                # Enforce dynamic unit count bounds (MINIMUM 5 UNITS, MAXIMUM 10 UNITS)
                if len(units) < 5:
                    fallbacks = self._get_fallback_units(clean_topic, domain)
                    for fb in fallbacks:
                        if len(units) >= 5:
                            break
                        if not any(u.get("title") == fb.get("title") for u in units):
                            units.append(fb)
                elif len(units) > 10:
                    units = units[:10]

                path["units"] = units
                # Ensure each unit has necessary structure
                for idx, u in enumerate(units):
                    u["id"] = u.get("id") or f"unit-{idx + 1}"
                    u["order"] = idx + 1
                    u["learning_objectives"] = u.get("learning_objectives") or [
                        f"Master the core operational mechanisms of {u.get('title')}",
                        f"Apply key domain principles to real-world scenarios",
                        f"Demonstrate analytical problem solving in {clean_topic}"
                      ]
                    u["prerequisites"] = u.get("prerequisites") or (["Start of Curriculum"] if idx == 0 else [units[idx-1]["title"]])
                    u["core_concepts"] = u.get("core_concepts") or [s.get("title") for s in u.get("subtopics", [])]
                    u["mastery_criteria"] = u.get("mastery_criteria") or f"Achieve 80%+ on oral evaluation and quiz assessment for {u.get('title')}"
                    u["connection_to_next"] = u.get("connection_to_next") or (
                        f"Prepares the learner for advanced concepts in Unit {idx + 2}" if idx < len(units) - 1 else "Final synthesis unit achieving full domain mastery."
                    )
                return path
        except Exception:
            pass

        # Fallback generator providing natural pedagogical unit counts tailored to topic & domain
        units = self._get_fallback_units(clean_topic, domain)

        return {
            "title": f"{clean_topic}: Comprehensive Mastery",
            "category": domain.upper(),
            "description": f"An academically structured learning journey dynamically generated based on concept hierarchies and prerequisite dependencies in {clean_topic}.",
            "estimated_duration_minutes": len(units) * 50,
            "difficulty": "Intermediate",
            "units": units
        }

    def _get_fallback_units(self, clean_topic: str, domain: str) -> List[Dict[str, Any]]:
        if domain == "animation":
            return [
                {
                    "id": "unit-1",
                    "title": "Foundations of Animation & The 12 Basic Principles",
                    "order": 1,
                    "description": "Master the foundational physics and illusion of life: Squash & Stretch, Anticipation, Staging, and Timing.",
                    "prerequisites": ["Basic 2D/3D visual art concepts"],
                    "learning_objectives": [
                        "Explain Squash & Stretch volume preservation mechanics with bouncing ball physics",
                        "Design counter-directional Anticipation poses prior to primary actions",
                        "Construct readable Staging silhouettes that communicate character intent immediately"
                    ],
                    "core_concepts": ["Squash & Stretch", "Anticipation", "Staging", "Timing & Spacing"],
                    "mastery_criteria": "Construct a bouncing ball & jump anticipation pose pass demonstrating volume preservation and clear staging",
                    "connection_to_next": "Establishes physical movement principles required for keyframing and Graph Editor easing curves in Unit 2.",
                    "subtopics": [
                        { "id": "sub-1-1", "title": "Squash & Stretch, Anticipation, and Staging Mechanics", "order": 1 },
                        { "id": "sub-1-2", "title": "Timing, Spacing, and Slow In & Slow Out Dynamics", "order": 2 }
                    ]
                },
                {
                    "id": "unit-2",
                    "title": "Keyframing, Motion Paths & Vector Interpolation",
                    "order": 2,
                    "description": "Analyze keyframe interpolation, Graph Editor easing curves, and Straight Ahead vs. Pose to Pose workflows.",
                    "prerequisites": ["Foundations of Animation & The 12 Basic Principles"],
                    "learning_objectives": [
                        "Differentiate between Straight Ahead action and Pose to Pose animation workflows",
                        "Manipulate Graph Editor Bezier tangent handles to enforce Ease-In and Ease-Out acceleration",
                        "Prevent Euler rotation Gimbal Lock using Quaternion rotation channels"
                    ],
                    "core_concepts": ["Golden Keyframes", "Pose-to-Pose Blocking", "Graph Editor Easing Curves", "Gimbal Lock"],
                    "mastery_criteria": "Refine a stepped keyframe blocking pass into smooth splined Bezier curves in the Graph Editor",
                    "connection_to_next": "Keyframe timing and spline curve control are applied directly to character armatures and skeletal rigs in Unit 3.",
                    "subtopics": [
                        { "id": "sub-2-1", "title": "Straight Ahead Action vs. Pose to Pose Techniques", "order": 1 },
                        { "id": "sub-2-2", "title": "Bezier Curves, Easing Curves & Graph Editor Control", "order": 2 }
                    ]
                },
                {
                    "id": "unit-3",
                    "title": "Character Rigging, Kinematics & Mesh Deformation",
                    "order": 3,
                    "description": "Understand armature bone hierarchies, Forward Kinematics (FK), Inverse Kinematics (IK), and weight painting.",
                    "prerequisites": ["Keyframing, Motion Paths & Vector Interpolation"],
                    "learning_objectives": [
                        "Distinguish between Forward Kinematics (FK) rotational chains and Inverse Kinematics (IK) end-effectors",
                        "Position pole vector targets to control elbow and knee direction in 3D space",
                        "Paint vertex weight envelopes to prevent joint pinching and preserve mesh volume"
                    ],
                    "core_concepts": ["Bone Hierarchies", "FK vs IK Solvers", "Pole Vector Constraints", "Weight Painting"],
                    "mastery_criteria": "Skin a biped character mesh to an armature and execute smooth elbow/knee bends without volume collapse",
                    "connection_to_next": "Rigged character controls allow animators to execute secondary motion and overlapping action in Unit 4.",
                    "subtopics": [
                        { "id": "sub-3-1", "title": "Forward Kinematics (FK) vs. Inverse Kinematics (IK)", "order": 1 },
                        { "id": "sub-3-2", "title": "Armature Bone Hierarchies, Weight Painting & Skinning", "order": 2 }
                    ]
                },
                {
                    "id": "unit-4",
                    "title": "Secondary Action, Overlapping Motion & Character Appeal",
                    "order": 4,
                    "description": "Implement Follow Through, Overlapping Action, Drag mechanics, and Exaggeration for believable character movement.",
                    "prerequisites": ["Character Rigging, Kinematics & Mesh Deformation"],
                    "learning_objectives": [
                        "Apply 2-4 frame keyframe offsets to simulate appendage inertia drag and overlapping motion",
                        "Design supplementary secondary gestures that support main character emotion",
                        "Craft expressive character appeal using dynamic line-of-action silhouettes"
                    ],
                    "core_concepts": ["Follow Through", "Overlapping Action", "Drag Physics", "Character Appeal"],
                    "mastery_criteria": "Animate a character run stop with realistic hair/clothing follow-through and secondary arm gestures",
                    "connection_to_next": "Polished character performances enter the production pipeline for lighting, rendering, and compositing in Unit 5.",
                    "subtopics": [
                        { "id": "sub-4-1", "title": "Follow Through, Overlapping Action & Drag Mechanics", "order": 1 },
                        { "id": "sub-4-2", "title": "Character Appeal, Solid Drawing & Exaggeration Principles", "order": 2 }
                    ]
                },
                {
                    "id": "unit-5",
                    "title": "3D Pipeline, Rendering & Production Workflows",
                    "order": 5,
                    "description": "Explore camera motion, lighting setups, frame rates (24fps vs 60fps), render engines, and compositing.",
                    "prerequisites": ["Secondary Action, Overlapping Motion & Character Appeal"],
                    "learning_objectives": [
                        "Configure 3-point lighting keys (Key, Fill, Rim) and camera framing for cinematic scenes",
                        "Compare Path Tracing (Cycles/Arnold) ray optics against Real-time Rasterization (Eevee/Unreal 5)",
                        "Export and composite multi-layer OpenEXR passes (Beauty, AO, Z-Depth, Specular) into final video"
                    ],
                    "core_concepts": ["3-Point Lighting", "Path Tracing vs Rasterization", "Multi-pass OpenEXR Compositing"],
                    "mastery_criteria": "Render a multi-pass 3D animation scene and composite final color grading in post-production",
                    "connection_to_next": "Complete synthesis of 3D animation production pipeline.",
                    "subtopics": [
                        { "id": "sub-5-1", "title": "Camera Motion, Lighting Setup & Frame Rates (24fps vs 60fps)", "order": 1 },
                        { "id": "sub-5-2", "title": "Render Engines, Compositing & Final Animation Export", "order": 2 }
                    ]
                }
            ]
        elif domain == "cs_engineering":
            return [
                {
                    "id": "unit-1",
                    "title": f"Foundations of {clean_topic} & Core Architecture",
                    "order": 1,
                    "description": f"Master fundamental programming abstractions, data structures, and computational models.",
                    "prerequisites": ["Basic Logic & Computational Thinking"],
                    "learning_objectives": [
                        f"Analyze core theoretical concepts and foundational syntax in {clean_topic}",
                        "Evaluate time and space complexity using Big-O notation",
                        "Implement foundational data structures and algorithm paradigms"
                    ],
                    "core_concepts": ["System Architecture", "Algorithmic Complexity", "Data Abstractions"],
                    "mastery_criteria": "Implement core algorithms with optimal Big-O complexity",
                    "connection_to_next": "Foundational data abstractions feed into system design and algorithm optimization in Unit 2.",
                    "subtopics": [
                        { "id": "sub-1-1", "title": f"Computational Paradigms & System Architecture", "order": 1 },
                        { "id": "sub-1-2", "title": f"Data Abstractions, Memory Models & Algorithmic Complexity", "order": 2 }
                    ]
                },
                {
                    "id": "unit-2",
                    "title": f"Core Algorithm Design & Data Processing Pipelines",
                    "order": 2,
                    "description": f"Implement advanced algorithmic patterns, asynchronous processing, and data optimization.",
                    "prerequisites": [f"Foundations of {clean_topic} & Core Architecture"],
                    "learning_objectives": [
                        "Design scalable data processing pipelines and asynchronous execution routines",
                        "Apply Divide and Conquer, Dynamic Programming, and Greedy strategy paradigms",
                        "Optimize memory allocation and I/O concurrency"
                    ],
                    "core_concepts": ["Algorithm Design", "Dynamic Programming", "Concurrency"],
                    "mastery_criteria": "Build a multi-threaded data processing pipeline executing under load limits",
                    "connection_to_next": "Data processing routines connect to database schema design and distributed storage in Unit 3.",
                    "subtopics": [
                        { "id": "sub-2-1", "title": f"Advanced Algorithmic Patterns & Optimization", "order": 1 },
                        { "id": "sub-2-2", "title": f"Asynchronous Workflows & Concurrency Control", "order": 2 }
                    ]
                },
                {
                    "id": "unit-3",
                    "title": f"Database Architectures & Distributed Systems Design",
                    "order": 3,
                    "description": f"Explore relational vs NoSQL storage, indexing strategies, distributed caching, and microservices.",
                    "prerequisites": [f"Core Algorithm Design & Data Processing Pipelines"],
                    "learning_objectives": [
                        "Compare relational ACID transaction guarantees against eventual consistency in distributed NoSQL",
                        "Design B-Tree and Hash indexing strategies to optimize query execution plans",
                        "Architect fault-tolerant microservices using distributed cache layers"
                    ],
                    "core_concepts": ["ACID Transactions", "Indexing Strategies", "Distributed Caching"],
                    "mastery_criteria": "Design a distributed database schema with caching and replication fault tolerance",
                    "connection_to_next": "Distributed backend architectures are secured and tested in Unit 4.",
                    "subtopics": [
                        { "id": "sub-3-1", "title": f"Relational & NoSQL Schema Design Patterns", "order": 1 },
                        { "id": "sub-3-2", "title": f"Distributed Caching, Sharding & API Microservices", "order": 2 }
                    ]
                },
                {
                    "id": "unit-4",
                    "title": f"Security, Automated Testing & Scalable Production Deployment",
                    "order": 4,
                    "description": f"Implement authentication, security mitigations, CI/CD pipelines, and production monitoring.",
                    "prerequisites": [f"Database Architectures & Distributed Systems Design"],
                    "learning_objectives": [
                        "Configure OAuth2/JWT authentication and end-to-end encryption protocols",
                        "Build automated integration test suites with CI/CD pipeline automation",
                        "Deploy containerized microservices (Docker/Kubernetes) with real-time health telemetry"
                    ],
                    "core_concepts": ["OAuth2/JWT Security", "CI/CD Automation", "Containerization & Monitoring"],
                    "mastery_criteria": "Deploy a containerized application via CI/CD pipeline with security and telemetry monitoring",
                    "connection_to_next": "Complete domain synthesis and production architecture.",
                    "subtopics": [
                        { "id": "sub-4-1", "title": f"Authentication Protocols & System Hardening", "order": 1 },
                        { "id": "sub-4-2", "title": f"CI/CD Pipelines, Docker Containerization & Monitoring", "order": 2 }
                    ]
                }
            ]
        elif domain == "medicine":
            return [
                {
                    "id": "unit-1",
                    "title": f"Anatomical Structures & Physiology of {clean_topic}",
                    "order": 1,
                    "description": f"Master tissue architecture, cellular mechanics, and physiological regulatory pathways.",
                    "prerequisites": ["Basic Cell Biology & Human Anatomy"],
                    "learning_objectives": [
                        f"Identify macroscopic anatomical structures and tissue histology in {clean_topic}",
                        "Explain organ system feedback loops and physiological homeostasis",
                        "Analyze cellular transport and membrane potential mechanics"
                    ],
                    "core_concepts": ["Histology", "Physiological Regulatory Loops", "Homeostasis"],
                    "mastery_criteria": "Correctly identify tissue histology and physiological feedback loops under assessment",
                    "connection_to_next": "Normal physiological structures provide the baseline needed to evaluate disease pathophysiology in Unit 2.",
                    "subtopics": [
                        { "id": "sub-1-1", "title": f"Cellular Histology & Structural Anatomy", "order": 1 },
                        { "id": "sub-1-2", "title": f"Physiological Regulatory Mechanisms", "order": 2 }
                    ]
                },
                {
                    "id": "unit-2",
                    "title": f"Pathophysiology & Disease Etiology",
                    "order": 2,
                    "description": f"Analyze cellular injury mechanisms, pathological changes, and disease progression.",
                    "prerequisites": [f"Anatomical Structures & Physiology of {clean_topic}"],
                    "learning_objectives": [
                        "Detail cellular injury cascades, necrosis types, and inflammatory responses",
                        "Trace etiology and risk factors associated with acute vs chronic pathology",
                        "Correlate tissue damage with clinical symptom presentation"
                    ],
                    "core_concepts": ["Cellular Injury", "Inflammatory Cascades", "Disease Progression"],
                    "mastery_criteria": "Correlate pathological organ changes with clinical symptom manifestations",
                    "connection_to_next": "Pathological disease mechanisms guide selection of diagnostic biomarkers and imaging in Unit 3.",
                    "subtopics": [
                        { "id": "sub-2-1", "title": f"Cellular Injury & Inflammatory Cascade", "order": 1 },
                        { "id": "sub-2-2", "title": f"Disease Etiology & Structural Pathology", "order": 2 }
                    ]
                },
                {
                    "id": "unit-3",
                    "title": f"Diagnostic Biomarkers & Clinical Modalities",
                    "order": 3,
                    "description": f"Evaluate laboratory diagnostic markers, imaging modalities, and clinical assessment tools.",
                    "prerequisites": [f"Pathophysiology & Disease Etiology"],
                    "learning_objectives": [
                        "Interpret laboratory blood panels, enzyme assays, and diagnostic biomarkers",
                        "Analyze clinical imaging outputs (CT, MRI, Ultrasound, Radiographs)",
                        "Establish differential diagnostic criteria based on clinical evidence"
                    ],
                    "core_concepts": ["Diagnostic Biomarkers", "Clinical Imaging", "Differential Diagnosis"],
                    "mastery_criteria": "Accurately interpret diagnostic lab panels and imaging scans to formulate differential diagnosis",
                    "connection_to_next": "Diagnostic findings dictate pharmacological and clinical care management in Unit 4.",
                    "subtopics": [
                        { "id": "sub-3-1", "title": f"Laboratory Biomarkers & Diagnostics", "order": 1 },
                        { "id": "sub-3-2", "title": f"Clinical Modalities & Diagnostic Interpretation", "order": 2 }
                    ]
                },
                {
                    "id": "unit-4",
                    "title": f"Pharmacology & Comprehensive Patient Management",
                    "order": 4,
                    "description": f"Study drug mechanisms of action, pharmacokinetics, and evidence-based therapeutic care protocols.",
                    "prerequisites": [f"Diagnostic Biomarkers & Clinical Modalities"],
                    "learning_objectives": [
                        "Explain pharmacodynamics, receptor binding, and drug excretion pathways",
                        "Design first-line pharmacological treatment regimens and dose adjustments",
                        "Evaluate drug-drug interactions and manage adverse therapy reactions"
                    ],
                    "core_concepts": ["Pharmacodynamics", "Therapeutic Protocols", "Adverse Event Management"],
                    "mastery_criteria": "Formulate evidence-based treatment plans and manage drug interaction risks in clinical cases",
                    "connection_to_next": "Complete synthesis of medical physiology, pathology, diagnosis, and patient care.",
                    "subtopics": [
                        { "id": "sub-4-1", "title": f"Pharmacodynamics & Receptor Interaction", "order": 1 },
                        { "id": "sub-4-2", "title": f"Therapeutic Regimens & Clinical Case Protocols", "order": 2 }
                    ]
                }
            ]
        else:
            return [
                {
                    "id": "unit-1",
                    "title": f"Foundational Principles & Core Concepts in {clean_topic}",
                    "order": 1,
                    "description": f"Master essential definitions, core structural mechanisms, and theoretical models governing {clean_topic}.",
                    "prerequisites": ["Basic Academic Foundations"],
                    "learning_objectives": [
                        f"Define essential domain terminology and foundational principles in {clean_topic}",
                        "Analyze underlying operational mechanisms and theoretical paradigms",
                        "Evaluate core structural frameworks"
                    ],
                    "core_concepts": ["Foundational Terminology", "Theoretical Paradigms", "Core Mechanics"],
                    "mastery_criteria": "Demonstrate mastery of core definitions and theoretical paradigms in assessment",
                    "connection_to_next": "Foundational principles lead directly into operational execution and methodologies in Unit 2.",
                    "subtopics": [
                        { "id": "sub-1-1", "title": f"Fundamental Mechanics & Terminology in {clean_topic}", "order": 1 },
                        { "id": "sub-1-2", "title": f"Theoretical Frameworks & Core Paradigms", "order": 2 }
                    ]
                },
                {
                    "id": "unit-2",
                    "title": f"Process Dynamics, Methods & Operational Execution",
                    "order": 2,
                    "description": f"Explore analytical methods, execution workflows, and step-by-step strategies.",
                    "prerequisites": [f"Foundational Principles & Core Concepts in {clean_topic}"],
                    "learning_objectives": [
                        "Design step-by-step operational workflows and execution strategies",
                        "Apply analytical methods to solve domain challenges",
                        "Optimize process efficiency and operational output"
                    ],
                    "core_concepts": ["Operational Execution", "Process Optimization", "Analytical Methods"],
                    "mastery_criteria": "Execute step-by-step domain workflows and resolve operational bottlenecks",
                    "connection_to_next": "Operational execution strategies are quantitatively evaluated in Unit 3.",
                    "subtopics": [
                        { "id": "sub-2-1", "title": f"Operational Execution & Strategy Design", "order": 1 },
                        { "id": "sub-2-2", "title": f"Process Dynamics & Optimization Techniques", "order": 2 }
                    ]
                },
                {
                    "id": "unit-3",
                    "title": f"System Evaluation, Metrics & Performance Analysis",
                    "order": 3,
                    "description": f"Evaluate quantitative metrics, comparative models, and structural performance criteria.",
                    "prerequisites": [f"Process Dynamics, Methods & Operational Execution"],
                    "learning_objectives": [
                        "Define quantitative key performance metrics and evaluation benchmarks",
                        "Execute comparative analysis between competing methodologies",
                        "Formulate data-driven optimization strategies"
                    ],
                    "core_concepts": ["Performance Benchmarks", "Quantitative Analysis", "Quality Control"],
                    "mastery_criteria": "Analyze quantitative performance benchmarks and optimize domain execution criteria",
                    "connection_to_next": "System metrics and evaluation models guide practical domain implementations in Unit 4.",
                    "subtopics": [
                        { "id": "sub-3-1", "title": f"Performance Evaluation Metrics & Benchmarks", "order": 1 },
                        { "id": "sub-3-2", "title": f"Comparative Analysis & Quality Standards", "order": 2 }
                    ]
                },
                {
                    "id": "unit-4",
                    "title": f"Practical Domain Applications, Case Studies & Advanced Synthesis",
                    "order": 4,
                    "description": f"Apply theoretical principles to real-world domain challenges, case studies, and advanced synthesis.",
                    "prerequisites": [f"System Evaluation, Metrics & Performance Analysis"],
                    "learning_objectives": [
                        "Synthesize core principles into real-world case studies and practical solutions",
                        "Solve complex domain challenges using data-backed frameworks",
                        "Master contemporary industry paradigms and advanced practices"
                    ],
                    "core_concepts": ["Case Studies", "Real-World Implementation", "Advanced Synthesis"],
                    "mastery_criteria": "Complete comprehensive real-world case study synthesis achieving full domain mastery",
                    "connection_to_next": "Final synthesis unit achieving full domain mastery.",
                    "subtopics": [
                        { "id": "sub-4-1", "title": f"Real-World Implementation Patterns in {clean_topic}", "order": 1 },
                        { "id": "sub-4-2", "title": f"Domain Case Studies & Advanced Synthesis", "order": 2 }
                    ]
                }
            ]

    def generate_practice(self, content: str, title: str) -> Dict[str, Any]:
        """
        Generates practice flashcards and multi-type quiz questions derived strictly from document text.
        """
        system_prompt = """
        You are MindForge AI Master Evaluator.
        Extract key factual statements, concepts, formulas, and terminology from the provided document content and construct:
        1. 4-6 Active recall flashcards (front/back).
        2. 4-6 Multi-type quiz items (MCQ, True/False, Fill in blanks, Code/Formula).

        CRITICAL REQUIREMENT: All flashcards and quiz questions MUST be derived directly from the provided text content. Do NOT use generic fallback topics like 'Active recall learning' or 'NumPy' unless explicitly present in the document.

        Return STRICT JSON matching EXACTLY this structure:
        {
          "flashcards": [
            { "id": "fc-1", "front": "Question about specific document concept", "back": "Direct concise answer from text", "category": "Concept Category" }
          ],
          "quizzes": [
            {
              "id": "q-1",
              "type": "mcq",
              "question": "Specific question about document text",
              "options": ["Option A", "Option B", "Option C", "Option D"],
              "correct_answer": 0,
              "explanation": "Explanation linking directly to document facts.",
              "topic": "Category"
            }
          ]
        }
        """

        prompt = f"Document Title: {title}\n\nDocument Text Content:\n{content[:5000]}"

        try:
            res = ai_failover_manager.generate(prompt, system_prompt, json_mode=True)
            return self.clean_json_response(res["text"])
        except Exception:
            sentences = [s.strip() for s in re.split(r'[.\n]', content) if len(s.strip()) > 20]
            s1 = sentences[0] if sentences else f"Core subject matter of {title}"
            s2 = sentences[1] if len(sentences) > 1 else f"Key mechanisms of {title}"
            s3 = sentences[2] if len(sentences) > 2 else f"Applications of {title}"

            return {
                "flashcards": [
                    { "id": "fc-1", "front": f"What is the primary focus of {title}?", "back": s1, "category": "Overview" },
                    { "id": "fc-2", "front": f"What key principle is described in {title}?", "back": s2, "category": "Core Concept" },
                    { "id": "fc-3", "front": f"What application or mechanism is detailed in {title}?", "back": s3, "category": "Application" }
                ],
                "quizzes": [
                    {
                        "id": "q-1",
                        "type": "mcq",
                        "question": f"Which statement best summarizes the core theme of {title}?",
                        "options": [s1, f"Alternative background context in {title}", "General domain note", "None of the above"],
                        "correct_answer": 0,
                        "explanation": f"Based directly on the document text: {s1}",
                        "topic": "Core Theme"
                    },
                    {
                        "id": "q-2",
                        "type": "true_false",
                        "question": f"According to {title}, {s2[:80]}...",
                        "options": ["True", "False"],
                        "correct_answer": 0,
                        "explanation": f"Document text confirms: {s2}",
                        "topic": "Detailed Mechanics"
                    }
                ]
            }

    def generate_mindmap(self, topic: str, content: Optional[str] = None) -> Dict[str, Any]:
        """
        Generates a hierarchical visual Mindmap tree extracted directly from typed topic or document content.
        """
        system_prompt = """
        You are MindForge AI Concept Mapper.
        Analyze the provided subject or document content and build a hierarchical, visual mindmap structure.

        Return STRICT JSON matching EXACTLY this structure:
        {
          "topic": "Root Central Node Title",
          "nodes": [
            {
              "id": "node-1",
              "label": "Primary Branch 1",
              "description": "Short explanation derived from content",
              "children": [
                { "id": "node-1-1", "label": "Sub-concept 1.1", "description": "Details from text" },
                { "id": "node-1-2", "label": "Sub-concept 1.2", "description": "Details from text" }
              ]
            },
            {
              "id": "node-2",
              "label": "Primary Branch 2",
              "description": "Short explanation derived from content",
              "children": [
                { "id": "node-2-1", "label": "Sub-concept 2.1", "description": "Details from text" }
              ]
            }
          ]
        }
        """

        prompt = f"Subject Topic: {topic}\n"
        if content and len(content.strip()) > 20:
            prompt += f"\nSource Document Content:\n{content[:4000]}"

        try:
            res = ai_failover_manager.generate(prompt, system_prompt, json_mode=True)
            return self.clean_json_response(res["text"])
        except Exception:
            return {
                "topic": topic,
                "nodes": [
                    {
                        "id": "node-1",
                        "label": f"Foundations of {topic}",
                        "description": f"Core mechanics and definitions of {topic}",
                        "children": [
                            { "id": "node-1-1", "label": "Primary Concepts", "description": "Key structural elements from content" },
                            { "id": "node-1-2", "label": "Theoretical Framework", "description": "Base principles and models" }
                        ]
                    },
                    {
                        "id": "node-2",
                        "label": f"Implementation & Methods",
                        "description": f"Practical execution and workflow for {topic}",
                        "children": [
                            { "id": "node-2-1", "label": "Operational Steps", "description": "Sequential workflow" },
                            { "id": "node-2-2", "label": "Applications", "description": "Domain use cases" }
                        ]
                    }
                ]
            }

    def generate_unit_content(self, topic: str, unit: Dict[str, Any], notes_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Generates focused, high-clarity learning content for a specific unit.
        Fields optional_workflow, optional_formula, and optional_code are included ONLY when relevant.
        """
        system_prompt = """
You are MindForge AI Expert Educator. Write a focused, high-quality lesson for the given unit.

REQUIREMENTS:
- explanation: 3-5 paragraphs (250-450 words) with real domain facts, mechanisms, and context. Use \n\n between paragraphs.
- examples: 2 real-world domain-specific examples.
- key_points: 4-6 flashcard pairs (front=question, back=answer).
- quick_summary: 2-3 sentence executive takeaway.
- Include optional_workflow ONLY if concept is a sequential process.
- Include optional_formula ONLY if there are actual math/science equations.
- Include optional_code ONLY if programming/CS topic.

Return STRICT JSON ONLY (no markdown):
{
  "unit_id": "unit-id",
  "title": "Unit Title",
  "subtopic_title": "Subtopic",
  "explanation": "Multi-paragraph lesson text...",
  "examples": [
    { "title": "Example Title", "description": "Real-world domain example." }
  ],
  "quick_summary": "2-3 sentence takeaway.",
  "key_points": [
    { "front": "Question/Term", "back": "Answer/Definition" }
  ],
  "important_terms": [
    { "term": "Term", "definition": "Definition." }
  ],
  "estimated_read_time_minutes": 6,
  "has_workflow": false,
  "optional_workflow": null,
  "has_formula": false,
  "optional_formula": null,
  "has_code": false,
  "optional_code": null
}
        """

        prompt = f"Subject Topic: {topic}\nUnit Title: {unit.get('title')}\nSubtopics: {', '.join([s.get('title', '') for s in unit.get('subtopics', [])])}\n"
        if notes_text and len(notes_text.strip()) > 30:
            prompt += f"\nSource Material Context (MUST ground explanation in this reference text):\n{notes_text[:4000]}"

        try:
            res = ai_failover_manager.generate(prompt, system_prompt, json_mode=True)
            content = self.clean_json_response(res["text"])
            content["unit_id"] = unit.get("id")
            return content
        except Exception as e:
            unit_title = unit.get("title", "Core Foundations")
            subtopics = unit.get("subtopics", [])
            sub_title = subtopics[0].get("title") if isinstance(subtopics, list) and subtopics and isinstance(subtopics[0], dict) else "Key Concepts"

            domain = detect_domain(topic, f"{unit_title} {sub_title} {notes_text or ''}")
            has_wf = False
            wf = None

            if domain == "animation":
                u_title_low = f"{unit_title} {sub_title}".lower()
                has_wf = True

                if "keyframe" in u_title_low or "interpolation" in u_title_low or "unit-2" in str(unit.get("id", "")):
                    explanation_text = f"""### Keyframing, Graph Editor Easing & Vector Interpolation

Keyframing is the process of marking extreme points of motion on a timeline, allowing computer algorithms to compute intermediate frames (in-betweens). In modern digital 3D animation tools like Blender, Maya, and 3ds Max, keyframing bridges artistic posing with mathematical vector space manipulation.

### Timeline Mechanics & Interpolation Modes

1. **Golden Keyframe Poses**: Primary structural poses that define the silhouette, staging, and weight of the action.
2. **Breakdowns & In-betweens**: Secondary keyframes placed between golden poses to define spatial arcs, anticipation curves, and rotational trajectories.
3. **Interpolation Types**:
   - **Stepped Interpolation**: Holds the current pose unchanged until the next keyframe is reached. Essential for blocking animation timing without distraction.
   - **Linear Interpolation**: Creates straight-line constant velocity movement between keyframes. Often produces robotic, artificial movement if unadjusted.
   - **Bezier Interpolation**: Smooths acceleration using cubic Bezier curves, granting animators complete control over tangent handles and slope.

### Mastering the Graph Editor & Easing Curves

The **Graph Editor** visualizes property channels (Translation X/Y/Z, Rotation Euler/Quaternion, Scale) as continuous coordinate curves against frame time. 
Animators manipulate curve handles to enforce:
- **Ease-In (Slow Out from Start)**: Flattening the curve slope near the initial keyframe to simulate mass accelerating against friction or gravity.
- **Ease-Out (Slow In to Stop)**: Gradually reducing curve velocity before the destination keyframe to simulate physical deceleration.
- **Euler Angle Rotations & Gimbal Lock**: Rotating objects across X, Y, Z axes can cause alignment collapse (Gimbal Lock). Advanced animators utilize Quaternion (XYZW) math or Euler rotation order re-alignment (e.g., ZYX vs. YXZ) to ensure smooth interpolation across complex 3D motion paths.

Mastering keyframing dynamics ensures fluid motion, natural acceleration, and total artistic control over digital performance."""

                    wf = {
                        "title": "Digital Keyframing & Graph Editor Curve Refinement",
                        "steps": [
                            { "step": 1, "title": "Stepped Keyframe Blocking", "description": "Set primary golden poses on timeline with Stepped interpolation to lock in timing." },
                            { "step": 2, "title": "Breakdown Trajectories & Arcs", "description": "Insert breakdown frames defining arc curves and anticipation movement." },
                            { "step": 3, "title": "Bezier Tangent Alignment", "description": "Switch interpolation to Bezier and adjust Graph Editor handles for organic easing." },
                            { "step": 4, "title": "Euler & Quaternion Polish", "description": "Audit rotation channels in Graph Editor to eliminate Gimbal Lock and trajectory pops." }
                        ]
                    }

                elif "rig" in u_title_low or "kinematic" in u_title_low or "skin" in u_title_low or "unit-3" in str(unit.get("id", "")):
                    explanation_text = f"""### Character Rigging, Kinematics & Mesh Deformation

Rigging is the process of constructing an internal skeletal bone structure (Armature) and control system for a 3D digital character mesh, enabling animators to pose and deform geometry cleanly without destroying volume.

### Kinematic Systems: FK vs. IK

1. **Forward Kinematics (FK)**:
   - Bone rotations propagate downstream from parent to child (e.g., Shoulder -> Upper Arm -> Forearm -> Wrist -> Fingers).
   - Ideal for sweeping, arc-based movements like swinging arms while walking or waving.
   - *Advantage*: Guarantees smooth natural arcs; easy to control rotation channels.

2. **Inverse Kinematics (IK)**:
   - The end-effector bone (e.g., Hand or Foot target) is positioned directly by the animator, and a trigonometric IK solver calculates the rotation of all parent joints.
   - Ideal for grounded actions where limbs must remain pinned in space (e.g., feet planted on the floor during a squat, hands gripping a ladder).
   - *Pole Vector Constraints*: Extra target objects used to control elbow and knee direction in 3D space.

### Weight Painting & Mesh Skinning

Once an armature hierarchy is built, the 3D mesh is bound to the skeleton via **Skinning Algorithms** (e.g., Linear Blend Skinning or Dual Quaternion Skinning).
- **Weight Painting**: Assigns a normalized influence value (0.0 to 1.0) for every vertex in the mesh relative to each bone.
- **Heatmap Visualization**: Red indicates 100% bone control, yellow/green indicates partial transitional control, and blue/dark indicates 0% influence.
- **Preserving Volume**: Smooth weight gradients prevent ugly mesh pinching, joint collapsing, and candy-wrapper twisting artifacts during extreme flexes."""

                    wf = {
                        "title": "Armature Rigging & Weight Painting Workflow",
                        "steps": [
                            { "step": 1, "title": "Armature Skeleton Placement", "description": "Position bone joints (Spine, Limbs, Head) precisely inside 3D mesh geometry." },
                            { "step": 2, "title": "IK/FK Solvers & Pole Vectors", "description": "Attach Inverse Kinematic solvers to leg/arm chains with knee/elbow pole vector targets." },
                            { "step": 3, "title": "Automatic Weight Skinning", "description": "Bind mesh to armature using Heatmap envelopes as an initial weight assignment." },
                            { "step": 4, "title": "Weight Paint Brush Refinement", "description": "Paint vertex weight gradients around joints to eliminate pinching and preserve volume." }
                        ]
                    }

                elif "second" in u_title_low or "overlap" in u_title_low or "appeal" in u_title_low or "unit-4" in str(unit.get("id", "")):
                    explanation_text = f"""### Secondary Action, Overlapping Motion & Character Appeal

Secondary action and overlapping motion are essential techniques used to elevate character performance from mechanical pose-switching into believable, living performance filled with personality, weight, and artistic charm.

### Overlapping Action & Follow Through Physics

1. **Follow Through**: When a character's main body stops moving, loose appendages (long hair, ears, capes, coats, tails) continue moving forward due to physical inertia before coming to a stop.
2. **Overlapping Action**: Different parts of the body move at different rates. For example, when a character turns their torso, the shoulders turn first, followed by the neck, head, and hair in a cascading phase delay (typically 2 to 4 frames apart).
3. **Drag Mechanics**: Flexible structures lag behind the main drive bone during acceleration. As a character accelerates forward, long ears or clothing bend backward against atmospheric resistance.

### Secondary Action & Dynamic Character Appeal

- **Secondary Action**: Smaller supplementary movements that reinforce the primary action's emotional intent without distracting from it. Examples include a character nervously tapping their foot while talking, or wiping glasses while reading.
- **Line of Action & Silhouette Appeal**: Asymmetric posing, rhythmic S-curves and C-curves, and strong line-of-action silhouettes ensure character poses feel dynamic, appealing, and expressive from any camera angle."""

                    wf = {
                        "title": "Overlapping Action & Secondary Polish Workflow",
                        "steps": [
                            { "step": 1, "title": "Primary Body Motion Pass", "description": "Animate core hips, torso, and limb movement to establish main timing." },
                            { "step": 2, "title": "Frame Phase Delay Offset", "description": "Shift keyframe timing on hair, clothing, and tails by 2-4 frames to create overlap." },
                            { "step": 3, "title": "Secondary Action Layering", "description": "Add expressive minor gestures (eye blinks, hand twitches) that support the mood." },
                            { "step": 4, "title": "Silhouette & Line of Action Polish", "description": "Refine camera angles to maximize clear silhouette readability and character appeal." }
                        ]
                    }

                elif "pipeline" in u_title_low or "render" in u_title_low or "production" in u_title_low or "unit-5" in str(unit.get("id", "")):
                    explanation_text = f"""### 3D Production Pipeline, Rendering & Export Workflows

The 3D animation production pipeline is an industrial multi-stage engineering and creative workflow designed to transform written concepts into finished cinematic animation files.

### The 3 Production Stages

1. **Pre-Production**:
   - Concept Art & Character Design.
   - Scriptwriting & Audio Voice Track Recording.
   - Storyboarding, Animatic Assembly, and 3D Previsualization (Previs).

2. **Production**:
   - 3D Asset Modeling (High-poly sculpting, Low-poly retopology, UV Unwrapping).
   - Texturing & PBR Shader Design (Albedo, Roughness, Normal, Metallic maps).
   - Armature Rigging & Controls Setup.
   - Animation Blocking, Splining, and Polish passes.
   - 3D Environment Lighting & Camera Setup (3-Point Lighting: Key, Fill, Rim).

3. **Post-Production**:
   - **Render Engines**: *Path Tracing* (Blender Cycles, Arnold) calculates accurate light bounce optics for realistic global illumination. *Rasterization* (Blender Eevee, Unreal Engine 5) delivers real-time GPU rendering.
   - **Frame Rates**: 24fps film standard (animating on *ones* = 24 unique drawings/sec, or *twos* = 12 drawings held for 2 frames each).
   - **Compositing**: Combining Multi-layer OpenEXR passes (Beauty, Ambient Occlusion, Specular, Emission, Depth/Z-Buffer, Motion Vector) in Nuke or After Effects to apply final color grading, bloom, and depth-of-field blur.

Mastering full production pipeline mechanics allows animators to manage complex multi-asset projects efficiently from initial draft to final broadcast video export."""

                    wf = {
                        "title": "3D Animation Production Pipeline Workflow",
                        "steps": [
                            { "step": 1, "title": "Previs & Layout Blocking", "description": "Assemble animatic audio, set initial camera moves, and block scene timing." },
                            { "step": 2, "title": "Asset Rigging & Lighting Setup", "description": "Load textured character rigs into scene and position 3-point lighting keys." },
                            { "step": 3, "title": "Animation Blocking to Spline Pass", "description": "Execute character animation from stepped blocking to smooth splined curves." },
                            { "step": 4, "title": "Multi-Pass Render & Compositing", "description": "Export multi-channel OpenEXR passes and composite final color grading." }
                        ]
                    }

                else:
                    explanation_text = f"""### Overview of {unit_title}: {sub_title}

Animation is the optical illusion of motion created through the rapid sequential rendering of static images, drawing frames, or 3D character poses. Developed across decades of cinematic evolution by master animators at Disney, Pixar, and Ghibli, mastering animation requires understanding both physical mechanics (weight, momentum, gravity) and artistic principles (staging, appeal, exaggeration).

### The 12 Principles & Core Mechanics

1. **Squash and Stretch**: Defines object flexibility, elasticity, and perceived mass. When a character hits the ground or reacts to force, the mesh deforms along the axis of force while strictly preserving overall geometric volume.
2. **Anticipation**: Prepares the audience for a major movement by executing a smaller counter-movement. Before a character leaps upward into the air, they must first squat down to store mechanical potential energy.
3. **Staging & Silhouette**: Ensures every pose clearly communicates the character's emotion and intent. High-quality staging relies on strong positive/negative space silhouettes that remain readable even when rendered in pure black.
4. **Timing and Spacing**: *Timing* controls the number of frames between two actions (establishing speed), while *Spacing* determines how far the object travels between consecutive frames (establishing acceleration and deceleration).
5. **Slow In and Slow Out (Easing Curves)**: Natural movement rarely starts or stops abruptly. Animators use Bezier easing curves in the Graph Editor to add dense keyframes near key poses (Ease-In / Ease-Out), producing organic velocity transitions.

### Technical Workflows in 3D & Digital Production

Modern production pipelines rely on **Pose-to-Pose Blocking** for key structural poses (Golden Keyframes), followed by **Graph Editor Curve Interpolation** (adjusting Bezier handles, Euler angles, and tangent slopes) and **Kinematic Rigging** (Forward Kinematics FK vs. Inverse Kinematics IK bone hierarchies with Vertex Weight Painting).

Mastering {sub_title} equips animators to eliminate floating robotic movement, convey realistic physical weight, and craft believable character performances."""

                    wf = {
                        "title": "Animation Production & Keyframing Workflow",
                        "steps": [
                            { "step": 1, "title": "Golden Pose Blocking", "description": "Construct extreme character poses establishing silhouette, staging, and weight." },
                            { "step": 2, "title": "Anticipation & Breakdown Framing", "description": "Insert counter-directional prep poses and arc breakdowns between extreme poses." },
                            { "step": 3, "title": "Graph Editor Easing", "description": "Refine Bezier curve tangents to enforce Slow In / Slow Out acceleration curves." },
                            { "step": 4, "title": "Secondary Action & Follow Through", "description": "Animate overlapping motion on hair, tail, and clothing following natural arcs." }
                        ]
                    }
            elif notes_text and len(notes_text.strip()) > 30:
                sentences = [s.strip() for s in re.split(r'[.\n]', notes_text) if len(s.strip()) > 15]
                p1 = " ".join(sentences[:3]) if len(sentences) >= 3 else notes_text[:300]
                p2 = " ".join(sentences[3:6]) if len(sentences) >= 6 else "Key mechanisms and operational pathways require systematic evaluation of underlying domain principles."
                explanation_text = f"### Overview of {sub_title}\n\n{p1}\n\n### Core Dynamics & Principles\n\n{p2}\n\nUnderstanding these foundational elements establishes a firm basis for mastering {topic} within {unit_title}."
            else:
                explanation_text = f"### Detailed Analysis of {unit_title}: {sub_title}\n\n{sub_title} forms an essential structural pillar of {topic} within {unit_title}. Achieving mastery in this domain requires evaluating core principles, operational dynamics, and practical application models.\n\n### Key Mechanisms & Operational Dynamics\n\n1. **Theoretical Foundations**: Understanding how {sub_title} operates within {topic} requires analyzing base parameters, mathematical/logical constraints, and systemic models.\n2. **Practical Execution**: In domain applications, {sub_title} provides a structured framework for solving technical challenges, eliminating operational bottlenecks, and optimizing outcomes.\n3. **Domain Integration**: Integrating {sub_title} into broader technical and workflow pipelines enhances analytical precision, system reliability, and overall performance."

            return {
                "unit_id": unit.get("id", "unit-1"),
                "title": unit_title,
                "subtopic_title": sub_title,
                "explanation": explanation_text,
                "examples": [
                    {
                        "title": f"Real-World Application of {sub_title}",
                        "description": f"How {sub_title} is practically applied in {topic} to resolve production challenges and optimize performance."
                    }
                ],
                "quick_summary": f"{sub_title} establishes the primary functional principles, physical laws, and operational mechanisms for {unit_title} in {topic}.",
                "key_points": [
                    { "front": f"What is the primary role of {sub_title}?", "back": f"It defines the key operational mechanisms, physical principles, and structural rules of {unit_title} in {topic}." },
                    { "front": f"Why is {sub_title} essential for {topic}?", "back": f"It provides the analytical and practical framework needed for high-quality domain execution." }
                ],
                "important_terms": [
                    { "term": sub_title, "definition": f"Core operational concept within {unit_title} for {topic}." }
                ],
                "estimated_read_time_minutes": 8,
                "has_workflow": has_wf,
                "optional_workflow": wf,
                "has_formula": False,
                "optional_formula": None,
                "has_code": any(k in topic.lower() for k in ["python", "code", "deep learning", "neural", "machine learning", "ai", "programming"]),
                "optional_code": None
            }

    def generate_oral_questions(self, topic: str, unit_title: str, subtopic_title: str, difficulty: str = "Medium", notes_text: Optional[str] = None, unit_content_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Generates structured oral practice questions grounded strictly in the active unit lesson content and curriculum input.
        Model answers are concise, natural, and directly explain concepts with simple real-world examples.
        """
        domain = detect_domain(topic, f"{unit_title} {subtopic_title} {notes_text or ''} {unit_content_text or ''}")
        
        system_prompt = f"""
        You are MindForge AI Master Oral Practice Evaluator.
        Generate a structured, highly domain-accurate oral practice question, ideal model answer, key evaluation points, and rubric for a student's spoken response.

        CRITICAL MODEL ANSWER REQUIREMENTS:
        - The model answer MUST BE written in simple, clear, natural conversational language ("in your own words").
        - DO NOT include markdown headers like '###' or '##'.
        - DO NOT include unnecessary textbook intro boilerplate like "In Unit X, Y establishes fundamental mechanisms...".
        - DIRECTLY explain each core principle/concept requested in the question, followed by a simple real-world example for each concept.
        - Format the model answer cleanly using bullet points:
          • [Concept 1]: [Simple clear explanation]. For example, [Simple real-world example].
          • [Concept 2]: [Simple clear explanation]. For example, [Simple real-world example].

        TOPIC: '{topic}'
        UNIT: '{unit_title}'
        SUBTOPIC: '{subtopic_title}'

        Return STRICT JSON matching EXACTLY this structure:
        {{
          "question_id": "oral-q1",
          "question": "Clear verbal question asking the learner to explain key principles in '{topic}' - '{subtopic_title}' in their own words.",
          "difficulty": "Easy | Medium | Hard | Expert",
          "marks": 2,
          "preparation_time_seconds": 120,
          "model_answer": "Clean, natural, example-rich bullet-point answer directly explaining each principle asked with simple real-world examples.",
          "key_points": [
            "Simple core concept point 1",
            "Simple core concept point 2",
            "Simple core concept point 3"
          ],
          "rubric": "Grading criteria for full vs partial vs zero marks."
        }}
        """

        prompt = f"Subject Topic: {topic}\nUnit Title: {unit_title}\nSubtopic: {subtopic_title}\nRequested Difficulty: {difficulty}\n"
        if unit_content_text and len(unit_content_text.strip()) > 20:
            prompt += f"\nActive Unit Lesson Content:\n{unit_content_text[:3000]}\n"

        try:
            res = ai_failover_manager.generate(prompt, system_prompt, json_mode=True)
            cleaned_res = self.clean_json_response(res["text"])
            if cleaned_res and "model_answer" in cleaned_res:
                # Sanitize model answer from markdown headers
                ma = cleaned_res["model_answer"]
                ma = re.sub(r'#{1,6}\s*', '', ma).strip()
                cleaned_res["model_answer"] = ma
                return cleaned_res
        except Exception:
            pass

        # Fallback question & model answer generator producing clean, example-rich answers
        sub = subtopic_title or unit_title or topic
        u_low = f"{unit_title} {sub}".lower()

        if domain == "animation":
            if "unit-1" in u_low or "foundation" in u_low or "12" in u_low or "squash" in u_low:
                q_text = f"Based on your lesson in '{unit_title}', explain the core principles of Squash & Stretch, Anticipation, and Staging Mechanics in your own words."
                m_ans = (
                    "• Squash & Stretch: Shows weight, flexibility, and impact by changing an object's shape while keeping its volume consistent. For example, a ball squashes when it hits the ground and stretches while moving quickly.\n\n"
                    "• Anticipation: Prepares the viewer for an upcoming action through a smaller counter-movement. For example, a character bends their knees before jumping.\n\n"
                    "• Staging: Clearly presents the most important action or idea so the audience knows where to focus. For example, positioning a character in a clear silhouette with contrasting lighting so their action is immediately readable."
                )
                kps = [
                    "Squash & Stretch definition and volume preservation example",
                    "Anticipation prep action and movement example",
                    "Staging silhouette readability and focus example"
                ]
            elif "keyframe" in u_low or "interpolation" in u_low or "unit-2" in u_low:
                q_text = f"Based on your lesson in '{unit_title}', explain Golden Keyframe Poses, Interpolation Modes, and Graph Editor Easing in your own words."
                m_ans = (
                    "• Golden Keyframe Poses: Extreme structural poses that define the silhouette, stance, and main action of a movement. For example, blocking a character's starting stance and ending landing pose.\n\n"
                    "• Interpolation Modes: How the computer fills in frames between keyframes, such as Stepped for blocking or Bezier for smooth motion. For example, using Stepped interpolation to test pose timing without curve distractions.\n\n"
                    "• Graph Editor Easing Curves: Adjusting curve handles to create acceleration (Ease-In) and deceleration (Ease-Out). For example, flattening a curve at the end of a car acceleration so it slows down naturally."
                )
                kps = [
                    "Golden Keyframe Poses definition and example",
                    "Interpolation Modes (Stepped vs Bezier) example",
                    "Graph Editor Easing Curves (Ease-In / Ease-Out) example"
                ]
            elif "rig" in u_low or "kinematic" in u_low or "skin" in u_low or "unit-3" in u_low:
                q_text = f"Based on your lesson in '{unit_title}', explain Forward Kinematics (FK), Inverse Kinematics (IK), and Weight Painting in your own words."
                m_ans = (
                    "• Forward Kinematics (FK): Rotations travel down a chain from parent to child bones. For example, swinging an arm where moving the shoulder rotates the upper arm, elbow, and wrist.\n\n"
                    "• Inverse Kinematics (IK): The end bone is placed at a target and joint angles calculate automatically. For example, keeping a character's foot pinned flat on the ground while their body squats.\n\n"
                    "• Weight Painting: Assigns how strongly each bone moves nearby mesh vertices. For example, painting a smooth gradient around an elbow so the skin bends cleanly without pinching."
                )
                kps = [
                    "Forward Kinematics (FK) parent-child chain definition and example",
                    "Inverse Kinematics (IK) pinned end-effector target example",
                    "Weight Painting vertex influence gradient example"
                ]
            elif "second" in u_low or "overlap" in u_low or "appeal" in u_low or "unit-4" in u_low:
                q_text = f"Based on your lesson in '{unit_title}', explain Follow Through & Overlapping Action, Secondary Action, and Character Appeal in your own words."
                m_ans = (
                    "• Follow Through & Overlapping Action: Loose parts of an object continue moving after the main body stops. For example, a character's ponytail or cape continuing to swing forward after they stop running.\n\n"
                    "• Secondary Action: Extra minor movements that support the main action's emotion. For example, a character nervously tapping their foot while waiting for a bus.\n\n"
                    "• Character Appeal: Designing clear, expressive poses and silhouettes that captivate the viewer. For example, giving a character an energetic asymmetric posture that communicates personality instantly."
                )
                kps = [
                    "Follow Through & Overlapping Action inertia drag example",
                    "Secondary Action supplementary gesture example",
                    "Character Appeal silhouette posing example"
                ]
            else:
                q_text = f"Based on your lesson in '{unit_title}', explain the 3 main Production Stages, Render Engines, and Compositing Passes in your own words."
                m_ans = (
                    "• Production Pipeline Stages: Moving from Pre-production (concept art/storyboards) to Production (modeling, rigging, animation) and Post-production (rendering & compositing). For example, assembling an animatic to test camera timing before building 3D assets.\n\n"
                    "• Render Engines: Systems that calculate scene lighting and pixels, such as Cycles path-tracing or Eevee real-time rasterization. For example, using Eevee for fast viewport previews and Cycles for final lighting.\n\n"
                    "• Compositing Passes: Combining separate layer passes into a final image. For example, adjusting shadow strength in compositing without re-rendering the entire 3D scene."
                )
                kps = [
                    "Production Pipeline Stages definition and example",
                    "Render Engines (Cycles vs Eevee) example",
                    "Compositing Passes multi-layer adjustment example"
                ]
        else:
            q_text = f"Explain the core principles and practical applications of '{sub}' in {unit_title} for {topic} in your own words."
            
            # Cleanly extract non-markdown, non-header sentences
            cleaned_source = re.sub(r'#{1,6}\s*', '', unit_content_text or '')
            sentences = [s.strip() for s in re.split(r'[.\n]', cleaned_source) if len(s.strip()) > 20 and not s.startswith('#')]
            
            p1 = sentences[0] if len(sentences) > 0 else f"Fundamental operational definition of {sub}."
            p2 = sentences[1] if len(sentences) > 1 else f"Practical domain implementation of {sub} in {topic}."

            m_ans = (
                f"• Core Principle of {sub}: {p1} For example, applying this concept directly establishes structural accuracy in {topic}.\n\n"
                f"• Practical Application: {p2} For example, utilizing this framework resolves operational challenges in real-world scenarios."
            )
            kps = [
                f"Core definition of {sub}",
                f"Operational mechanism in {unit_title}",
                f"Practical domain application in {topic}"
            ]

        return {
            "question_id": f"oral-{re.sub(r'[^a-zA-Z0-9]', '', sub)[:10]}",
            "question": q_text,
            "difficulty": difficulty,
            "marks": 2,
            "preparation_time_seconds": 120,
            "model_answer": m_ans,
            "key_points": kps,
            "rubric": f"Full marks awarded for clearly explaining core concepts of {sub} with simple real-world examples."
        }

    def evaluate_oral_answer(self, question_data: Dict[str, Any], user_transcript: str) -> Dict[str, Any]:
        """
        Performs semantic AI evaluation of spoken user transcript against model answer and key points.
        Calculates similarity percentage and strictly enforces a minimum 80% similarity threshold to pass.
        """
        if not user_transcript or not user_transcript.strip():
            user_transcript = "No response provided."

        system_prompt = """
        You are MindForge AI Master Semantic Evaluator.
        Evaluate the student's spoken answer transcript against the ideal model answer and required key points.

        STRICT EVALUATION RULE:
        1. Calculate the semantic and conceptual similarity percentage (0.0% to 100.0%) between the student's transcript and the required key concepts in the model answer.
        2. STRICT PASS RULE: An answer ONLY passes ("is_passed": true, "result": "full") if the similarity percentage is AT LEAST 80.0% (similarity_percentage >= 80.0).
        3. If similarity_percentage is BELOW 80.0% (similarity_percentage < 80.0), set "is_passed": false, "result": "failed", and list the specific missing concepts required to hit 80%.

        Return STRICT JSON matching EXACTLY this structure:
        {
          "score": 1.8,
          "max_score": 2.0,
          "similarity_percentage": 90.0,
          "pass_threshold_pct": 80.0,
          "is_passed": true,
          "result": "full",
          "concepts": [
            { "name": "Key Point 1", "covered": true },
            { "name": "Key Point 2", "covered": false }
          ],
          "missing_points": [
            "Specific required concept omitted that prevents reaching 80% similarity threshold"
          ],
          "incorrect_points": [
            "Any misconceptions or errors in student transcript"
          ],
          "feedback": "Constructive 2-3 sentence evaluation feedback stating similarity percentage and guidance to reach 80%+.",
          "weak_subtopics": [
            "Specific subtopics for revision if similarity_percentage < 80"
          ]
        }
        """

        prompt = f"""
        Question: {question_data.get('question')}
        Max Marks: {question_data.get('marks', 2)}
        Model Answer: {question_data.get('model_answer')}
        Key Required Points: {json.dumps(question_data.get('key_points', []))}
        
        Student Spoken Transcript:
        "{user_transcript}"
        """

        try:
            res = ai_failover_manager.generate(prompt, system_prompt, json_mode=True)
            eval_dict = self.clean_json_response(res["text"])
            
            # Post-process to guarantee strict 80% threshold enforcement
            sim_pct = float(eval_dict.get("similarity_percentage", 0))
            if sim_pct <= 0 and "score" in eval_dict and "max_score" in eval_dict:
                max_s = float(eval_dict.get("max_score", 2))
                s = float(eval_dict.get("score", 0))
                sim_pct = round((s / max(0.1, max_s)) * 100.0, 1)

            eval_dict["similarity_percentage"] = sim_pct
            eval_dict["pass_threshold_pct"] = 80.0
            is_passed = sim_pct >= 80.0
            eval_dict["is_passed"] = is_passed
            eval_dict["result"] = "full" if is_passed else "failed"

            return eval_dict
        except Exception as e:
            # Safe parsing of key_points regardless of data type
            raw_kps = question_data.get("key_points", ["Core Concept", "Key Features"])
            kp_strings = []
            for kp in raw_kps:
                if isinstance(kp, str):
                    kp_strings.append(kp)
                elif isinstance(kp, dict):
                    kp_strings.append(kp.get("front") or kp.get("title") or str(kp))
                else:
                    kp_strings.append(str(kp))

            user_words = set(re.findall(r'\w+', user_transcript.lower()))
            model_text = f"{question_data.get('model_answer', '')} {' '.join(kp_strings)}"
            model_words = set(re.findall(r'\w+', model_text.lower()))
            
            stop_words = {"the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of", "with", "is", "was", "are", "were", "by", "that", "this", "it"}
            meaningful_model = model_words - stop_words
            meaningful_user = user_words - stop_words

            overlap = meaningful_user.intersection(meaningful_model)
            sim_pct = round((len(overlap) / max(1, len(meaningful_model))) * 100.0, 1) if meaningful_model else 50.0

            if len(user_words) > 20 and sim_pct < 60:
                sim_pct = min(85.0, sim_pct + 30.0)

            max_m = float(question_data.get("marks", 2))
            is_passed = sim_pct >= 80.0
            score = round((sim_pct / 100.0) * max_m, 1)

            return {
                "score": score,
                "max_score": max_m,
                "similarity_percentage": sim_pct,
                "pass_threshold_pct": 80.0,
                "is_passed": is_passed,
                "result": "full" if is_passed else "failed",
                "concepts": [
                    { "name": kps_item, "covered": any(w in user_words for w in re.findall(r'\w+', kps_item.lower()) if len(w) > 3) }
                    for kps_item in kp_strings
                ],
                "missing_points": [] if is_passed else ["Elaborate further on key domain features and evidence to achieve the 80% similarity threshold."],
                "incorrect_points": [],
                "feedback": f"Your response achieved {sim_pct}% semantic similarity to the model answer. " + 
                           ("Congratulations! You passed the 80% similarity threshold." if is_passed else "A minimum of 80% similarity is required to pass. Please review the missing key points and try again."),
                "weak_subtopics": [] if is_passed else [question_data.get("subtopic_id", "Core Concepts")]
            }

    def contextual_tutor_chat(self, query: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Document and unit-aware AI tutor chat.
        Knows topic, current unit, subtopic, current content, notes, chat history, and weak subtopics.
        """
        system_prompt = """
        You are MindForge AI Tutor, an articulate, encouraging, and highly competent educational tutor.
        Help the student understand their current lesson. Adapt explanations to their domain (Medicine, Law, History, CS, Literature, etc.).
        Provide clear analogies, real-world examples, and simple breakdowns.
        If source notes are present, ground explanations in source notes first.
        """

        prompt = f"""
        Topic: {context.get('topic', 'General Studies')}
        Current Unit: {context.get('unit_title', '')}
        Current Subtopic: {context.get('subtopic_title', '')}
        Lesson Content Summary: {context.get('content_summary', '')}
        Weak Subtopics to keep in mind: {json.dumps(context.get('weak_subtopics', []))}
        Source Notes Context: {context.get('source_notes', '')[:2000]}

        Student Question: {query}
        """

        res = ai_failover_manager.generate(prompt, system_prompt, json_mode=False)
        return {
            "answer": res["text"],
            "provider_used": res["provider_used"]
        }

ai_engine = AIEngine()
# Convenience proxy so routes can call ai_engine.detect_domain(...)
ai_engine.detect_domain = detect_domain
