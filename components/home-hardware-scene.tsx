export default function HomeHardwareScene() {
  return (
    <div className="home-hardware-scene" aria-label="Enterprise agentic AI routing schematic">
      <div className="hero-schematic-container">
        <div className="topology-card-label" aria-hidden="true">
          <span>ARCHITECTURE TOPOLOGY</span>
          <span>FLOW / LIVE</span>
        </div>
        <svg className="schematic-svg" viewBox="0 0 1060 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Enterprise data ingestion passes through security, deterministic LLM processing, evaluation, and auditable reports">
          <defs>
            <filter id="glow-orange" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="glow-blue" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>

          <path id="path-1" className="blueprint-line" d="M 170 225 L 200 225 L 200 145 L 230 145" />
          <path id="path-2" className="blueprint-line" d="M 390 145 L 420 145 L 420 205 L 450 205" />
          <path id="path-3" className="blueprint-line" d="M 620 205 L 650 205 L 650 145 L 680 145" />
          <path id="path-4" className="blueprint-line" d="M 830 145 L 860 145 L 860 225 L 890 225" />

          <g className="blueprint-node" style={{ transformOrigin: "105px 225px" }}>
            <rect className="chassis" x="40" y="200" width="130" height="50" />
            <rect x="40" y="200" width="4" height="50" fill="var(--industrial-gray)" />
            <text className="title" x="55" y="220">DATA INGESTION</text>
            <text className="subtext" x="55" y="238">Structured &amp; Unstructured</text>
          </g>

          <g className="blueprint-node" style={{ transformOrigin: "310px 145px" }}>
            <rect className="chassis" x="230" y="120" width="160" height="50" />
            <rect x="230" y="120" width="4" height="50" fill="var(--aerospace-orange)" />
            <text className="title" x="245" y="140">SECURITY GATE</text>
            <text className="subtext" x="245" y="158">PII Redaction / Policies</text>
          </g>

          <g className="blueprint-node" style={{ transformOrigin: "535px 205px" }}>
            <rect className="chassis" x="450" y="170" width="170" height="70" />
            <circle cx="465" cy="190" r="2.5" fill="var(--charcoal)" />
            <circle cx="465" cy="205" r="2.5" fill="var(--charcoal)" />
            <circle cx="465" cy="220" r="2.5" fill="var(--charcoal)" />
            <text className="title" x="480" y="195">DETERMINISTIC LLM</text>
            <text className="subtext" x="480" y="213">RAG / Agentic Tool Calls</text>
            <text className="subtext" x="480" y="227">Llama 3 • QLORA</text>
          </g>

          <g className="blueprint-node" style={{ transformOrigin: "755px 145px" }}>
            <rect className="chassis" x="680" y="120" width="150" height="50" />
            <rect x="826" y="120" width="4" height="50" fill="var(--eval-green)" />
            <text className="title" x="692" y="140">EVALUATION GATE</text>
            <text className="subtext" x="692" y="158">Audit Trail Logging</text>
          </g>

          <g className="blueprint-node" style={{ transformOrigin: "960px 225px" }}>
            <rect className="chassis" x="890" y="200" width="140" height="50" />
            <rect x="1026" y="200" width="4" height="50" fill="var(--industrial-gray)" />
            <text className="title" x="902" y="220">AUDIT REPORTS</text>
            <text className="subtext" x="902" y="238">Decision Support</text>
          </g>

          <circle r="4.5" fill="var(--industrial-gray)" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.02;0.23;0.25;1" dur="8s" repeatCount="indefinite" />
            <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.25;1" calcMode="linear"><mpath href="#path-1" /></animateMotion>
          </circle>
          <circle r="4.5" fill="var(--aerospace-orange)" filter="url(#glow-orange)" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.25;0.27;0.48;0.5;1" dur="8s" repeatCount="indefinite" />
            <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.25;0.5;1" calcMode="linear"><mpath href="#path-2" /></animateMotion>
          </circle>
          <circle r="4.5" fill="var(--led-blue)" filter="url(#glow-blue)" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.52;0.73;0.75;1" dur="8s" repeatCount="indefinite" />
            <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.5;0.75;1" calcMode="linear"><mpath href="#path-3" /></animateMotion>
          </circle>
          <circle r="4.5" fill="var(--eval-green)" filter="url(#glow-green)" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.75;0.77;0.98;1" dur="8s" repeatCount="indefinite" />
            <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.75;1;1" calcMode="linear"><mpath href="#path-4" /></animateMotion>
          </circle>
        </svg>
        <div className="topology-card-footer" aria-hidden="true">
          <span>PIPELINE / REGULATED ENTERPRISE</span>
          <span>DATA → SECURE → COMPUTE → AUDIT</span>
        </div>
      </div>
    </div>
  );
}
