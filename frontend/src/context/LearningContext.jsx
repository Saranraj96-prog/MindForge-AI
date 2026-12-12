import React, { createContext, useContext, useState, useEffect } from 'react';
import { learningApi, progressApi } from '../services/api';
import { useAuth } from './AuthContext';

const LearningContext = createContext();

// Helper fallback generators for robust offline / error handling matching user topic
const createFallbackJourney = (topic) => {
  const cleanTopic = topic ? topic.trim() : 'General Studies';
  const tLower = cleanTopic.toLowerCase();

  let units = [];

  if (tLower.includes('animat') || tLower.includes('keyframe') || tLower.includes('rigging') || tLower.includes('blender') || tLower.includes('3d')) {
    units = [
      {
        id: 'unit-1',
        title: 'Foundations of Animation & The 12 Basic Principles',
        order: 1,
        description: 'Master the foundational physics and illusion of life: Squash & Stretch, Anticipation, Staging, and Timing & Spacing.',
        subtopics: [
          { id: 'sub-1-1', title: 'Squash & Stretch, Anticipation, and Staging Mechanics', order: 1 },
          { id: 'sub-1-2', title: 'Timing, Spacing, and Slow In & Slow Out Dynamics', order: 2 }
        ]
      },
      {
        id: 'unit-2',
        title: 'Keyframing, Motion Paths & Vector Interpolation',
        order: 2,
        description: 'Analyze keyframe interpolation, Graph Editor easing curves, and Straight Ahead vs. Pose-to-Pose workflows.',
        subtopics: [
          { id: 'sub-2-1', title: 'Straight Ahead Action vs. Pose to Pose Techniques', order: 1 },
          { id: 'sub-2-2', title: 'Bezier Curves, Easing Curves & Graph Editor Control', order: 2 }
        ]
      },
      {
        id: 'unit-3',
        title: 'Character Rigging, Kinematics & Mesh Deformation',
        order: 3,
        description: 'Understand armature bone hierarchies, Forward Kinematics (FK), Inverse Kinematics (IK), and weight painting.',
        subtopics: [
          { id: 'sub-3-1', title: 'Forward Kinematics (FK) vs. Inverse Kinematics (IK)', order: 1 },
          { id: 'sub-3-2', title: 'Armature Bone Hierarchies, Weight Painting & Skinning', order: 2 }
        ]
      },
      {
        id: 'unit-4',
        title: 'Secondary Action, Overlapping Motion & Character Appeal',
        order: 4,
        description: 'Implement Follow Through, Overlapping Action, Drag mechanics, and Exaggeration for believable character movement.',
        subtopics: [
          { id: 'sub-4-1', title: 'Follow Through, Overlapping Action & Drag Mechanics', order: 1 },
          { id: 'sub-4-2', title: 'Character Appeal, Solid Drawing & Exaggeration Principles', order: 2 }
        ]
      },
      {
        id: 'unit-5',
        title: '3D Pipeline, Rendering & Production Workflows',
        order: 5,
        description: 'Explore camera motion, lighting setups, frame rates (24fps on ones/twos vs 60fps), render engines, and compositing.',
        subtopics: [
          { id: 'sub-5-1', title: 'Camera Motion, Lighting Setup & Frame Rates (24fps vs 60fps)', order: 1 },
          { id: 'sub-5-2', title: 'Render Engines, Compositing & Final Animation Export', order: 2 }
        ]
      }
    ];
  } else if (tLower.includes('medicine') || tLower.includes('cardio') || tLower.includes('anatomy') || tLower.includes('biology')) {
    units = [
      {
        id: 'unit-1',
        title: `Anatomical Structures & Physiology of ${cleanTopic}`,
        order: 1,
        description: `Master tissue architecture, cellular mechanics, and physiological regulatory pathways.`,
        subtopics: [
          { id: 'sub-1-1', title: 'Cellular Histology & Structural Anatomy', order: 1 },
          { id: 'sub-1-2', title: 'Physiological Regulatory Mechanisms', order: 2 }
        ]
      },
      {
        id: 'unit-2',
        title: 'Pathophysiology & Disease Etiology',
        order: 2,
        description: 'Analyze cellular injury mechanisms, pathological changes, and disease progression.',
        subtopics: [
          { id: 'sub-2-1', title: 'Cellular Injury & Inflammatory Cascade', order: 1 },
          { id: 'sub-2-2', title: 'Disease Etiology & Structural Pathology', order: 2 }
        ]
      },
      {
        id: 'unit-3',
        title: 'Diagnostic Biomarkers & Clinical Imaging',
        order: 3,
        description: 'Evaluate laboratory diagnostic markers, imaging modalities, and clinical assessment tools.',
        subtopics: [
          { id: 'sub-3-1', title: 'Laboratory Biomarkers & Diagnostics', order: 1 },
          { id: 'sub-3-2', title: 'Clinical Modalities & Diagnostic Interpretation', order: 2 }
        ]
      },
      {
        id: 'unit-4',
        title: 'Pharmacology & Therapeutic Interventions',
        order: 4,
        description: 'Study drug mechanisms of action, pharmacokinetics, and therapeutic intervention protocols.',
        subtopics: [
          { id: 'sub-4-1', title: 'Pharmacodynamics & Receptor Interaction', order: 1 },
          { id: 'sub-4-2', title: 'Therapeutic Regimens & Adverse Reaction Management', order: 2 }
        ]
      },
      {
        id: 'unit-5',
        title: 'Clinical Case Studies & Patient Management',
        order: 5,
        description: 'Apply evidence-based protocols to complex clinical scenarios and multi-system pathology.',
        subtopics: [
          { id: 'sub-5-1', title: 'Differential Diagnosis & Clinical Decision Support', order: 1 },
          { id: 'sub-5-2', title: 'Comprehensive Care Protocols & Case Syntheses', order: 2 }
        ]
      }
    ];
  } else {
    units = [
      {
        id: 'unit-1',
        title: `Foundations & Core Principles in ${cleanTopic}`,
        order: 1,
        description: `Master fundamental definitions, structural mechanisms, and core theoretical frameworks governing ${cleanTopic}.`,
        subtopics: [
          { id: 'sub-1-1', title: `Core Definitions & Essential Terminology in ${cleanTopic}`, order: 1 },
          { id: 'sub-1-2', title: `Theoretical Frameworks & Governing Models`, order: 2 }
        ]
      },
      {
        id: 'unit-2',
        title: `Process Dynamics, Methods & Execution`,
        order: 2,
        description: `Explore operational workflows, analytical methodologies, and execution strategies.`,
        subtopics: [
          { id: 'sub-2-1', title: `Methodological Design & Operational Workflows`, order: 1 },
          { id: 'sub-2-2', title: `Process Optimization & Execution Mechanics`, order: 2 }
        ]
      },
      {
        id: 'unit-3',
        title: `System Metrics & Performance Evaluation`,
        order: 3,
        description: `Evaluate quantitative metrics, comparative models, and quality assurance standards.`,
        subtopics: [
          { id: 'sub-3-1', title: `Performance Benchmarks & Analytical Metrics`, order: 1 },
          { id: 'sub-3-2', title: `Quality Standards & Comparative Evaluation`, order: 2 }
        ]
      },
      {
        id: 'unit-4',
        title: `Practical Domain Applications & Implementations`,
        order: 4,
        description: `Apply theoretical principles to real-world domain challenges and complex problem scenarios.`,
        subtopics: [
          { id: 'sub-4-1', title: `Real-World Implementation Patterns in ${cleanTopic}`, order: 1 },
          { id: 'sub-4-2', title: `Domain Case Studies & Applied Solutions`, order: 2 }
        ]
      },
      {
        id: 'unit-5',
        title: `Advanced Synthesis & Future Horizons`,
        order: 5,
        description: `Synthesize advanced paradigms, modern industry innovations, and strategic directions.`,
        subtopics: [
          { id: 'sub-5-1', title: `Advanced Architectural Synthesis & Integration`, order: 1 },
          { id: 'sub-5-2', title: `Emerging Trends & Modern Best Practices`, order: 2 }
        ]
      }
    ];
  }

  return {
    id: `learn-fallback-${Date.now()}`,
    topic: cleanTopic,
    title: `${cleanTopic}: Comprehensive Curriculum`,
    category: 'Academic Studies',
    description: `An academically structured, domain-accurate 5-unit learning journey mastering key principles, operational mechanisms, and practical applications in ${cleanTopic}.`,
    estimated_duration_minutes: 240,
    difficulty: 'Intermediate',
    units: units,
    completed_unit_ids: [],
    current_unit_index: 0
  };
};

const createFallbackContent = (topic, unit) => {
  const topicName = topic || 'Subject';
  const unitTitle = unit?.title || 'Core Foundations';
  const subTitle = unit?.subtopics?.[0]?.title || `Principles of ${unitTitle}`;
  const tLower = `${topicName} ${unitTitle} ${subTitle}`.toLowerCase();

  let explanation = "";
  let workflow = null;
  let hasWorkflow = false;

  if (tLower.includes('animat') || tLower.includes('keyframe') || tLower.includes('rigging') || tLower.includes('blender')) {
    hasWorkflow = true;
    if (tLower.includes('keyframe') || tLower.includes('interpolation') || unit?.id === 'unit-2') {
      explanation = `### Keyframing, Graph Editor Easing & Vector Interpolation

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

Mastering keyframing dynamics ensures fluid motion, natural acceleration, and total artistic control over digital performance.`;
      workflow = {
        title: "Digital Keyframing & Graph Editor Curve Refinement",
        steps: [
          { step: 1, title: "Stepped Keyframe Blocking", description: "Set primary golden poses on timeline with Stepped interpolation to lock in timing." },
          { step: 2, title: "Breakdown Trajectories & Arcs", description: "Insert breakdown frames defining arc curves and anticipation movement." },
          { step: 3, title: "Bezier Tangent Alignment", description: "Switch interpolation to Bezier and adjust Graph Editor handles for organic easing." },
          { step: 4, title: "Euler & Quaternion Polish", description: "Audit rotation channels in Graph Editor to eliminate Gimbal Lock and trajectory pops." }
        ]
      };
    } else if (tLower.includes('rig') || tLower.includes('kinematic') || tLower.includes('skin') || unit?.id === 'unit-3') {
      explanation = `### Character Rigging, Kinematics & Mesh Deformation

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
- **Preserving Volume**: Smooth weight gradients prevent ugly mesh pinching, joint collapsing, and candy-wrapper twisting artifacts during extreme flexes.`;
      workflow = {
        title: "Armature Rigging & Weight Painting Workflow",
        steps: [
          { step: 1, title: "Armature Skeleton Placement", description: "Position bone joints (Spine, Limbs, Head) precisely inside 3D mesh geometry." },
          { step: 2, title: "IK/FK Solvers & Pole Vectors", description: "Attach Inverse Kinematic solvers to leg/arm chains with knee/elbow pole vector targets." },
          { step: 3, title: "Automatic Weight Skinning", description: "Bind mesh to armature using Heatmap envelopes as an initial weight assignment." },
          { step: 4, title: "Weight Paint Brush Refinement", description: "Paint vertex weight gradients around joints to eliminate pinching and preserve volume." }
        ]
      };
    } else if (tLower.includes('second') || tLower.includes('overlap') || tLower.includes('appeal') || unit?.id === 'unit-4') {
      explanation = `### Secondary Action, Overlapping Motion & Character Appeal

Secondary action and overlapping motion are essential techniques used to elevate character performance from mechanical pose-switching into believable, living performance filled with personality, weight, and artistic charm.

### Overlapping Action & Follow Through Physics

1. **Follow Through**: When a character's main body stops moving, loose appendages (long hair, ears, capes, coats, tails) continue moving forward due to physical inertia before coming to a stop.
2. **Overlapping Action**: Different parts of the body move at different rates. For example, when a character turns their torso, the shoulders turn first, followed by the neck, head, and hair in a cascading phase delay (typically 2 to 4 frames apart).
3. **Drag Mechanics**: Flexible structures lag behind the main drive bone during acceleration. As a character accelerates forward, long ears or clothing bend backward against atmospheric resistance.

### Secondary Action & Dynamic Character Appeal

- **Secondary Action**: Smaller supplementary movements that reinforce the primary action's emotional intent without distracting from it. Examples include a character nervously tapping their foot while talking, or wiping glasses while reading.
- **Line of Action & Silhouette Appeal**: Asymmetric posing, rhythmic S-curves and C-curves, and strong line-of-action silhouettes ensure character poses feel dynamic, appealing, and expressive from any camera angle.`;
      workflow = {
        title: "Overlapping Action & Secondary Polish Workflow",
        steps: [
          { step: 1, title: "Primary Body Motion Pass", description: "Animate core hips, torso, and limb movement to establish main timing." },
          { step: 2, title: "Frame Phase Delay Offset", description: "Shift keyframe timing on hair, clothing, and tails by 2-4 frames to create overlap." },
          { step: 3, title: "Secondary Action Layering", description: "Add expressive minor gestures (eye blinks, hand twitches) that support the mood." },
          { step: 4, title: "Silhouette & Line of Action Polish", description: "Refine camera angles to maximize clear silhouette readability and character appeal." }
        ]
      };
    } else if (tLower.includes('pipeline') || tLower.includes('render') || tLower.includes('production') || unit?.id === 'unit-5') {
      explanation = `### 3D Production Pipeline, Rendering & Export Workflows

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

Mastering full production pipeline mechanics allows animators to manage complex multi-asset projects efficiently from initial draft to final broadcast video export.`;
      workflow = {
        title: "3D Animation Production Pipeline Workflow",
        steps: [
          { step: 1, title: "Previs & Layout Blocking", description: "Assemble animatic audio, set initial camera moves, and block scene timing." },
          { step: 2, title: "Asset Rigging & Lighting Setup", description: "Load textured character rigs into scene and position 3-point lighting keys." },
          { step: 3, title: "Animation Blocking to Spline Pass", description: "Execute character animation from stepped blocking to smooth splined curves." },
          { step: 4, title: "Multi-Pass Render & Compositing", description: "Export multi-channel OpenEXR passes and composite final color grading." }
        ]
      };
    } else {
      explanation = `### Fundamentals of Animation & The 12 Classic Principles

Animation is the art of creating the illusion of movement through a rapid sequence of static images or 3D poses. Originally formalized by Disney animators Ollie Johnston and Frank Thomas in their seminal work *The Illusion of Life*, the 12 Basic Principles of Animation provide the physical, psychological, and aesthetic foundations required to make drawn, clay, or computer-generated objects feel alive and believable.

### Core Principles Breakdown

1. **Squash and Stretch**: Gives flexibility and weight to objects by distorting their shape during movement while retaining constant volume. A bouncing rubber ball flattens when impacting the ground and elongates as it accelerates downward.
2. **Anticipation**: Prepares the audience for an action before it occurs. For instance, a character bends their knees deeply before jumping upward or pulls back their arm before throwing a punch.
3. **Staging**: Directs the viewer's attention to what is most important in a scene through camera framing, lighting, clear silhouette posing, and composition.
4. **Timing and Spacing**: *Timing* refers to the number of frames or drawing count assigned to an action (determining speed). *Spacing* defines the positioning of the object across those frames (determining acceleration). Tight spacing produces smooth deceleration (Ease-Out), while wide spacing creates explosive velocity.
5. **Slow In and Slow Out (Easing)**: Objects in the real world require time to accelerate and decelerate. Animators achieve natural motion by placing more frames near the start and end poses (Ease-In / Ease-Out) and fewer frames in the middle of velocity spikes.

### Key Mechanisms & Operational Dynamics

In modern digital 3D animation (e.g., Blender, Maya), timing and spacing are controlled visually through keyframes and Bezier curves in the **Graph Editor**. Animators manipulate tangent handles to adjust slope and curvature, transforming linear robotic motion into organic movement.

Understanding these foundational principles prevents mechanical floatiness, establishes physical weight, and transforms simple geometry into expressive, emotionally resonant characters.`;

      workflow = {
        title: "12 Principles Animation Execution Workflow",
        steps: [
          { step: 1, title: "Key Pose Blocking (Pose to Pose)", description: "Define extreme golden keyframes establishing character weight and silhouette." },
          { step: 2, title: "Anticipation & Breakdowns", description: "Insert breakdown frames and reverse prep poses before primary momentum shifts." },
          { step: 3, title: "Easing & Timing Refinement", description: "Adjust Graph Editor Bezier handle slopes to enforce Slow In and Slow Out curves." },
          { step: 4, title: "Overlapping Action & Arcs", description: "Add Follow Through on appendages (hair, tail, cloth) along natural arc trajectories." }
        ]
      };
    }
  } else {
    explanation = `### Overview of ${subTitle}

${subTitle} represents a fundamental cornerstone within ${unitTitle} for ${topicName}. Mastering this domain requires analyzing its core structural components, governing functional mechanisms, and practical operational models.

### Key Mechanisms & Operational Dynamics

1. **Theoretical Foundations**: Understanding ${subTitle} requires evaluating its base parameters, governing laws, and systemic models within ${topicName}.
2. **Operational Execution**: In real-world domain applications, ${subTitle} provides the essential structural framework for solving complex challenges, optimizing workflows, and ensuring consistent high performance.
3. **System Integration**: Integrating ${subTitle} into broader organizational and technical pipelines enhances analytical accuracy, operational efficiency, and scalable results.

### Practical Implications & Best Practices

To achieve mastery in ${subTitle}, practitioners must systematically connect theoretical concepts with concrete empirical data, monitoring key indicators and adapting execution strategies to domain constraints.`;
  }

  return {
    unit_id: unit?.id || 'unit-1',
    title: unitTitle,
    subtopic_title: subTitle,
    explanation: explanation,
    examples: [
      {
        title: `Real-World Application of ${subTitle}`,
        description: `How ${subTitle} is practically applied in ${topicName} production pipelines to resolve domain challenges and maximize output accuracy.`
      }
    ],
    quick_summary: `${subTitle} establishes the primary functional principles, physical laws, and operational mechanisms for ${unitTitle} in ${topicName}.`,
    key_points: [
      { front: `What is the primary role of ${subTitle}?`, back: `It defines the core operational mechanisms and structural principles governing ${unitTitle} in ${topicName}.` },
      { front: `Why is ${subTitle} essential in ${topicName}?`, back: `It provides the analytical framework and physical rules needed for realistic, high-quality domain execution.` }
    ],
    important_terms: [
      { term: subTitle, definition: `Primary foundational concept within ${unitTitle} for ${topicName}.` }
    ],
    estimated_read_time_minutes: 8,
    has_workflow: hasWorkflow,
    optional_workflow: workflow,
    has_formula: false,
    optional_formula: null,
    has_code: false,
    optional_code: null
  };
};

export const LearningProvider = ({ children }) => {
  const { user } = useAuth();
  const [learningJourney, setLearningJourney] = useState(null);
  const [activeUnit, setActiveUnit] = useState(null);
  const [activeContent, setActiveContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progressMetrics, setProgressMetrics] = useState(null);

  const [showSyllabusAnimation, setShowSyllabusAnimation] = useState(false);

  // User-scoped storage key
  const storageKey = user ? `mindforge_journey_${user.id}` : null;

  // Restore or reset stored learning journey whenever user changes
  useEffect(() => {
    // Clear old global un-scoped key if present
    localStorage.removeItem('mindforge_active_journey');

    if (!user || !storageKey) {
      setLearningJourney(null);
      setActiveUnit(null);
      setActiveContent(null);
      setProgressMetrics(null);
      return;
    }

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.id && parsed.units && parsed.units.length > 0) {
          setLearningJourney(parsed);
          const firstUnit = parsed.units[0];
          setActiveUnit(firstUnit);
          selectUnit(parsed.id, firstUnit.id, parsed);
        } else {
          localStorage.removeItem(storageKey);
          setLearningJourney(null);
          setActiveUnit(null);
          setActiveContent(null);
        }
      } else {
        setLearningJourney(null);
        setActiveUnit(null);
        setActiveContent(null);
      }
    } catch (e) {
      console.warn("Could not load stored journey from localStorage", e);
      setLearningJourney(null);
    }
  }, [user?.id]);

  // Save journey to localStorage on update scoped to current user
  const updateJourneyState = (journey) => {
    setLearningJourney(journey);
    try {
      if (storageKey) {
        if (journey) {
          localStorage.setItem(storageKey, JSON.stringify(journey));
        } else {
          localStorage.removeItem(storageKey);
        }
      }
    } catch (e) {}
  };

  const startJourney = async (topic, file = null) => {
    setLoading(true);
    try {
      let res;
      if (file) {
        res = await learningApi.uploadAndStart(topic, file);
      } else {
        res = await learningApi.startJourney(topic);
      }
      if (res && res.journey) {
        let journey = res.journey;
        if (!journey.units || journey.units.length === 0) {
          journey = createFallbackJourney(topic);
        }
        updateJourneyState(journey);
        setShowSyllabusAnimation(true);
        if (journey.units && journey.units.length > 0) {
          const firstUnit = journey.units[0];
          setActiveUnit(firstUnit);
          await selectUnit(journey.id, firstUnit.id, journey);
        }
        return journey;
      }
    } catch (err) {
      console.warn("Failed to generate AI journey, loading dynamic fallback", err);
      const fallbackJourney = createFallbackJourney(topic);
      updateJourneyState(fallbackJourney);
      setShowSyllabusAnimation(true);
      const firstUnit = fallbackJourney.units[0];
      setActiveUnit(firstUnit);
      setActiveContent(createFallbackContent(topic, firstUnit));
      return fallbackJourney;
    } finally {
      setLoading(false);
    }
  };

  const selectUnit = async (learning_id, unit_id, targetJourneyOverride = null) => {
    setLoading(true);
    const journey = targetJourneyOverride || learningJourney;
    let foundUnit = null;

    if (journey && journey.units) {
      foundUnit = journey.units.find(item => item.id === unit_id);
      if (foundUnit) {
        setActiveUnit(foundUnit);
        try { localStorage.setItem('mindforge_active_unit_id', unit_id); } catch (e) {}
      }
    }

    try {
      const content = await learningApi.getUnitContent(learning_id, unit_id);
      if (content && content.title) {
        setActiveContent(content);
        try { localStorage.setItem('mindforge_active_content', JSON.stringify(content)); } catch (e) {}
        setLoading(false);
        return content;
      }
    } catch (err) {
      console.warn("Failed to fetch unit content from API, using fallback content", err);
    }

    // Dynamic fallback content matched to current journey topic and target unit
    if (journey && (foundUnit || unit_id)) {
      const fallbackCont = createFallbackContent(journey.topic, foundUnit || { id: unit_id, title: 'Lesson Details' });
      setActiveContent(fallbackCont);
      try { localStorage.setItem('mindforge_active_content', JSON.stringify(fallbackCont)); } catch (e) {}
    }

    setLoading(false);
  };

  const completeCurrentUnit = async (duration_seconds = 180) => {
    if (!learningJourney || !activeUnit) return;
    try {
      const res = await learningApi.completeUnit(learningJourney.id, activeUnit.id, duration_seconds);
      if (res && res.completed_unit_ids) {
        const updated = {
          ...learningJourney,
          completed_unit_ids: res.completed_unit_ids,
          current_unit_index: res.current_unit_index
        };
        updateJourneyState(updated);
        fetchProgressMetrics(learningJourney.id);

        // Auto navigate to next unit if available
        const nextIdx = res.current_unit_index;
        if (learningJourney.units && learningJourney.units[nextIdx]) {
          selectUnit(learningJourney.id, learningJourney.units[nextIdx].id);
        }
      }
    } catch (err) {
      console.warn("Error completing unit", err);
    }
  };

  const fetchProgressMetrics = async (learning_id) => {
    try {
      const res = await progressApi.getProgress(learning_id);
      if (res && res.metrics) {
        setProgressMetrics(res.metrics);
      }
    } catch (err) {
      console.warn("Error fetching progress", err);
    }
  };

  return (
    <LearningContext.Provider value={{
      learningJourney,
      activeUnit,
      activeContent,
      loading,
      progressMetrics,
      showSyllabusAnimation,
      setShowSyllabusAnimation,
      startJourney,
      selectUnit,
      completeCurrentUnit,
      fetchProgressMetrics
    }}>
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => useContext(LearningContext);
