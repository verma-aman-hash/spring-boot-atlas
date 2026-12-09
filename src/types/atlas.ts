export type MasteryStatus = 'not_started' | 'learning' | 'practicing' | 'mastered';

export type NodeLayer =
  | 'client'
  | 'servlet'
  | 'proxy'
  | 'filter'
  | 'auth'
  | 'context'
  | 'app'
  | 'danger'
  | 'success';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  layer: NodeLayer;
  simpleSummary: string;
  springClass?: string;
  whyItExists: string;
  interviewTrap?: string;
  badge?: string;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  style?: 'solid' | 'dashed' | 'success' | 'danger';
  curveOffset?: number;
}

export interface FlowStep {
  stepNumber: number;
  title: string;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  plainEnglish: string;
  underTheHood: string;
  contextSnapshot?: {
    label: string;
    value: string;
    tone: 'neutral' | 'authenticated' | 'warning' | 'error';
  }[];
}

export interface InteractiveDiagramData {
  id: string;
  title: string;
  subtitle: string;
  mode: 'architecture' | 'stepper';
  viewBoxWidth: number;
  viewBoxHeight: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  steps?: FlowStep[];
  legend?: { label: string; layer: NodeLayer }[];
}

export interface CodeAnnotation {
  lines: string;
  title: string;
  explanation: string;
}

export interface CodeExampleTab {
  id: string;
  label: string;
  badge?: string;
  tone?: 'good' | 'bad' | 'info';
  code: string;
  annotations: CodeAnnotation[];
}

export interface PitfallItem {
  title: string;
  symptom: string;
  rootCause: string;
  fix: string;
}

export interface InterviewQA {
  id: string;
  question: string;
  difficulty: 'Mid' | 'Senior' | 'Staff';
  frequency: 'Very High' | 'High' | 'Medium';
  plainEnglishAnswer: string;
  seniorDepth: string;
  followUpTrap: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ComparisonRow {
  aspect: string;
  leftTitle?: string;
  leftValue: string;
  rightTitle?: string;
  rightValue: string;
}

export interface Lesson {
  id: string;
  number: number;
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  difficulty: 'Core Foundation' | 'Intermediate' | 'Production Critical' | 'Senior Deep Dive';
  estimatedMinutes: number;
  interviewWeight: 'Must Know' | 'High Yield' | 'Staff Differentiator';
  plainEnglish: {
    analogyTitle: string;
    analogy: string;
    coreTakeaway: string;
    keyTerms: { term: string; simpleMeaning: string }[];
  };
  diagrams: InteractiveDiagramData[];
  comparison?: {
    title: string;
    leftHeader: string;
    rightHeader: string;
    rows: ComparisonRow[];
  };
  codeExamples: CodeExampleTab[];
  pitfalls: PitfallItem[];
  quiz: QuizQuestion;
  interviewQuestions: InterviewQA[];
}

export interface SimulatorStepTrace {
  nodeId: string;
  nodeName: string;
  outcome: 'pass' | 'authenticate' | 'block' | 'skip' | 'handle';
  plainEnglish: string;
  technicalDetail: string;
  securityContextState: string;
  httpStatus?: number;
}

export interface SimulatorScenario {
  id: string;
  title: string;
  category: 'Auth Flow' | 'JWT & Stateless' | 'Authorization' | 'Browser / CORS / CSRF' | 'Async Trap';
  method: 'GET' | 'POST' | 'OPTIONS';
  path: string;
  headers: Record<string, string>;
  description: string;
  finalStatus: number;
  finalStatusText: string;
  interviewInsight: string;
  trace: SimulatorStepTrace[];
}

export type ActiveView =
  | { type: 'overview' }
  | { type: 'lesson'; lessonId: string }
  | { type: 'simulator' }
  | { type: 'interview' };
