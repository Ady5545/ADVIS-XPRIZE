import { AssetCategory, DetailLevel, AssetIntelligenceMetadata } from './AssetIntelligence';
import { assessCadEvidence, type CadCertificationEvidence } from './cad/CadCertification';
import { HEART_COMPONENTS } from './AutonomousModelEngine/precision/HeartModel';
import { BRAIN_COMPONENTS } from './AutonomousModelEngine/precision/BrainModel';
import { LUNGS_COMPONENTS } from './AutonomousModelEngine/precision/LungsModel';
import { EYE_COMPONENTS } from './AutonomousModelEngine/precision/EyeModel';
import { SKELETON_COMPONENTS } from './AutonomousModelEngine/precision/SkeletonModel';
export type ModelKind =
  | 'PHYSICAL_REFERENCE'
  | 'SOURCED_VISUAL_ASSET'
  | 'CAD_BREP_ASSEMBLY'
  | 'PROCEDURAL_EDUCATIONAL_MODEL'
  | 'SCIENTIFIC_CONCEPT_MODEL'
  | 'SCHEMATIC';

export type ModelCapability =
  | 'inspect'
  | 'componentHierarchy'
  | 'hideShow'
  | 'isolate'
  | 'explode'
  | 'transparency'
  | 'blueprint'
  | 'sectionPlane'
  | 'measure'
  | 'kinematics'
  | 'validatedSimulation'
  | 'parameterEditing'
  | 'guidedLessons'
  | 'saveProject'
  | 'exportGlb'
  | 'exportStep'
  | 'deepZoom'
  | 'interiorGeometry';

export interface ModelReference {
  label: string;
  url?: string;
  citation?: string;
  accessedAt?: string;
  applicability?: 'EXACT_MODEL' | 'RELATED_MODEL' | 'GENERAL_PRINCIPLE' | 'ILLUSTRATIVE';
}

export interface ModelEvidenceMetadata {
  geometryAuthority?: 'SOURCE_CAD' | 'SOURCED_VISUAL' | 'PROCEDURAL' | 'SCIENTIFIC_APPROXIMATION' | 'SCHEMATIC';
  sourcePath?: string;
  sourceHash?: string;
  license?: string;
  attribution?: string;
  dimensionsStatus?: 'UNSPECIFIED' | 'NOMINAL' | 'SOURCE_SUPPORTED' | 'VALIDATED';
  simulationStatus?: 'NONE' | 'PRESENTATION_ANIMATION' | 'KINEMATIC' | 'ANALYTICAL' | 'NUMERICAL' | 'BENCHMARK_VALIDATED';
  educationalLevel?: 'MIDDLE_SCHOOL' | 'HIGH_SCHOOL' | 'UNDERGRADUATE' | 'ADVANCED';
  references?: ModelReference[];
  limitations?: string[];
  reviewer?: string;
  reviewedAt?: string;
  revision?: string;
  capabilities?: Partial<Record<ModelCapability, boolean>>;
}

export interface ComponentMetadata {
  id: string;
  name: string;
  description: string;
  position: [number, number, number];
  size: [number, number, number];
  explodedOffset: [number, number, number];
  shape: 'box' | 'sphere' | 'cylinder' | 'torus' | 'custom';
  color?: string;
  cadAssetPath?: string;
  assetPath?: string;
  assetScale?: number;
  rotation?: [number, number, number];
  category?: string;
  interactionEnabled?: boolean;
  /** Optional hierarchy fields; legacy flat component records remain supported. */
  parentId?: string | null;
  childrenIds?: string[];
  subsystemId?: string;
  connectionIds?: string[];
  explosionDirection?: [number, number, number];
  /** Starts this component's departure during staged explosion (0-1). */
  explosionStage?: number;
  capabilities?: Partial<Record<ModelCapability, boolean>>;
  specifications?: Record<string, string>;
  engineeringDetails?: {
    material?: string;
    weight?: string;
    tolerances?: string;
    stressThreshold?: string;
    pinout?: Record<string, string>;
    specifications?: Record<string, string>;
    [key: string]: any;
  };
}

export interface EducationalInfo {
  overview: string;
  keyFeatures: string[];
  workingPrinciple: string;
  functionalPaths?: Record<string, string[]>;
  applications: string[];
  specifications: Record<string, string>;
}

export interface ObjectMetadata {
  id: string;
  name: string;
  path: string;
  assetPath?: string;
  modelStatus: 'AVAILABLE' | 'AWAITING_ASSET' | 'FALLBACK' | 'UNAVAILABLE';
  category: string;
  description: string;
  /** Stable, versioned educational identity; optional while legacy catalog entries migrate. */
  modelVersion?: string;
  modelKind?: ModelKind;
  unitSystem?: 'SI' | 'IMPERIAL' | 'MIXED' | 'UNSPECIFIED';
  metadata?: Record<string, any>;
  evidence?: ModelEvidenceMetadata;
  /** Only explicit, reviewed capabilities should enable advanced controls by default. */
  capabilities?: Partial<Record<ModelCapability, boolean>>;
  geometryAuthority?: string;
  cadAssetPath?: string;
  components: ComponentMetadata[];
  defaultScale: number;
  animations?: string[];
  explodedParts?: string[];
  educationalInformation?: EducationalInfo;
  intelligence?: AssetIntelligenceMetadata;
  cadCertification?: CadCertificationEvidence;
  engineeringMetadata?: {
    assemblyType?: string;
    totalWeight?: string;
    designStandard?: string;
    operationalLimits?: Record<string, string>;
    maintenanceNotes?: string[];
    [key: string]: any;
  };
}

export const SPATIAL_LIBRARY: Record<string, ObjectMetadata> = {

  v8_engine_scientific: {
    id: 'v8_engine_scientific',
    name: 'Four-Stroke Kinematic Engine',
    path: '/models/procedural/v8_engine_scientific',
    assetPath: 'procedural/automotive/v8_engine_scientific',
    modelStatus: 'AVAILABLE',
    modelVersion: '1.0.0-educational',
    modelKind: 'PROCEDURAL_EDUCATIONAL_MODEL',
    unitSystem: 'UNSPECIFIED',
    evidence: {
      geometryAuthority: 'PROCEDURAL',
      dimensionsStatus: 'UNSPECIFIED',
      simulationStatus: 'KINEMATIC',
      educationalLevel: 'HIGH_SCHOOL',
      references: [],
      limitations: [
        'Representative educational visualization; not an identified OEM engine.',
        'Physical dimensions, materials, and performance specifications are not source-verified.',
        'The cycle indicator is illustrative and is not a validated thermodynamic simulation.'
      ]
    },
    capabilities: {
      inspect: true, componentHierarchy: true, hideShow: true, isolate: true, explode: true, kinematics: true,
      validatedSimulation: false, parameterEditing: false, guidedLessons: false, saveProject: false,
      exportGlb: false, exportStep: false, measure: false, sectionPlane: false, deepZoom: false, interiorGeometry: false
    },
    category: 'Mechanical Engineering',
    description: 'A procedural educational model showing crankshaft rotation, reciprocating piston motion, illustrative valve timing, and a simplified four-stroke cycle. It is not an identified OEM engine or a validated thermodynamic simulation.',
    defaultScale: 1.2,
    educationalInformation: {
      overview: 'Illustrates the four phases of a four-stroke cycle. The pressure/cycle indicator is qualitative and does not predict measured cylinder pressure or engine performance.',
      keyFeatures: [
        'Illustrative crankshaft geometry with offset crankpins',
        'Reciprocating Piston with Wrist Pin & Compression Rings',
        'Connecting-rod geometry for kinematic exploration',
        'Illustrative valve and cam components',
        'Illustrative spark/ignition visualization'
      ],
      workingPrinciple: 'In a four-stroke engine, piston and valve motion are coordinated over two crankshaft revolutions. This model illustrates linkage motion and cycle phases; it does not calculate combustion, torque, or thermodynamic performance.',
      applications: ['Automotive Powertrains', 'Aviation Piston Engines', 'Marine Propulsion', 'Industrial Power Generation'],
      specifications: {
        'Cycle': 'Four-Stroke Otto Cycle (720°)',
        'Displacement': 'Not specified — no exact engine variant is defined',
        'Compression Ratio': 'Not specified',
        'Bore x Stroke': 'Not specified',
        'Simulation status': 'Kinematic animation with a heuristic cycle indicator; not thermodynamically validated'
      }
    },
    components: [
      { id: 'crankshaft_main', name: 'Crankshaft (illustrative)', description: 'Rotating shaft representation used to explore cranktrain motion; material and dimensions are not specified.', position: [0, -1.2, 0], size: [0.3, 0.3, 3.2], explodedOffset: [0, -1.2, 0], shape: 'cylinder', color: '#64748b' },
      { id: 'flywheel', name: 'Flywheel', description: 'Heavy rotational inertia disc storing kinetic energy to smooth out cyclic torque pulsations.', position: [0, -1.2, 1.8], size: [1.6, 1.6, 0.18], explodedOffset: [0, -1.2, 1.2], shape: 'cylinder', color: '#475569' },
      { id: 'combustion_chamber_cyl1', name: 'Cylinder 1 Chamber', description: 'Rigid sealed enclosure containing explosive thermo-expansion.', position: [0, 0.4, 0], size: [1.1, 1.8, 1.1], explodedOffset: [0, 0.6, 0], shape: 'cylinder', color: '#334155' },
      { id: 'piston_cyl1', name: 'Piston Crown', description: 'Lightweight reciprocating piston with compression rings and wrist pin.', position: [0, 0.2, 0], size: [0.88, 0.62, 0.88], explodedOffset: [0, 0.8, 0], shape: 'cylinder', color: '#94a3b8' },
      { id: 'conrod_cyl1', name: 'Connecting Rod (illustrative)', description: 'Link representation between a piston pin and crank pin; cross-section and material are not source-verified.', position: [0, -0.4, 0], size: [0.16, 1.2, 0.2], explodedOffset: [0, -0.2, 0], shape: 'box', color: '#94a3b8' },
      { id: 'spark_plug_cyl1', name: 'Spark Plug (illustrative)', description: 'Ignition-system representation; electrode material and electrical performance are not specified.', position: [0, 1.5, 0], size: [0.15, 0.6, 0.15], explodedOffset: [0, 1.8, 0], shape: 'cylinder', color: '#f8fafc' },
      { id: 'intake_valve_cyl1', name: 'Intake Valve', description: 'Poppet valve metering incoming air-fuel charge into the cylinder.', position: [-0.3, 1.3, 0], size: [0.36, 0.7, 0.36], explodedOffset: [-0.6, 1.2, 0], shape: 'cylinder', color: '#38bdf8' },
      { id: 'exhaust_valve_cyl1', name: 'Exhaust Valve', description: 'Poppet exhaust-valve representation; cooling method and material are not specified.', position: [0.3, 1.3, 0], size: [0.32, 0.7, 0.32], explodedOffset: [0.6, 1.2, 0], shape: 'cylinder', color: '#f59e0b' },
      { id: 'intake_camshaft', name: 'Intake Camshaft', description: 'Overhead rotating shaft with precision lobe profiles driving intake valves.', position: [-0.3, 1.8, 0], size: [0.2, 0.2, 2.8], explodedOffset: [-1.0, 1.5, 0], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'exhaust_camshaft', name: 'Exhaust Camshaft', description: 'Overhead rotating shaft driving exhaust valves timed to piston displacement.', position: [0.3, 1.8, 0], size: [0.2, 0.2, 2.8], explodedOffset: [1.0, 1.5, 0], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'timing_chain', name: 'Timing Chain', description: 'Dual-roller synchronous chain maintaining exact 2:1 gear ratio between crankshaft and camshafts.', position: [0, 0.3, -1.5], size: [0.9, 3.2, 0.1], explodedOffset: [0, 0.3, -1.2], shape: 'torus', color: '#0284c7' }
    ]
  },

  human_anatomy_scientific: {
    id: 'human_anatomy_scientific',
    name: 'Human Anatomy Atlas',
    path: '/models/procedural/cardiovascular',
    assetPath: 'procedural/biology/cardiovascular',
    modelStatus: 'AVAILABLE',
    category: 'Biological Systems',
    description: 'Full-body educational anatomy atlas with switchable external body, muscles, skeleton and joints, plus internal organs. Select individual structures for their anatomical details.',
    defaultScale: 1.25,
    educationalInformation: {
      overview: 'Explore human cardiac physiology, Frank-Starling stroke work, systemic oxygen transport, and synchronized respiratory gas exchange.',
      keyFeatures: [
        'Muscular Left Ventricle with Thick Myocardial Wall',
        'Low-Pressure Pulmonary Right Ventricle',
        'Elastic Systemic Aorta with Semilunar Valve',
        'Cartilaginous C-Ring Trachea',
        'Bilateral Pulmonic Alveolar Gas Exchange Lobes'
      ],
      workingPrinciple: 'Deoxygenated blood returns to the right atrium and ventricle, which pumps it to the lungs for oxygenation. Oxygen-rich blood returns to the high-pressure left ventricle, which ejects it into the ascending aorta across the systemic arterial tree.',
      applications: ['Medical Anatomy Education', 'Cardiovascular Hemodynamics', 'Surgical Planning', 'Physiological Simulation'],
      specifications: {
        'Resting Cardiac Output': '5.0 L/min',
        'Stroke Volume': '70 mL',
        'Ejection Fraction': '58 - 65 %',
        'Systemic Pressure': '120 / 80 mmHg',
        'Governing Law': 'CO = HR * SV (Cardiac Output)'
      }
    },
    components: [
      { id: 'human_torso', name: 'Axial Spine & Rib Cage', description: 'Rigid skeletal framework shielding vital thoracic organs.', position: [0, 0, 0], size: [2.2, 3.0, 1.2], explodedOffset: [0, 0, 1.2], shape: 'box', color: '#e2e8f0' },
      { id: 'heart_myocardium', name: 'Cardiac Myocardium Wall', description: 'Specialized striated cardiac muscle exhibiting continuous syncytial contraction.', position: [0, 0.2, 0], size: [1.2, 1.4, 1.1], explodedOffset: [0, 0.3, 0], shape: 'custom', color: '#e11d48' },
      { id: 'left_ventricle', name: 'Left Ventricle', description: 'Primary systemic muscular chamber generating 120 mmHg systolic ejection pressure.', position: [0.18, 0, 0.1], size: [0.7, 0.9, 0.7], explodedOffset: [0.5, 0, 0.4], shape: 'custom', color: '#be123c' },
      { id: 'right_ventricle', name: 'Right Ventricle', description: 'Crescent-shaped muscular chamber propelling deoxygenated blood to pulmonic bed.', position: [-0.18, 0, 0.1], size: [0.65, 0.85, 0.65], explodedOffset: [-0.5, 0, 0.4], shape: 'custom', color: '#9f1239' },
      { id: 'ascending_aorta', name: 'Ascending Aorta', description: 'Large high-elasticity arterial trunk distributing oxygenated blood throughout the body.', position: [0.08, 0.8, 0], size: [0.35, 1.1, 0.35], explodedOffset: [0.2, 0.9, 0], shape: 'cylinder', color: '#f43f5e' },
      { id: 'trachea', name: 'Trachea', description: 'Rigid airway tube reinforced with hyaline cartilage rings guiding air to bronchi.', position: [0, 1.2, -0.2], size: [0.22, 1.2, 0.22], explodedOffset: [0, 1.2, -0.5], shape: 'cylinder', color: '#38bdf8' },
      { id: 'left_lung', name: 'Left Lung', description: 'Dual-lobed pulmonary organ containing 150 million alveoli for oxygen-CO2 exchange.', position: [0.85, 0.3, -0.1], size: [0.8, 1.6, 0.7], explodedOffset: [1.5, 0.3, 0], shape: 'custom', color: '#fb7185' },
      { id: 'right_lung', name: 'Right Lung', description: 'Tri-lobed pulmonary organ performing bulk diffusion of atmospheric gases.', position: [-0.85, 0.3, -0.1], size: [0.85, 1.6, 0.75], explodedOffset: [-1.5, 0.3, 0], shape: 'custom', color: '#fb7185' }
    ]
  },

  arduino_uno: {
    id: 'arduino_uno',
    name: 'Arduino UNO R3',
    path: '/models/procedural/arduino_uno',
    assetPath: 'procedural/engineering/arduino_uno',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: 'ATmega328P based microcontroller board.',
    defaultScale: 3.0,
    intelligence: {
      category: AssetCategory.ELECTRONIC,
      targetDetailLevel: DetailLevel.L3_DIGITAL_TWIN,
      functionalTraits: ['microcontroller', 'usb_port', 'power_jack', 'pin_headers', 'pcb_traces'],
      generationRules: {
        'geometry': 'Must feature recognizable UNO board shape, exact connector locations, and surface-mount components',
        'materials': 'Silkscreen overlays, glowing copper traces, distinct chip packaging',
        'hierarchy': 'PCB_Base > (Connectors, ICs, Headers, Power_Components)'
      }
    },
    educationalInformation: {
      overview: 'Open-source electronics platform.',
      keyFeatures: ['ATmega328P IC', 'Digital/Analog I/O', 'USB Interface'],
      workingPrinciple: 'Executes instructions.',
      applications: ['Prototyping', 'Robotics', 'Automation'],
      specifications: { 'Microcontroller': 'ATmega328P', 'Operating Voltage': '5V', 'Clock Speed': '16 MHz' }
    },
    components: [
      { id: 'uno_pcb', name: 'PCB Substrate', description: 'Six-layer FR4 copper-clad substrate board carrying every other component.', position: [0, 0, 0], size: [1.0, 0.05, 1.4], explodedOffset: [0, -0.3, 0], shape: 'box', color: '#044530' },
      { id: 'uno_atmega', name: 'ATmega328P MCU (DIP-28)', description: '8-bit AVR RISC microcontroller — the board\'s brain. Runs at 16 MHz, 32 KB flash, 2 KB SRAM.', position: [0.08, 0.06, 0.22], size: [0.14, 0.07, 0.34], explodedOffset: [0, 0.55, 0], shape: 'box', color: '#1c1c1e' },
      { id: 'uno_crystal', name: '16 MHz Crystal Oscillator', description: 'Ceramic resonator providing the precise clock signal the ATmega328P times every instruction against.', position: [0.22, 0.05, 0.42], size: [0.07, 0.07, 0.05], explodedOffset: [0.3, 0.4, 0.3], shape: 'cylinder', color: '#c6c9ce' },
      { id: 'uno_regulator', name: 'Voltage Regulator (TO-220)', description: 'Steps external 7–12V DC input down to a clean regulated 5V for the board\'s logic.', position: [-0.28, 0.08, 0.55], size: [0.1, 0.12, 0.02], explodedOffset: [-0.3, 0.4, 0.4], shape: 'box', color: '#1c1c1e' },
      { id: 'uno_usb', name: 'USB-B Connector', description: 'USB programming and serial interface port — also supplies 5V power from a host computer.', position: [-0.35, 0.12, -0.6], size: [0.3, 0.25, 0.3], explodedOffset: [-0.5, 0.2, -0.4], shape: 'box', color: '#94a3b8' },
      { id: 'uno_dc', name: 'DC Barrel Jack', description: 'External power input socket accepting 7–12V DC, feeding the onboard voltage regulator.', position: [-0.35, 0.12, 0.6], size: [0.26, 0.24, 0.3], explodedOffset: [-0.5, 0, 0.5], shape: 'box', color: '#0f172a' },
      { id: 'uno_reset', name: 'Reset Button', description: 'Momentary pushbutton that restarts the running sketch from the beginning.', position: [-0.1, 0.04, -0.55], size: [0.08, 0.04, 0.08], explodedOffset: [-0.15, 0.3, -0.7], shape: 'box', color: '#1c1c1e' },
      { id: 'uno_leds', name: 'Status LEDs (Power/TX/RX/L)', description: 'Four indicator LEDs: power-on (green), serial TX/RX activity (orange), and the user-programmable pin-13 LED (red).', position: [0.08, 0.03, -0.3], size: [0.4, 0.02, 0.06], explodedOffset: [0.1, 0.35, -0.5], shape: 'box', color: '#4ade80' },
      { id: 'uno_icsp', name: 'ICSP Header (2x3)', description: 'In-Circuit Serial Programming header — lets external programmers flash the bootloader directly.', position: [0.1, 0.05, 0.02], size: [0.22, 0.03, 0.12], explodedOffset: [0.15, 0.3, 0.1], shape: 'box', color: '#0f172a' },
      { id: 'uno_headers', name: 'Digital & Power I/O Headers', description: 'Female header rows breaking out the digital I/O, power and analog pins for shields and jumper wires.', position: [0.4, 0.1, 0], size: [0.1, 0.2, 1.2], explodedOffset: [0.5, 0.2, 0], shape: 'box', color: '#0f172a' },
      { id: 'uno_passives', name: 'Passive Components', description: 'Scattered ceramic/electrolytic capacitors and resistors for decoupling, filtering and current-limiting around the board.', position: [0.0, 0.03, 0.4], size: [0.4, 0.06, 0.2], explodedOffset: [0.2, 0.15, 0.6], shape: 'box', color: '#d99a3a' },
    ]
  },

  esp32: {
    id: 'esp32',
    name: 'ESP32 Development Board',
    path: '/models/procedural/esp32',
    assetPath: 'procedural/engineering/esp32',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: 'Dual-core MCU with WiFi and Bluetooth.',
    defaultScale: 3.0,
    educationalInformation: {
      overview: 'Low-cost, low-power system on a chip.',
      keyFeatures: ['ESP-WROOM-32', 'WiFi', 'Bluetooth'],
      workingPrinciple: 'Executes instructions and handles wireless comms.',
      applications: ['IoT', 'Smart Home', 'Wearables'],
      specifications: { 'Microcontroller': 'ESP32', 'Operating Voltage': '3.3V', 'Clock Speed': '240 MHz' }
    },
    animations: ['explodedView'],
    explodedParts: ['esp32_pcb', 'esp32_module', 'esp32_usb', 'esp32_uart_chip', 'esp32_regulator', 'esp32_buttons', 'esp32_led', 'esp32_headers', 'esp32_passives'],
    components: [
      { id: 'esp32_pcb', name: 'ESP32 PCB', description: 'Matte black system board carrying the WROOM-32 module and all supporting circuitry.', position: [0, 0, 0], size: [0.6, 0.05, 1.2], explodedOffset: [0, -0.3, 0], shape: 'box', color: '#111111' },
      { id: 'esp32_module', name: 'ESP-WROOM-32 Module', description: 'A metal RF-shielded can soldered onto its own small substrate, containing the dual-core Tensilica LX6 MCU, flash memory, and WiFi/Bluetooth radio.', position: [0, 0.05, 0.1], size: [0.45, 0.08, 0.5], explodedOffset: [0, 0.5, 0.1], shape: 'box', color: '#cbd5e1' },
      { id: 'esp32_usb', name: 'Micro-USB Port', description: 'Power and UART programming interface — flashes firmware and provides 5V input.', position: [0, 0.05, -0.55], size: [0.2, 0.08, 0.15], explodedOffset: [0, 0.3, -0.45], shape: 'box', color: '#94a3b8' },
      { id: 'esp32_uart_chip', name: 'USB-to-UART Bridge Chip', description: 'A small surface-mount chip (e.g. CP2102) that translates USB signals from your computer into the serial UART the ESP32 actually speaks.', position: [0.15, 0.04, -0.4], size: [0.1, 0.02, 0.08], explodedOffset: [0.25, 0.25, -0.35], shape: 'box', color: '#1c1c1e' },
      { id: 'esp32_regulator', name: 'AMS1117 Voltage Regulator', description: 'SOT-223 package regulator stepping the 5V USB supply down to the 3.3V the ESP32 logic requires.', position: [-0.18, 0.04, -0.4], size: [0.06, 0.02, 0.08], explodedOffset: [-0.25, 0.25, -0.35], shape: 'box', color: '#1c1c1e' },
      { id: 'esp32_buttons', name: 'BOOT & EN Buttons', description: 'Two tactile buttons: EN resets the chip, BOOT held at power-up puts it into firmware-flashing mode.', position: [0.2, 0.04, 0.5], size: [0.16, 0.04, 0.06], explodedOffset: [0.3, 0.3, 0.6], shape: 'box', color: '#1c1c1e' },
      { id: 'esp32_led', name: 'Power/Status LED', description: 'Onboard indicator LED confirming the board is powered.', position: [-0.2, 0.04, 0.5], size: [0.03, 0.03, 0.03], explodedOffset: [-0.3, 0.3, 0.6], shape: 'box', color: '#4ade80' },
      { id: 'esp32_headers', name: 'Dual 19-Pin Headers', description: 'Two rows of 19 pins each (38 total) breaking out GPIO, power, and communication buses along both long edges.', position: [0, 0.05, 0], size: [0.55, 0.15, 1.1], explodedOffset: [0.6, 0.3, 0], shape: 'box', color: '#1f2937' },
      { id: 'esp32_passives', name: 'Passive Components', description: 'Decoupling capacitors and pull-up/pull-down resistors scattered around the module and UART bridge.', position: [0, 0.03, -0.15], size: [0.3, 0.04, 0.15], explodedOffset: [-0.5, 0.15, -0.1], shape: 'box', color: '#d99a3a' },
    ]
  },

  sg90_servo: {
    id: 'sg90_servo',
    name: 'SG90 Micro Servo',
    path: '/models/procedural/sg90_servo',
    assetPath: 'procedural/engineering/sg90_servo',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: 'TowerPro SG90 9g Micro Servo Motor.',
    defaultScale: 4.0,
    educationalInformation: {
      overview: 'Small, lightweight servo motor.',
      keyFeatures: ['DC Motor', 'Gear Reduction', 'Control Board'],
      workingPrinciple: 'Uses PWM signals to determine desired angle.',
      functionalPaths: {
        'Control Path': ['pwm_command', 'control_board', 'dc_motor', 'gear_reduction', 'output_shaft', 'potentiometer']
      },
      applications: ['RC Vehicles', 'Small Robotics', 'Sensor Mounts'],
      specifications: { 'Torque': '1.8 kg-cm', 'Speed': '0.12 sec/60°', 'Weight': '9g' }
    },
    components: [
      { id: 'sg90_lower_casing', name: 'Lower Translucent Case', description: 'Polycarbonate protective lower enclosure.', position: [0, -0.15, 0], size: [0.4, 0.3, 0.25], explodedOffset: [0, -0.4, 0], shape: 'box', color: '#2563eb' },
      { id: 'sg90_upper_casing', name: 'Upper Gear Casing', description: 'Molded casing with mounting flanges.', position: [0, 0.15, 0], size: [0.4, 0.3, 0.25], explodedOffset: [0, 0.4, 0], shape: 'box', color: '#2563eb' },
      { id: 'sg90_dc_motor', name: 'Coreless DC Motor', description: 'High-speed brushed DC actuator.', position: [-0.08, 0, 0], size: [0.15, 0.25, 0.15], explodedOffset: [-0.3, 0, 0], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'sg90_gear_train', name: 'Nylon Gear Train', description: 'Reduction gear set with output spline.', position: [0.08, 0.12, 0], size: [0.2, 0.2, 0.2], explodedOffset: [0, 0.5, 0], shape: 'cylinder', color: '#f8fafc' },
      { id: 'sg90_pcb', name: 'PWM Control Board', description: 'Internal servo amplifier circuit.', position: [0, -0.22, 0], size: [0.35, 0.04, 0.2], explodedOffset: [0, -0.3, 0], shape: 'box', color: '#047857' }
    ]
  },
  
  solar_panel: {
    id: 'solar_panel',
    name: 'Solar Panel 70x70mm',
    path: '/models/procedural/solar_panel',
    assetPath: 'procedural/engineering/solar_panel',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: 'Monocrystalline photovoltaic panel.',
    defaultScale: 3.0,
    educationalInformation: {
      overview: 'Converts light energy directly into electricity.',
      keyFeatures: ['Monocrystalline Silicon', 'Aluminum Frame', 'Junction Box'],
      workingPrinciple: 'Photons knock electrons loose generating electricity.',
      applications: ['Solar Tracking', 'Power Generation'],
      specifications: { 'Voltage': '6V', 'Size': '70x70mm' }
    },
    components: [
      { id: 'sp_glass', name: 'Tempered Front Glass', description: 'High-transmittance anti-reflective glass.', position: [0, 0.04, 0], size: [1.4, 0.02, 1.4], explodedOffset: [0, 0.5, 0], shape: 'box', color: '#38bdf8' },
      { id: 'sp_cells', name: 'Monocrystalline Solar Cells', description: 'Textured silicon wafer array.', position: [0, 0.01, 0], size: [1.35, 0.01, 1.35], explodedOffset: [0, 0.2, 0], shape: 'box', color: '#020617' },
      { id: 'sp_frame', name: 'Anodized Aluminum Frame', description: 'Structural extruded aluminum border.', position: [0, 0, 0], size: [1.45, 0.06, 1.45], explodedOffset: [0, 0, 0], shape: 'box', color: '#e2e8f0' },
      { id: 'sp_backsheet', name: 'Tedlar Protective Backsheet', description: 'Weatherproof polymer rear layer.', position: [0, -0.02, 0], size: [1.38, 0.01, 1.38], explodedOffset: [0, -0.3, 0], shape: 'box', color: '#f8fafc' },
      { id: 'sp_jbox', name: 'Bypass Diode Junction Box', description: 'Rear terminal box with bypass protection.', position: [0, -0.05, 0.4], size: [0.3, 0.04, 0.3], explodedOffset: [0, -0.5, 0], shape: 'box', color: '#0f172a' }
    ]
  },

  ldr_sensor: {
    id: 'ldr_sensor',
    name: 'LDR Photoresistor',
    path: '/models/ldr.glb',
    assetPath: '/models/ldr.glb',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: 'Light Dependent Resistor sensor.',
    defaultScale: 8.0,
    educationalInformation: {
      overview: 'A passive electronic component whose resistance decreases with increasing light.',
      keyFeatures: ['Cadmium Sulfide Track', 'Ceramic Base', 'Epoxy Dome'],
      workingPrinciple: 'Incident photons give bound electrons energy to jump to conduction band.',
      applications: ['Light Meters', 'Solar Trackers'],
      specifications: { 'Dark Resistance': '1 MΩ', 'Light Resistance': '10-20 kΩ' }
    },
    components: [
      { id: 'ldr_model', name: 'LDR Sensor', description: 'High-Fidelity LDR.', position: [0, 0, 0], size: [0.2, 0.4, 0.2], explodedOffset: [0, 0, 0], shape: 'box', assetPath: '/models/ldr.glb', assetScale: 1.0 }
    ]
  },

  resistor_10k: {
    id: 'resistor_10k',
    name: '10K Ohm Resistor',
    path: '/models/resistor_10k.glb',
    assetPath: '/models/resistor_10k.glb',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: '1/4W 10K ohm through-hole resistor.',
    defaultScale: 10.0,
    educationalInformation: {
      overview: 'A passive electrical component that implements electrical resistance.',
      keyFeatures: ['Carbon Film', 'Color Bands', 'Axial Leads'],
      workingPrinciple: 'Opposes the flow of electric current.',
      applications: ['Voltage Dividers', 'Current Limiting'],
      specifications: { 'Resistance': '10kΩ', 'Tolerance': '5%', 'Power Rating': '1/4 W' }
    },
    components: [
      { id: 'res_model', name: '10K Resistor', description: 'High-Fidelity Resistor.', position: [0, 0, 0], size: [0.6, 0.1, 0.1], explodedOffset: [0, 0, 0], shape: 'box', assetPath: '/models/resistor_10k.glb', assetScale: 1.0 }
    ]
  },

  heliomotion: {
    id: 'heliomotion',
    name: 'HELIOMOTION Dual-Axis Solar Tracker',
    path: '/models/procedural/heliomotion',
    assetPath: 'procedural/engineering/heliomotion',
    modelStatus: 'AVAILABLE',
    category: 'Engineering',
    description: 'Complete dual-axis solar tracking prototype assembly featuring base frame, dual SG90 servo motors, solar panel assembly, and Arduino microcontroller.',
    defaultScale: 3.0,
    engineeringMetadata: {
      assemblyType: 'Dual-Axis Mechatronic System',
      totalWeight: '480g',
      designStandard: 'ISO 9001 / IEEE Solar Mechatronics Spec',
      designPurpose: 'Autonomous solar radiation optimization via active dual-axis tracking',
      operationalLimits: {
        'Max Wind Speed': '15 m/s',
        'Operating Temp': '-10°C to +65°C',
        'Input Voltage': '4.8V - 6.0V DC',
        'Max Tilt Angle': '±60 degrees'
      },
      maintenanceNotes: [
        'Inspect nylon gear mesh on SG90 servos every 500 operational hours.',
        'Clean photovoltaic glass surface monthly with deionized water.',
        'Check LDR sensor calibration quarterly under standard test conditions.'
      ]
    },
    educationalInformation: {
      overview: 'An automated mechanism orienting a solar panel payload towards the Sun to maximize energy capture.',
      keyFeatures: ['Dual-Axis Tracking', 'LDR Sensor Array', 'SG90 Micro Servos', 'Arduino Microcontroller', 'Complete Assembled Unit'],
      workingPrinciple: 'LDR sensors detect light intensity differences. The Arduino calculates the optimal angle and drives the servos to align the panel perpendicularly to the light source.',
      functionalPaths: {
        'Tracking Loop': ['light_direction', 'ldr_sensor', 'arduino_controller', 'servo_movement', 'panel_orientation']
      },
      applications: ['Solar Power Plants', 'Spacecraft Solar Arrays', 'Educational Robotics'],
      specifications: { 'Degrees of Freedom': '2 (Pan & Tilt)', 'Sensors': 'LDR', 'Actuators': 'SG90 Servo', 'Controller': 'Arduino UNO' }
    },
    components: [
      { id: 'heliomotion.frame', name: 'Structural Frame & Mast', description: 'Machined anodized aluminum mounting frame.', position: [0, 0, 0], size: [0.8, 1.2, 0.8], explodedOffset: [0, -0.5, 0], shape: 'cylinder', color: '#475569' },
      { id: 'heliomotion.panel', name: 'Photovoltaic Array', description: 'High-efficiency dual-axis solar module.', position: [0, 0.8, 0], size: [1.6, 0.08, 1.6], explodedOffset: [0, 0.6, 0], shape: 'box', color: '#0284c7' },
      { id: 'heliomotion.servo_pan', name: 'Pan Azimuth Actuator', description: 'Base 360-degree continuous rotation servo.', position: [0, -0.2, 0], size: [0.3, 0.25, 0.2], explodedOffset: [-0.4, -0.2, 0], shape: 'box', color: '#2563eb' },
      { id: 'heliomotion.servo_tilt', name: 'Tilt Elevation Actuator', description: 'Upper altitude articulation micro servo.', position: [0, 0.5, 0], size: [0.25, 0.2, 0.2], explodedOffset: [0.4, 0.5, 0], shape: 'box', color: '#2563eb' },
      { id: 'heliomotion.ldr_array', name: 'Quadrant LDR Pyranometer', description: 'Cross-baffled light sensor array.', position: [0, 0.88, 0], size: [0.3, 0.15, 0.3], explodedOffset: [0, 1.0, 0], shape: 'cylinder', color: '#f59e0b' },
      { id: 'heliomotion.arduino', name: 'Embedded Controller Board', description: 'Arduino microcontroller running sun-tracking PID logic.', position: [0.35, 0.1, 0], size: [0.5, 0.1, 0.7], explodedOffset: [0.6, 0.1, 0], shape: 'box', color: '#044530' },
      { id: 'heliomotion.wiring', name: 'Silicone Wiring Harness', description: 'Flexible low-resistance cabling loom.', position: [0, 0.3, 0], size: [0.1, 0.6, 0.1], explodedOffset: [0, 0.3, 0.4], shape: 'cylinder', color: '#ef4444' }
    ]
  },


  
  
    
  
  
  
  
  silicon_pv_cell: {
    id: 'silicon_pv_cell',
    name: 'Silicon Photovoltaic Cell',
    path: '/models/procedural/silicon_pv_cell',
    modelStatus: 'AVAILABLE',
    category: 'Educational',
    description: 'Microscopic educational visualization of a silicon crystal structure in a photovoltaic cell.',
    defaultScale: 10.0,
    educationalInformation: {
      overview: 'Atomic-scale visualization showing how photons interact with silicon atoms to generate electric current.',
      keyFeatures: ['Silicon Crystal Lattice', 'Photon Interaction', 'Electron-Hole Pairs'],
      workingPrinciple: 'Photons hit the silicon lattice and transfer energy to electrons, knocking them loose and creating electron-hole pairs.',
      applications: ['Solar Energy', 'Semiconductor Physics'],
      specifications: { 'Material': 'Monocrystalline Silicon', 'Process': 'Photovoltaic Effect' }
    },
    components: [
      { id: 'pv_cell_crystal', name: 'Silicon Crystal Lattice', description: 'Crystal structure of silicon atoms.', position: [0, 0, 0], size: [0.8, 0.4, 0.8], explodedOffset: [0, 0.5, 0], shape: 'box', color: '#38bdf8' }
    ]
  },

  solar_semiconductor: {
    id: 'solar_semiconductor',
    name: 'Solar Semiconductor Structure',
    path: '/models/procedural/solar_semiconductor',
    modelStatus: 'AVAILABLE',
    category: 'Educational',
    description: 'Educational cross-section of a P-N junction solar cell.',
    defaultScale: 4.0,
    educationalInformation: {
      overview: 'Shows the layered structure of a solar cell including N-type and P-type doped silicon forming a P-N junction.',
      keyFeatures: ['N-Type Layer (Phosphorus Doped)', 'P-Type Layer (Boron Doped)', 'Depletion Zone'],
      workingPrinciple: 'The built-in electric field at the P-N junction separates the electron-hole pairs created by light, forcing electrons to flow through an external circuit.',
      applications: ['Photovoltaic Cell Manufacturing', 'Solid State Physics'],
      specifications: { 'Junction Type': 'P-N Junction', 'Dopants': 'Phosphorus (N), Boron (P)' }
    },
    components: [
      { id: 'pn_junction', name: 'P-N Junction', description: 'Semiconductor layers.', position: [0, 0, 0], size: [1.0, 0.2, 1.0], explodedOffset: [0, 0.5, 0], shape: 'box', color: '#0f172a' }
    ]
  },

  
  
  rotary_engine: {
    id: 'rotary_engine',
    name: 'Wankel Rotary Engine',
    path: '/models/procedural/rotary',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'A type of internal combustion engine using an eccentric rotary design to convert pressure into rotating motion.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'The Wankel engine uses a triangular rotor revolving inside an oval-like epitrochoidal housing.',
      keyFeatures: ['Triangular Rotor', 'Epitrochoidal Housing', 'No Valvetrain Required', 'High RPM Capability'],
      workingPrinciple: 'The three rotor apices seal against the housing, creating three expanding and contracting combustion chambers per revolution.',
      applications: ['Sports Cars', 'Light Aircraft', 'Racing Go-Karts'],
      specifications: { 'Displacement': '1.3L (equivalent)', 'Max RPM': '9000+', 'Moving Parts': '3 (Rotor, Eccentric Shaft)' }
    },
    components: [
      { id: 'rotor_housing', name: 'Epitrochoidal Housing', description: 'Figure-8 shaped combustion chamber casing.', position: [0, 0, 0], size: [1.2, 1.2, 0.4], explodedOffset: [0, 0, -0.6], shape: 'torus', color: '#94a3b8' },
      { id: 'tri_rotor', name: 'Triangular Rotor', description: 'Reuleaux triangle shaped rotor compressing fuel and air.', position: [0, 0, 0], size: [0.8, 0.8, 0.3], explodedOffset: [0, 0.8, 0], shape: 'cylinder', color: '#475569' },
      { id: 'eccentric_shaft', name: 'Eccentric Output Shaft', description: 'Central shaft translating orbital motion into pure rotation.', position: [0, 0, 0], size: [0.15, 0.15, 1.4], explodedOffset: [0, 0, 0.8], shape: 'cylinder', color: '#cbd5e1' }
    ]
  },

  tesla_motor: {
    id: 'tesla_motor',
    name: 'AC Induction Motor Assembly',
    path: '/models/procedural/tesla',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'A high-performance liquid-cooled AC induction electric motor integrated with a single-speed reduction gear.',
    defaultScale: 1.2,
    educationalInformation: {
      overview: 'Modern electric vehicle drivetrain integrating motor, inverter, and differential into a single drive unit.',
      keyFeatures: ['3-Phase AC Induction', 'Liquid Cooling Jacket', 'Copper Bar Rotor', 'Silicon-Carbide Inverter'],
      workingPrinciple: 'Inverter converts DC battery power to 3-phase AC, creating a rotating magnetic field in the stator that induces opposing current in the copper rotor.',
      applications: ['Electric Vehicles', 'High-Speed Trains'],
      specifications: { 'Peak Power': '350 kW', 'Max Speed': '18,000 RPM', 'Cooling': 'Glycol/Water mixture' }
    },
    components: [
      { id: 'tm_inverter', name: 'SiC Power Inverter', description: 'Converts 400V DC to 3-Phase AC at variable frequencies.', position: [0, 0.6, 0], size: [0.8, 0.3, 0.8], explodedOffset: [0, 0.8, 0], shape: 'box', color: '#334155' },
      { id: 'tm_stator', name: 'Copper Wound Stator', description: 'Stationary electromagnetic coils generating rotating magnetic fields.', position: [0, 0, 0], size: [1.0, 1.0, 1.2], explodedOffset: [0, 0, -0.8], shape: 'cylinder', color: '#d97706' },
      { id: 'tm_rotor', name: 'Copper-Cage Rotor', description: 'Solid copper bars embedded in a steel core reacting to stator fields.', position: [0, 0, 0], size: [0.75, 0.75, 1.2], explodedOffset: [0, 0, 0.8], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'tm_gearbox', name: 'Single-Speed Gearbox', description: '9:1 reduction gear integrating an open differential.', position: [0, 0, 0.8], size: [0.9, 0.9, 0.4], explodedOffset: [0, -0.6, 1.0], shape: 'box', color: '#94a3b8' }
    ]
  },

  li_ion_battery: {
    id: 'li_ion_battery',
    name: '18650 Li-Ion Cell Pack',
    path: '/models/procedural/battery',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'An array of cylindrical lithium-ion 18650 cells wired in series and parallel with an active BMS.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Rechargeable energy storage module combining multiple high-density lithium cells.',
      keyFeatures: ['18650 Cylindrical Form Factor', 'Nickel Strip Spot-Welded Connections', 'Active Battery Management System (BMS)'],
      workingPrinciple: 'Lithium ions move from the negative carbon anode to the positive metal oxide cathode during discharge.',
      applications: ['Electric Vehicles', 'Laptops', 'Power Banks'],
      specifications: { 'Nominal Voltage': '3.7V per cell', 'Capacity': '3500 mAh per cell', 'Chemistry': 'NCA / NMC' }
    },
    components: [
      { id: 'bat_bms', name: 'Battery Management System PCB', description: 'Monitors individual cell voltages, temperature, and balances charge.', position: [0, 0.4, 0], size: [1.2, 0.05, 0.8], explodedOffset: [0, 0.6, 0], shape: 'box', color: '#16a34a' },
      { id: 'bat_cells', name: '18650 Cell Array (4x4)', description: 'Matrix of 16 cylindrical lithium-ion cells.', position: [0, 0, 0], size: [1.0, 0.65, 0.6], explodedOffset: [0, -0.4, 0], shape: 'box', color: '#0284c7' },
      { id: 'bat_nickel', name: 'Nickel Busbars', description: 'Conductive spot-welded strips joining cells in series/parallel.', position: [0, 0.35, 0], size: [1.0, 0.02, 0.6], explodedOffset: [0, 0.4, 0], shape: 'box', color: '#cbd5e1' }
    ]
  },


  dna_helix: {
    id: 'dna_helix',
    name: 'DNA Double Helix',
    path: '/models/procedural/dna',
    modelStatus: 'AVAILABLE',
    category: 'Science',
    description: 'Deoxyribonucleic acid molecular structure carrying genetic instructions for all known living organisms.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Two polynucleotide chains coiling around each other to form a right-handed double helix.',
      keyFeatures: ['Sugar-Phosphate Backbone', 'Nitrogenous Base Pairs (A-T, C-G)', 'Right-Handed Twist'],
      workingPrinciple: 'Sequence of bases encodes genetic information, while hydrogen bonds allow the helix to unzip for replication.',
      applications: ['Genomics', 'Biomedical Research', 'Forensics'],
      specifications: { 'Diameter': '2 nm', 'Turn Length': '3.4 nm (10 base pairs)' }
    },
    components: [
      { id: 'dna_backbone1', name: 'Sugar-Phosphate Backbone (Strand A)', description: 'Structural framework of nucleic acids.', position: [-0.2, 0, 0], size: [0.1, 2.0, 0.1], explodedOffset: [-0.5, 0, 0], shape: 'cylinder', color: '#0ea5e9' },
      { id: 'dna_backbone2', name: 'Sugar-Phosphate Backbone (Strand B)', description: 'Anti-parallel structural framework.', position: [0.2, 0, 0], size: [0.1, 2.0, 0.1], explodedOffset: [0.5, 0, 0], shape: 'cylinder', color: '#0ea5e9' },
      { id: 'dna_bases', name: 'Nucleobase Pairs (A-T / C-G)', description: 'Hydrogen-bonded rungs connecting the two backbones.', position: [0, 0, 0], size: [0.4, 1.8, 0.05], explodedOffset: [0, 0, 0.5], shape: 'box', color: '#f43f5e' }
    ]
  },

  quantum_particle: {
    id: 'quantum_particle',
    name: 'Quantum Probability Cloud',
    path: '/models/procedural/quantum',
    modelStatus: 'AVAILABLE',
    category: 'Science',
    description: 'Visualization of a quantum particle existing in a superposition of states defined by a wave function.',
    defaultScale: 2.0,
    educationalInformation: {
      overview: 'In quantum mechanics, particles do not have exact positions until measured; they exist as clouds of probability.',
      keyFeatures: ['Superposition', 'Wave-Particle Duality', 'Heisenberg Uncertainty'],
      workingPrinciple: 'The Schrödinger equation dictates the evolution of the wave function over time.',
      applications: ['Quantum Computing', 'Electron Microscopy', 'Cryptography'],
      specifications: { 'State': 'Superposition', 'Math': 'Schrödinger Equation' }
    },
    components: [
      { id: 'qp_core', name: 'Highest Probability Node', description: 'Region where particle observation is most likely.', position: [0, 0, 0], size: [0.4, 0.4, 0.4], explodedOffset: [0, 0, 0], shape: 'sphere', color: '#a855f7' },
      { id: 'qp_cloud', name: 'Wave Function Interference Pattern', description: 'Rippling shells of decreasing probability density.', position: [0, 0, 0], size: [1.5, 1.5, 1.5], explodedOffset: [0, 0.6, 0], shape: 'torus', color: '#d946ef' }
    ]
  },

  iron_man_suit: {
    id: 'iron_man_suit',
    name: 'Mark LXXXV Armor System',
    path: '/models/procedural/stark_suit',
    modelStatus: 'AVAILABLE',
    category: 'Special',
    description: 'Advanced nanotech integration armor featuring autonomous repulsor systems and localized force field generation.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'The pinnacle of Stark engineering, utilizing nano-particulate structures for real-time armor reconfiguration.',
      keyFeatures: ['Palladium-Core Arc Reactor', 'Vibranium-Alloy Nano Plating', 'Repulsor Flight Stabilizers', 'Heads-Up Targeting Display'],
      workingPrinciple: 'Neuro-kinetic interface reads operator intent, dynamically assembling nano-structures into weapons, shields, or thrusters.',
      applications: ['Global Security', 'Deep Space Combat', 'Heavy Rescue'],
      specifications: { 'Power Source': 'New Element Arc Reactor', 'Material': 'Gold-Titanium / Nanoparticles', 'Flight Speed': 'Mach 8+' }
    },
    components: [
      { id: 'im_helmet', name: 'Tactical HUD Helmet', description: 'Neuro-reactive visor providing 360-degree situational awareness.', position: [0, 1.2, 0], size: [0.4, 0.5, 0.45], explodedOffset: [0, 1.8, 0], shape: 'sphere', color: '#dc2626' },
      { id: 'im_reactor', name: 'Chest Arc Reactor', description: 'High-yield clean energy fusion generator powering all suit systems.', position: [0, 0.5, 0.25], size: [0.2, 0.2, 0.1], explodedOffset: [0, 0.5, 0.8], shape: 'cylinder', color: '#22d3ee' },
      { id: 'im_chest', name: 'Nano-Plated Chest Armor', description: 'Interlocking armor plates defending vital organs.', position: [0, 0.4, 0], size: [0.9, 0.8, 0.4], explodedOffset: [0, 0.8, -0.4], shape: 'box', color: '#dc2626' },
      { id: 'im_arms', name: 'Repulsor Arm Mechanisms', description: 'Articulated limb segments housing plasma projection arrays.', position: [0.7, 0.2, 0], size: [0.25, 0.9, 0.25], explodedOffset: [1.2, 0.2, 0], shape: 'cylinder', color: '#f59e0b' },
      { id: 'im_legs', name: 'Flight Stabilizer Legs', description: 'Lower mobility units containing primary thrust nozzles.', position: [0, -0.6, 0], size: [0.4, 1.0, 0.3], explodedOffset: [0, -1.2, 0], shape: 'box', color: '#dc2626' }
    ]
  },

  // Electronics Engineering Library


  raspberry_pi: {
    id: 'raspberry_pi',
    name: 'Raspberry Pi 4 Model B',
    path: '/models/procedural/raspberry_pi',
    assetPath: 'procedural/electronics/raspberry_pi',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'A powerful single-board computer with a quad-core 64-bit ARM processor, dual 4K display support, and full Linux OS capabilities.',
    defaultScale: 1.0,
    metadata: { architecture: 'ARM Cortex-A72 64-bit', clockSpeed: '1.5 GHz', ram: '4GB LPDDR4' },
    educationalInformation: {
      overview: 'The Raspberry Pi 4 Model B offers ground-breaking increases in processor speed, multimedia performance, memory, and connectivity compared to prior generations.',
      keyFeatures: [
        'Broadcom BCM2711, Quad-core Cortex-A72 (ARM v8) 64-bit SoC @ 1.5GHz',
        '4GB LPDDR4-3200 SDRAM',
        'Dual micro-HDMI ports supporting up to 4kp60',
        'Gigabit Ethernet, 2.4/5.0 GHz Wi-Fi, Bluetooth 5.0',
        '2x USB 3.0 ports & 2x USB 2.0 ports'
      ],
      workingPrinciple: 'Boots a full Linux distribution (Raspberry Pi OS) from an SD card, executing multi-threaded software desktop workloads, media decoding, and direct hardware GPIO bit-banging.',
      applications: ['Personal Desktop Computer', 'Home Media Server', 'Computer Vision Edge Nodes', 'Robotics Master Controller'],
      specifications: {
        'Processor': 'Broadcom BCM2711 Quad-Core @ 1.5GHz',
        'RAM': '4GB LPDDR4',
        'Connectivity': 'Gigabit Ethernet, Wi-Fi 5, BT 5.0',
        'Video Output': '2x Micro-HDMI (4K60)',
        'Power': '5V DC via USB-C'
      }
    },
    animations: ['explodedView'],
    explodedParts: ['rpi_pcb', 'rpi_cpu', 'rpi_ram', 'rpi_usb3', 'rpi_eth', 'rpi_gpio', 'rpi_hdmi', 'rpi_usbc'],
    components: [
      { id: 'rpi_pcb', name: 'Green FR4 Base PCB', description: '6-layer high-density PCB with embedded ground planes and thermal vias.', position: [0, -0.05, 0], size: [2.5, 0.08, 1.8], explodedOffset: [0, -0.7, 0], shape: 'box', color: '#15803d' },
      { id: 'rpi_cpu', name: 'BCM2711 Quad-Core CPU', description: 'Broadcom 64-bit ARM Cortex-A72 CPU with aluminum heat spreader lid.', position: [-0.3, 0.1, 0.1], size: [0.6, 0.12, 0.6], explodedOffset: [0, 0.9, 0], shape: 'box', color: '#cbd5e1' },
      { id: 'rpi_ram', name: '4GB LPDDR4 RAM Chip', description: 'High-speed system memory chip providing 3200 MT/s bandwidth, stacked on the underside of the board opposite the CPU.', position: [0.3, 0.1, 0.1], size: [0.5, 0.08, 0.5], explodedOffset: [0.3, 0.75, 0.3], shape: 'box', color: '#1e293b' },
      { id: 'rpi_usb3', name: 'Dual USB 3.0 Ports (Blue)', description: 'SuperSpeed USB ports providing up to 5 Gbps data throughput — the blue plastic tongue is the visual tell versus USB 2.0.', position: [1.1, 0.3, -0.4], size: [0.6, 0.45, 0.5], explodedOffset: [0.9, 0.45, -0.5], shape: 'box', color: '#0284c7' },
      { id: 'rpi_eth', name: 'Gigabit Ethernet Jack', description: 'RJ-45 Ethernet port supporting 10/100/1000 Mbps networking with PoE support via an add-on HAT.', position: [1.1, 0.35, 0.4], size: [0.7, 0.5, 0.5], explodedOffset: [0.9, 0.45, 0.5], shape: 'box', color: '#94a3b8' },
      { id: 'rpi_gpio', name: '40-Pin GPIO Header', description: '40-pin (2x20) male expansion header providing I2C, SPI, UART, and 3.3V/5V power for HATs and breadboard jumpers.', position: [-0.2, 0.2, -0.75], size: [2.0, 0.25, 0.18], explodedOffset: [0, 0.8, -0.7], shape: 'box', color: '#0f172a' },
      { id: 'rpi_hdmi', name: 'Dual Micro-HDMI Ports', description: 'Two micro-HDMI outputs supporting independent dual 4K60 displays — a first for the Pi 4.', position: [0.75, 0.15, -0.75], size: [0.5, 0.18, 0.2], explodedOffset: [0.5, 0.6, -0.75], shape: 'box', color: '#1c1c1e' },
      { id: 'rpi_usbc', name: 'USB-C Power Input', description: 'USB-C connector supplying 5V power — the Pi 4 was the first to need a proper 5V/3A supply via USB-C instead of micro-USB.', position: [-0.9, 0.15, -0.75], size: [0.22, 0.1, 0.12], explodedOffset: [-0.5, 0.6, -0.75], shape: 'box', color: '#94a3b8' },
    ]
  },

  servo_motor: {
    id: 'servo_motor',
    name: 'Servo Motor SG90',
    path: '/models/procedural/servo',
    assetPath: 'procedural/electronics/servo',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'A tiny and lightweight servo motor providing controlled angular rotation (0 to 180 degrees) via PWM signals.',
    defaultScale: 2.0,
    educationalInformation: {
      overview: 'The SG90 is a micro servo motor with high output power relative to its compact footprint. It rotates 180 degrees based on pulse-width modulated control signals.',
      keyFeatures: [
        '3-Pole Ferrite Brushed DC Motor',
        'Nylon Gear Reduction Assembly',
        'Integrated Control Circuitry & Potentiometer',
        'Standard 3-Pin Connector (PWM, VCC, GND)'
      ],
      workingPrinciple: 'The internal circuit compares the width of incoming PWM pulses (1ms to 2ms) to the voltage feedback from an internal potentiometer, driving the motor until position error reaches zero.',
      applications: ['Robotic Arm Joints', 'RC Aircraft Controls', 'Camera Pan/Tilt Mounts', 'Automated Lock Mechanisms'],
      specifications: {
        'Weight': '9g',
        'Operating Voltage': '4.8V - 6.0V',
        'Stall Torque': '1.8 kgf·cm',
        'Operating Speed': '0.12 s/60 degrees'
      }
    },
    components: [
      { id: 'servo_case', name: 'Blue ABS Outer Shell', description: 'Lightweight translucent plastic enclosure protecting gear train.', position: [0, 0, 0], size: [0.8, 0.9, 0.4], explodedOffset: [0, 0, -0.6], shape: 'box', color: '#0284c7' },
      { id: 'servo_motor_core', name: 'Internal Coreless DC Motor', description: 'High-RPM micro DC motor converting electrical power into torque.', position: [-0.2, -0.1, 0], size: [0.35, 0.6, 0.35], explodedOffset: [-0.5, -0.3, 0], shape: 'cylinder', color: '#94a3b8' },
      { id: 'servo_gears', name: 'Nylon Reduction Gear Set', description: 'Multi-stage gear train stepping down motor speed while multiplying torque output.', position: [0.15, 0.35, 0], size: [0.4, 0.3, 0.35], explodedOffset: [0, 0.7, 0], shape: 'cylinder', color: '#f8fafc' },
      { id: 'servo_pot', name: 'Position Potentiometer', description: 'Rotary potentiometer providing direct voltage position feedback to controller.', position: [0.15, -0.2, 0], size: [0.25, 0.25, 0.25], explodedOffset: [0.5, -0.4, 0], shape: 'box', color: '#d97706' },
      { id: 'servo_arm', name: 'Output Servo Horn Arm', description: 'External horn attachment transferring angular motion to mechanical links.', position: [0.15, 0.6, 0], size: [0.6, 0.1, 0.15], explodedOffset: [0, 0.9, 0], shape: 'box', color: '#ffffff' }
    ]
  },

  stepper_motor: {
    id: 'stepper_motor',
    name: 'NEMA 17 Stepper Motor',
    path: '/models/procedural/stepper',
    assetPath: 'procedural/electronics/stepper',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'A high-precision brushless DC motor that divides a 360-degree rotation into 200 discrete steps (1.8 deg per step).',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'NEMA 17 stepper motors are widely used in 3D printers, CNC machines, and robotics due to their precise open-loop position control and high holding torque.',
      keyFeatures: [
        '1.8 Degree Step Angle (200 steps per revolution)',
        'High Holding Torque (40 N·cm)',
        'Bipolar 4-Wire Configuration',
        'Precision Stainless Steel D-Shaft'
      ],
      workingPrinciple: 'Electromagnet coils in the stator are energized sequentially in phases. The permanent magnet rotor aligns with the magnetic poles step by step.',
      applications: ['3D Printers (X/Y/Z Axes)', 'CNC Milling Machines', 'Automated Camera Sliders', 'Robotic Manipulators'],
      specifications: {
        'Step Angle': '1.8°',
        'Holding Torque': '40 N·cm',
        'Rated Current': '1.2A per phase',
        'Resistance': '1.7 ohms per phase'
      }
    },
    components: [
      { id: 'stepper_casing', name: 'Black Anodized Aluminum Frame', description: 'NEMA 17 square flange body structure housing stator stack.', position: [0, 0, 0], size: [1.1, 1.1, 1.1], explodedOffset: [0, 0, -0.8], shape: 'box', color: '#1e293b' },
      { id: 'stepper_rotor', name: 'Permanent Magnet Rotor Core', description: 'Toothed multi-pole permanent magnet assembly mounted on drive shaft.', position: [0, 0, 0], size: [0.6, 1.2, 0.6], explodedOffset: [0, 0.8, 0], shape: 'cylinder', color: '#94a3b8' },
      { id: 'stepper_stator', name: 'Copper Stator Windings', description: '8 electromagnetic pole pieces wound with heavy-gauge copper magnet wire.', position: [0, 0, 0], size: [0.95, 0.9, 0.95], explodedOffset: [0.7, 0, 0], shape: 'cylinder', color: '#b45309' },
      { id: 'stepper_shaft', name: '5mm Stainless D-Shaft', description: 'Precision ground output shaft with flat profile for set-screw pulley attachment.', position: [0, 0.7, 0], size: [0.15, 0.8, 0.15], explodedOffset: [0, 1.2, 0], shape: 'cylinder', color: '#e2e8f0' }
    ]
  },

  dc_motor: {
    id: 'dc_motor',
    name: 'Brushed DC Motor 130',
    path: '/models/procedural/dc_motor',
    assetPath: 'procedural/electronics/dc_motor',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'A simple direct-current motor that converts electrical energy into high-speed rotational mechanical energy.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Standard 130-size brushed DC motor operating from 3V to 6V, producing high rotational speeds up to 10,000 RPM.',
      keyFeatures: [
        'Permanent Magnet Stator Field',
        '3-Pole Armature Winding',
        'Mechanical Commutator & Carbon Brushes',
        'Bi-directional Rotation via Polarity Reversal'
      ],
      workingPrinciple: 'Lorentz force pushes current-carrying armature coils inside the stationary magnetic field, rotating the shaft and automatically switching polarities via brushes.',
      applications: ['Toy Vehicles', 'Small Cooling Fans', 'Vibration Feedback Motors', 'Battery Power Tools'],
      specifications: {
        'Operating Voltage': '3V - 6V DC',
        'No-Load Speed': '12,000 RPM @ 3V',
        'Shaft Diameter': '2.0 mm'
      }
    },
    components: [
      { id: 'dc_can', name: 'Nickel-Plated Steel Casing', description: 'Cylindrical housing enclosing stator magnets and providing magnetic flux return path.', position: [0, 0, 0], size: [0.7, 0.9, 0.7], explodedOffset: [0, 0, -0.8], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'dc_armature', name: '3-Pole Armature Winding', description: 'Laminated iron core wrapped with copper coils that rotate when energized.', position: [0, 0, 0], size: [0.5, 0.7, 0.5], explodedOffset: [0, 0.7, 0], shape: 'cylinder', color: '#b45309' },
      { id: 'dc_commutator', name: 'Copper Commutator & Brushes', description: 'Segmented copper ring transferring current from stationary spring brushes to rotating coils.', position: [0, -0.4, 0], size: [0.3, 0.2, 0.3], explodedOffset: [0, -0.6, 0], shape: 'cylinder', color: '#d97706' }
    ]
  },

  brushless_motor: {
    id: 'brushless_motor',
    name: 'Outrunner BLDC Motor',
    path: '/models/procedural/bldc',
    assetPath: 'procedural/electronics/bldc',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'A high-efficiency 3-phase brushless motor with an external rotating bell housing, providing extreme power-to-weight ratio.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Brushless DC Outrunner motors feature stationary internal stator coils and an outer rotating bell containing high-grade neodymium magnets.',
      keyFeatures: [
        'Outrunner Design (Outer Bell Rotates)',
        'High KV Rating (1000 - 2300 RPM/Volt)',
        '3-Phase AC Drive via Electronic Speed Controller (ESC)',
        'High Power Density for Aerial Drones'
      ],
      workingPrinciple: 'An external ESC sequences 3-phase sinusoidal current into stator coils, creating a rotating magnetic field that pulls the outer magnet bell synchronously.',
      applications: ['FPV Racing Drones', 'RC Model Aircraft', 'Electric Skateboards & Scooters', 'Gimbal Stabilization Systems'],
      specifications: {
        'KV Rating': '2300 KV',
        'Max Current': '30A',
        'Input Voltage': '2S - 4S LiPo (7.4V - 14.8V)'
      }
    },
    components: [
      { id: 'bldc_stator', name: 'Stationary Stator Stack', description: 'Silicon steel stator teeth wound with high-purity copper magnet wire.', position: [0, -0.1, 0], size: [0.8, 0.4, 0.8], explodedOffset: [0, -0.6, 0], shape: 'cylinder', color: '#b45309' },
      { id: 'bldc_rotor', name: 'CNC Aluminum Rotor Bell', description: 'Outer rotating bell lined with curved neodymium permanent arc magnets.', position: [0, 0.2, 0], size: [0.95, 0.5, 0.95], explodedOffset: [0, 0.7, 0], shape: 'cylinder', color: '#0284c7' },
      { id: 'bldc_shaft', name: 'Hardened Steel Central Shaft', description: 'Precision shaft supported by dual NMB ball bearings.', position: [0, 0.3, 0], size: [0.12, 0.9, 0.12], explodedOffset: [0, 1.1, 0], shape: 'cylinder', color: '#e2e8f0' }
    ]
  },

  breadboard: {
    id: 'breadboard',
    name: 'Solderless Breadboard',
    path: '/models/procedural/breadboard',
    assetPath: 'procedural/electronics/breadboard',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'A reusable construction grid with 830 tie-points for rapid electronic circuit assembly without soldering.',
    defaultScale: 1.0,
    educationalInformation: {
      overview: 'Standard 830 tie-point solderless breadboard featuring dual power rails on each side and central IC DIP channel.',
      keyFeatures: [
        '630 Terminal Strip Tie-Points',
        '200 Power Distribution Rail Tie-Points',
        'Standard 0.1 inch (2.54mm) Pin Pitch',
        'Nickel-Plated Phosphor Bronze Spring Clips'
      ],
      workingPrinciple: 'Internal metallic spring clips bridge 5 vertical holes in main terminal rows and horizontal power rail lines.',
      applications: ['Rapid Circuit Prototyping', 'Educational Electronics Labs', 'Sensor Testing Bench'],
      specifications: { 'Tie-Points': '830', 'Pin Pitch': '2.54 mm (0.1 in)', 'Max Voltage': '36V', 'Max Current': '2A' }
    },
    components: [
      { id: 'bb_housing', name: 'White ABS Plastic Body', description: 'Insulating plastic shell with molded tie-point grid coordinates.', position: [0, 0, 0], size: [2.8, 0.15, 1.2], explodedOffset: [0, -0.4, 0], shape: 'box', color: '#f8fafc' },
      { id: 'bb_rails', name: 'Dual Power Distribution Rails', description: 'Red(+) and Blue(-) horizontal power bus conductors.', position: [0, 0.08, 0.5], size: [2.6, 0.02, 0.15], explodedOffset: [0, 0.5, 0.4], shape: 'box', color: '#ef4444' }
    ]
  },

  relay_module: {
    id: 'relay_module',
    name: '5V Optocoupled Relay Module',
    path: '/models/procedural/relay',
    assetPath: 'procedural/electronics/relay',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'An electrically operated electromagnetic switch allowing low-voltage microcontrollers to control high-voltage AC mains appliances.',
    defaultScale: 2.0,
    educationalInformation: {
      overview: 'Single-channel 5V relay module with optocoupler galvanic isolation, protecting microcontrollers from high-voltage spikes.',
      keyFeatures: [
        '5V DC Coil Trigger Voltage',
        'Mains Load Capacity: 250V AC / 10A',
        'Optocoupler Phototransistor Isolation',
        'NO (Normally Open) and NC (Normally Closed) Contacts'
      ],
      workingPrinciple: 'Microcontroller signal triggers the opto-LED, turning on a transistor that energizes the electromagnetic coil, magnetically pulling the high-voltage armature contact switch.',
      applications: ['Home Automation Relays', 'Smart Power Outlets', 'Industrial Motor Switching'],
      specifications: { 'Coil Voltage': '5V DC', 'AC Switch Capacity': '10A 250V AC', 'DC Switch Capacity': '10A 30V DC' }
    },
    components: [
      { id: 'relay_cube', name: 'Blue Mechanical Relay Cube', description: 'Sealed plastic housing enclosing coil, spring, and contacts.', position: [0.2, 0.2, 0], size: [0.7, 0.5, 0.6], explodedOffset: [0.2, 0.7, 0], shape: 'box', color: '#0284c7' },
      { id: 'relay_terminals', name: 'High-Voltage Screw Terminal Block', description: '3-position screw terminal for connecting NO, COM, and NC mains wires.', position: [-0.6, 0.2, 0], size: [0.4, 0.4, 0.5], explodedOffset: [-0.6, 0.5, 0], shape: 'box', color: '#16a34a' }
    ]
  },

  ultrasonic_sensor: {
    id: 'ultrasonic_sensor',
    name: 'HC-SR04 Ultrasonic Distance Sensor',
    path: '/models/procedural/ultrasonic',
    assetPath: 'procedural/electronics/ultrasonic',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'Emits 40 kHz ultrasonic sound bursts and calculates precise distance by measuring the echo time-of-flight.',
    defaultScale: 2.5,
    educationalInformation: {
      overview: 'Non-contact ultrasonic range measuring module providing 2cm to 400cm measurement range with 3mm accuracy.',
      keyFeatures: [
        '40 kHz Ultrasonic Acoustic Burst',
        'Range: 2 cm to 400 cm',
        'Trigger and Echo Digital Pins',
        'Operating Voltage: 5V DC'
      ],
      workingPrinciple: 'Trigger pin receives a 10us high pulse, sending 8 ultrasonic cycles. Echo pin goes HIGH for the exact duration until sound reflects back.',
      applications: ['Obstacle Avoidance Robots', 'Liquid Level Gauge', 'Parking Distance Sensors'],
      specifications: { 'Frequency': '40 kHz', 'Range': '2cm - 400cm', 'Measuring Angle': '15 degrees' }
    },
    animations: ['explodedView'],
    explodedParts: ['us_pcb', 'us_trans', 'us_recv', 'us_header'],
    components: [
      { id: 'us_pcb', name: 'HC-SR04 Control PCB', description: 'Blue PCB carrying the timing/trigger circuit that both transducers mount on — without it the two "eyes" have nothing to sit on.', position: [0, -0.1, 0.2], size: [0.95, 0.05, 0.5], explodedOffset: [0, -0.5, 0.3], shape: 'box', color: '#1d4ed8' },
      { id: 'us_trans', name: 'Ultrasonic Transmitter Horn (T)', description: 'Piezoelectric transducer converting electrical pulses into 40 kHz acoustic sound waves.', position: [-0.4, 0.1, 0.2], size: [0.45, 0.4, 0.45], explodedOffset: [-0.4, 0.6, 0.4], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'us_recv', name: 'Ultrasonic Receiver Horn (R)', description: 'Piezoelectric sensor detecting reflected ultrasonic echo bursts, timed against the transmit pulse to compute distance.', position: [0.4, 0.1, 0.2], size: [0.45, 0.4, 0.45], explodedOffset: [0.4, 0.6, 0.4], shape: 'cylinder', color: '#cbd5e1' },
      { id: 'us_header', name: '4-Pin Header (VCC/Trig/Echo/GND)', description: 'The four connections the module exposes: power, trigger pulse in, echo pulse out, and ground.', position: [0, -0.1, -0.1], size: [0.3, 0.1, 0.1], explodedOffset: [0, -0.5, -0.4], shape: 'box', color: '#0f172a' },
    ]
  },


  lcd_display: {
    id: 'lcd_display',
    name: '16x2 Character LCD Module',
    path: '/models/procedural/lcd',
    assetPath: 'procedural/electronics/lcd',
    modelStatus: 'AVAILABLE',
    category: 'Electronics',
    description: 'Displays 32 ASCII alphanumeric characters across two rows of 16 dot-matrix blocks with LED backlighting.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Industry standard HD44780-compatible liquid crystal display module for displaying status text.',
      keyFeatures: [
        '16 Characters x 2 Lines Grid',
        'HD44780 Parallel Controller IC',
        'High-Contrast LED Backlight',
        '5x8 Dot Matrix Character Resolution'
      ],
      workingPrinciple: 'Electric fields twist liquid crystal molecules inside matrix cells, controlling polarized light transmission from the backlight through glass layers.',
      applications: ['System Status Monitors', 'Digital Thermometers', 'User Interface Displays'],
      specifications: { 'Display Format': '16 x 2', 'Character Size': '2.95 x 5.55 mm', 'Operating Voltage': '5V' }
    },
    animations: ['explodedView'],
    explodedParts: ['lcd_pcb', 'lcd_backlight', 'lcd_glass', 'lcd_frame', 'lcd_header', 'lcd_pot'],
    components: [
      { id: 'lcd_pcb', name: 'Driver PCB', description: 'Carries the HD44780 (or compatible) controller chip that turns incoming bytes into pixel patterns.', position: [0, -0.08, 0], size: [1.85, 0.03, 0.85], explodedOffset: [0, -0.6, 0], shape: 'box', color: '#15803d' },
      { id: 'lcd_backlight', name: 'LED Backlight Panel', description: 'An even blue or green LED panel behind the glass that lights up the characters — without it the display is unreadable in the dark.', position: [0, -0.02, 0], size: [1.6, 0.03, 0.6], explodedOffset: [0, -0.2, 0], shape: 'box', color: '#1e3a8a' },
      { id: 'lcd_glass', name: '16x2 Glass LCD Panel', description: 'Dual glass substrate sandwich containing the liquid crystal matrix and polarizers — 16 characters per row, 2 rows, each character a 5x8 dot matrix.', position: [0, 0.1, 0], size: [1.8, 0.1, 0.8], explodedOffset: [0, 0.6, 0], shape: 'box', color: '#06b6d4' },
      { id: 'lcd_frame', name: 'Plastic Bezel Frame', description: 'Mounting frame with corner screw holes that clamps the glass and backlight to the PCB.', position: [0, 0.14, 0], size: [1.9, 0.04, 0.9], explodedOffset: [0, 1.0, 0], shape: 'box', color: '#f1f5f9' },
      { id: 'lcd_header', name: '16-Pin Header', description: 'Connects data lines, power, ground and contrast control — the standard HD44780 pinout every 16x2 LCD shares.', position: [0, -0.08, -0.46], size: [1.6, 0.08, 0.08], explodedOffset: [0, -0.9, -0.6], shape: 'box', color: '#0f172a' },
      { id: 'lcd_pot', name: 'Contrast Potentiometer', description: 'A small trimmer potentiometer adjusting the LCD\'s contrast voltage — new users often miss this and think the screen is "broken" when it\'s just blank.', position: [-0.75, -0.06, 0], size: [0.15, 0.1, 0.15], explodedOffset: [-0.9, -0.5, 0], shape: 'cylinder', color: '#1c1c1e' },
    ]
  },

  // Automotive Engineering Library
  v12_engine: {
    id: 'v12_engine',
    name: 'V12 Combustion Engine',
    path: 'procedural/automotive/v12',
    assetPath: 'procedural/automotive/v12',
    modelStatus: 'AVAILABLE',
    modelVersion: '1.0.0-educational',
    modelKind: 'PROCEDURAL_EDUCATIONAL_MODEL',
    unitSystem: 'UNSPECIFIED',
    evidence: {
      geometryAuthority: 'PROCEDURAL',
      dimensionsStatus: 'UNSPECIFIED',
      simulationStatus: 'PRESENTATION_ANIMATION',
      educationalLevel: 'HIGH_SCHOOL',
      references: [],
      limitations: [
        'Representative V12 visual assembly; not matched to a source-identified OEM variant.',
        'Materials, dimensions, mass, tolerances, firing order, displacement, and rated performance are not source-verified.',
        'Detailed-looking geometry does not establish CAD authority or manufacturing suitability.'
      ]
    },
    capabilities: {
      inspect: true, componentHierarchy: true, hideShow: true, isolate: true, explode: true,
      transparency: true, blueprint: true, kinematics: true,
      validatedSimulation: false, parameterEditing: false, guidedLessons: false, saveProject: false,
      exportGlb: false, exportStep: false, measure: false, deepZoom: false, interiorGeometry: false
    },
    category: 'Automotive',
    description: 'A representative twelve-cylinder visual assembly with two banks of six. It is not tied to an exact OEM variant; V-angle, valvetrain, physical dimensions, materials, and performance figures are not source-verified.',
    defaultScale: 0.8,
    intelligence: {
      category: AssetCategory.MECHANICAL,
      targetDetailLevel: DetailLevel.L3_DIGITAL_TWIN,
      functionalTraits: ['crankshaft', 'pistons', 'connecting_rods', 'valvetrain', 'exhaust', 'cooling', 'lubrication'],
      generationRules: {
        'geometry': 'Must feature distinct cylinder banks, realistic forged shapes, and interconnected moving parts',
        'manufacturing': 'Include casting marks on engine block, machined surfaces on mating flanges, and fasteners',
        'hierarchy': 'Engine_Block > Cylinder_Bank > (Pistons, Rods, Valves)'
      }
    },
    metadata: { displacement: 'Not specified — no source-identified variant', cylinderBank: 'Two banks of six; exact V-angle not source-verified', valvetrain: 'Not specified' },
    animations: ['reciprocatingPistons', 'crankshaftSpin', 'explodedView'],
    explodedParts: [
      'v12.engine_block',
      'v12.cylinder_bank_left',
      'v12.cylinder_bank_right',
      'v12.cylinder_head_left',
      'v12.cylinder_head_right',
      'v12.piston_1',
      'v12.piston_2',
      'v12.piston_3',
      'v12.piston_4',
      'v12.piston_5',
      'v12.piston_6',
      'v12.piston_7',
      'v12.piston_8',
      'v12.piston_9',
      'v12.piston_10',
      'v12.piston_11',
      'v12.piston_12',
      'v12.conrod_1',
      'v12.conrod_2',
      'v12.conrod_3',
      'v12.conrod_4',
      'v12.conrod_5',
      'v12.conrod_6',
      'v12.conrod_7',
      'v12.conrod_8',
      'v12.conrod_9',
      'v12.conrod_10',
      'v12.conrod_11',
      'v12.conrod_12',
      'v12.crankshaft',
      'v12.intake_plenum',
      'v12.exhaust_left',
      'v12.exhaust_right',
      'v12.cooling_system',
      'v12.lubrication_system',
      'v12.electronics_sensors'
    ],
    educationalInformation: {
      overview: 'A V12 piston engine has twelve cylinders arranged in two banks around a common crankshaft. Balance, firing sequence, dimensions, and valvetrain depend on the particular engine design.',
      keyFeatures: [
        'Twelve-cylinder architecture arranged around a common crankshaft',
        'Firing sequence and bank angle depend on the specific engine variant',
        'Valvetrain configuration not specified for this generic visual model',
        'Performance figures and torque curves are not modelled or specified'
      ],
      workingPrinciple: 'A four-stroke cycle occurs across twelve cylinders in a suitable V12 design. This model is a visual representation and does not validate an exact firing order, crankshaft design, torque, or performance.',
      functionalPaths: {
        'Power Path': ['combustion', 'piston', 'connecting_rod', 'crankshaft', 'rotational_output']
      },
      applications: ['Supercars & Luxury Gran Turismos', 'High-Speed Marine Propulsion', 'Aviation Engines'],
      specifications: {
        'Configuration': 'Representative V12 layout; exact variant not identified',
        'Displacement': 'Not specified',
        'Max Power': 'Not specified',
        'Firing Order': 'Not specified for this model'
      }
    },
    components: [
      {
        id: 'v12.engine_block', name: 'Main Crankcase',
        description: 'Main bearing bulkheads, lower structural rails, and engine mounting feet.',
        position: [0, 0, 0], size: [1.9, 1.0, 3.7], explodedOffset: [0, -0.05, 0],
        shape: 'custom', color: '#475569'
      },
      {
        id: 'v12.cylinder_bank_left', name: 'Left Cylinder Bank',
        description: 'Left-bank six-cylinder barrel and liner structure, including its deck and inter-cylinder webs.',
        position: [0, 0, 0], size: [1.15, 1.45, 3.5], explodedOffset: [-1.15, 0.55, 0],
        shape: 'custom', color: '#9aa3ab'
      },
      {
        id: 'v12.cylinder_bank_right', name: 'Right Cylinder Bank',
        description: 'Right-bank six-cylinder barrel and liner structure, including its deck and inter-cylinder webs.',
        position: [0, 0, 0], size: [1.15, 1.45, 3.5], explodedOffset: [1.15, 0.55, 0],
        shape: 'custom', color: '#9aa3ab'
      },
      {
        id: 'v12.cylinder_head_left', name: 'Left Cylinder Head and Cover',
        description: 'Left-bank cylinder head, valve cover, spark-plug wells, and bank-mounted fuel rail visuals.',
        position: [0, 0, 0], size: [1.2, 1.0, 3.6], explodedOffset: [-1.05, 2.05, 0],
        shape: 'custom', color: '#5b646c'
      },
      {
        id: 'v12.cylinder_head_right', name: 'Right Cylinder Head and Cover',
        description: 'Right-bank cylinder head, valve cover, spark-plug wells, and bank-mounted fuel rail visuals.',
        position: [0, 0, 0], size: [1.2, 1.0, 3.6], explodedOffset: [1.05, 2.05, 0],
        shape: 'custom', color: '#5b646c'
      },
      {
        id: 'v12.piston_1',
        name: 'Piston 1',
        description: 'Independently selectable and animated piston 1 in the left cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [-1.65, 1.35, -0.75],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_2',
        name: 'Piston 2',
        description: 'Independently selectable and animated piston 2 in the left cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [-1.65, 1.4200000000000002, -0.44999999999999996],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_3',
        name: 'Piston 3',
        description: 'Independently selectable and animated piston 3 in the left cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [-1.65, 1.4900000000000002, -0.15],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_4',
        name: 'Piston 4',
        description: 'Independently selectable and animated piston 4 in the left cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [-1.65, 1.56, 0.15],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_5',
        name: 'Piston 5',
        description: 'Independently selectable and animated piston 5 in the left cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [-1.65, 1.6300000000000001, 0.44999999999999996],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_6',
        name: 'Piston 6',
        description: 'Independently selectable and animated piston 6 in the left cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [-1.65, 1.7000000000000002, 0.75],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_7',
        name: 'Piston 7',
        description: 'Independently selectable and animated piston 7 in the right cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [1.65, 1.35, -0.75],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_8',
        name: 'Piston 8',
        description: 'Independently selectable and animated piston 8 in the right cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [1.65, 1.4200000000000002, -0.44999999999999996],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_9',
        name: 'Piston 9',
        description: 'Independently selectable and animated piston 9 in the right cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [1.65, 1.4900000000000002, -0.15],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_10',
        name: 'Piston 10',
        description: 'Independently selectable and animated piston 10 in the right cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [1.65, 1.56, 0.15],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_11',
        name: 'Piston 11',
        description: 'Independently selectable and animated piston 11 in the right cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [1.65, 1.6300000000000001, 0.44999999999999996],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.piston_12',
        name: 'Piston 12',
        description: 'Independently selectable and animated piston 12 in the right cylinder bank, including its crown, skirt, ring pack, and wrist pin.',
        position: [0, 0, 0], size: [0.46, 0.62, 0.46],
        explodedOffset: [1.65, 1.7000000000000002, 0.75],
        shape: 'cylinder', color: '#cbd5e1',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; dimensions and alloy not source-verified' }
      },
      {
        id: 'v12.conrod_1',
        name: 'Connecting Rod 1',
        description: 'Independently selectable and animated connecting rod 1, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [-1.0, -0.3, -0.8500000000000001],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_2',
        name: 'Connecting Rod 2',
        description: 'Independently selectable and animated connecting rod 2, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [-1.0, -0.345, -0.51],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_3',
        name: 'Connecting Rod 3',
        description: 'Independently selectable and animated connecting rod 3, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [-1.0, -0.39, -0.17],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_4',
        name: 'Connecting Rod 4',
        description: 'Independently selectable and animated connecting rod 4, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [-1.0, -0.435, 0.17],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_5',
        name: 'Connecting Rod 5',
        description: 'Independently selectable and animated connecting rod 5, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [-1.0, -0.48, 0.51],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_6',
        name: 'Connecting Rod 6',
        description: 'Independently selectable and animated connecting rod 6, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [-1.0, -0.5249999999999999, 0.8500000000000001],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_7',
        name: 'Connecting Rod 7',
        description: 'Independently selectable and animated connecting rod 7, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [1.0, -0.3, -0.8500000000000001],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_8',
        name: 'Connecting Rod 8',
        description: 'Independently selectable and animated connecting rod 8, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [1.0, -0.345, -0.51],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_9',
        name: 'Connecting Rod 9',
        description: 'Independently selectable and animated connecting rod 9, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [1.0, -0.39, -0.17],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_10',
        name: 'Connecting Rod 10',
        description: 'Independently selectable and animated connecting rod 10, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [1.0, -0.435, 0.17],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_11',
        name: 'Connecting Rod 11',
        description: 'Independently selectable and animated connecting rod 11, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [1.0, -0.48, 0.51],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.conrod_12',
        name: 'Connecting Rod 12',
        description: 'Independently selectable and animated connecting rod 12, with big-end and small-end geometry.',
        position: [0, 0, 0], size: [0.32, 0.9, 0.34],
        explodedOffset: [1.0, -0.5249999999999999, 0.8500000000000001],
        shape: 'custom', color: '#9aa3ab',
        engineeringDetails: { evidenceStatus: 'Illustrative educational geometry; material and dimensions not source-verified' }
      },
      {
        id: 'v12.crankshaft', name: 'Crankshaft, Main Journals and Flywheel',
        description: 'One rotating crankshaft assembly with six throws, counterweights, rear flywheel, ring gear, and front damper.',
        position: [0, 0, 0], size: [1.35, 1.2, 4.3], explodedOffset: [0, -1.35, 0],
        shape: 'custom', color: '#cbd5e1'
      },
      {
        id: 'v12.intake_plenum', name: 'Intake Plenum and Runners',
        description: 'Twelve intake runners, central plenum, and twin throttle-body visual assemblies.',
        position: [0, 0, 0], size: [1.1, 1.3, 3.7], explodedOffset: [0, 3.15, 0],
        shape: 'custom', color: '#252a30'
      },
      {
        id: 'v12.exhaust_left', name: 'Left Exhaust Header',
        description: 'Six left-bank primary runners, collectors, and downpipe visual geometry.',
        position: [0, 0, 0], size: [1.6, 1.15, 3.5], explodedOffset: [-2.35, -0.45, 0],
        shape: 'custom', color: '#b9a07a'
      },
      {
        id: 'v12.exhaust_right', name: 'Right Exhaust Header',
        description: 'Six right-bank primary runners, collectors, and downpipe visual geometry.',
        position: [0, 0, 0], size: [1.6, 1.15, 3.5], explodedOffset: [2.35, -0.45, 0],
        shape: 'custom', color: '#b9a07a'
      },
      {
        id: 'v12.cooling_system', name: 'Front Accessory Drive and Water Pump',
        description: 'Front cover, belt, pulleys, alternator representation, and water-pump housing.',
        position: [0, 0, 0], size: [1.8, 1.5, 0.9], explodedOffset: [0.15, 0.4, 2.5],
        shape: 'custom', color: '#0284c7'
      },
      {
        id: 'v12.lubrication_system', name: 'Oil Pan and Sump',
        description: 'Lower sump pan, reinforcing ribs, drain plug, and perimeter fastener visuals.',
        position: [0, 0, 0], size: [1.5, 0.9, 3.6], explodedOffset: [0, -2.3, 0],
        shape: 'custom', color: '#59626b'
      },
      {
        id: 'v12.electronics_sensors', name: 'Engine Harness and Sensor Pickups',
        description: 'Illustrative two-bank harnesses, twelve sensor pickup visuals, and a compact control-module housing.',
        position: [0, 0, 0], size: [1.8, 1.0, 4.0], explodedOffset: [-2.0, 1.2, -1.65],
        shape: 'custom', color: '#16a34a'
      }
    ]
  },

  inline4_engine: {
    id: 'inline4_engine',
    name: 'Inline-4 DOHC Engine',
    path: '/models/procedural/inline4',
    assetPath: 'procedural/automotive/inline4',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'An internal combustion engine with four cylinders mounted in a straight line along a shared crankcase.',
    defaultScale: 1.0,
    educationalInformation: {
      overview: 'The inline-four engine is the most ubiquitous automotive power plant, offering compact packaging and high thermal efficiency.',
      keyFeatures: [
        'Straight-4 Cylinder Block Layout',
        '180-Degree Flat-Plane Crankshaft',
        'Dual Overhead Camshafts (DOHC)',
        'Compact Footprint for Transverse Front-Wheel Drive'
      ],
      workingPrinciple: 'Pistons 1 and 4 move in unison opposite pistons 2 and 3, completing two power strokes per crankshaft revolution.',
      applications: ['Compact Passenger Cars', 'Sport Motorcycles', 'Hybrid Electric Vehicles'],
      specifications: { 'Displacement': '2.0L', 'Cylinders': '4 In-line', 'Valves': '16 Valves (4 per cylinder)' }
    },
    animations: ['explodedView', 'pistonCycle'],
    explodedParts: ['i4_block', 'i4_crankshaft', 'i4_pistons', 'i4_head', 'i4_valve_cover', 'i4_camshafts', 'i4_intake', 'i4_exhaust', 'i4_timing_cover', 'i4_oil_pan'],
    components: [
      { id: 'i4_block', name: 'Cast Aluminum Cylinder Block', description: 'Rigid engine block housing all 4 cylinder bores in a single upright bank, plus the cooling jackets around them.', position: [0, 0, 0], size: [0.7, 0.8, 1.6], explodedOffset: [0, -0.9, 0], shape: 'custom', color: '#475569' },
      { id: 'i4_crankshaft', name: 'Flat-Plane Crankshaft', description: 'A 4-throw crank with pins at 180 degrees, giving the inline-4 its characteristic even-firing, free-revving feel (vs. a V8\'s cross-plane crank).', position: [0, -0.05, 0], size: [0.12, 0.12, 1.85], explodedOffset: [0, -1.3, 0], shape: 'custom', color: '#9aa4b0' },
      { id: 'i4_pistons', name: 'Piston & Rod Set', description: 'All 4 pistons and connecting rods — 1 & 4 move together, opposite 2 & 3, completing two power strokes per crank revolution.', position: [0, 0.45, 0], size: [0.5, 0.75, 1.8], explodedOffset: [0, 0.4, 0], shape: 'custom', color: '#c7cdd6' },
      { id: 'i4_head', name: 'DOHC Cylinder Head', description: 'Carries 16 valves (4 per cylinder) actuated by two overhead camshafts, plus the spark plugs.', position: [0, 0.58, 0], size: [0.56, 0.24, 1.78], explodedOffset: [0, 0.8, 0], shape: 'custom', color: '#525a66' },
      { id: 'i4_valve_cover', name: 'Valve Cover', description: 'The ribbed cap sealing the DOHC valvetrain and camshafts from the outside.', position: [0, 0.68, 0], size: [0.5, 0.16, 1.74], explodedOffset: [0, 1.2, 0], shape: 'custom', color: '#9ca3ae' },
      { id: 'i4_camshafts', name: 'Dual Overhead Camshafts', description: 'Two camshafts — one for intake, one for exhaust — the defining DOHC feature that lets each valve be timed independently for better high-RPM breathing.', position: [0, 0.6, 0], size: [0.2, 0.1, 1.8], explodedOffset: [0, 1.5, 0.4], shape: 'custom', color: '#38bdf8' },
      { id: 'i4_intake', name: 'Intake Manifold', description: 'Routes incoming air/fuel charge from the throttle body down into all 4 cylinders.', position: [-0.4, 0.5, 0], size: [0.3, 0.2, 1.4], explodedOffset: [-1.1, 1.0, 0], shape: 'custom', color: '#6b7280' },
      { id: 'i4_exhaust', name: 'Exhaust Manifold', description: 'Collects spent gases from all 4 exhaust ports into a single downpipe.', position: [0.45, 0.2, 0], size: [0.3, 0.4, 1.5], explodedOffset: [1.1, -0.6, 0], shape: 'custom', color: '#4b4f56' },
      { id: 'i4_timing_cover', name: 'Timing Cover & Belt Drive', description: 'Seals the timing chain/belt connecting crankshaft rotation to both camshafts in correct phase.', position: [0, 0, -0.96], size: [0.5, 0.56, 0.12], explodedOffset: [0, 0.3, -1.9], shape: 'custom', color: '#4a515c' },
      { id: 'i4_oil_pan', name: 'Oil Pan', description: 'The sump holding the engine\'s oil reserve, bolted to the bottom of the block.', position: [0, -0.38, 0], size: [0.5, 0.3, 1.6], explodedOffset: [0, -2.0, 0], shape: 'custom', color: '#23262b' },
    ]
  },

  v8_engine: {
    id: 'v8_engine',
    name: '90° Cross-Plane V8 Powertrain',
    path: '/models/procedural/v8',
    assetPath: 'procedural/automotive/v8',
    modelStatus: 'AVAILABLE',
    modelVersion: '1.0.0-educational',
    modelKind: 'PROCEDURAL_EDUCATIONAL_MODEL',
    unitSystem: 'UNSPECIFIED',
    evidence: {
      geometryAuthority: 'PROCEDURAL',
      dimensionsStatus: 'UNSPECIFIED',
      simulationStatus: 'KINEMATIC',
      limitations: ['Representative educational geometry, not an OEM-specific engine.', 'Kinematics and valve timing are illustrative; no validated thermodynamic simulation is claimed.']
    },
    capabilities: {
      inspect: true, componentHierarchy: true, hideShow: true, isolate: true, explode: true,
      transparency: true, blueprint: true, sectionPlane: false, measure: false, kinematics: true,
      validatedSimulation: false, parameterEditing: false, guidedLessons: true, saveProject: false,
      exportGlb: false, exportStep: false, deepZoom: false, interiorGeometry: false
    },
    category: 'Automotive',
    description: 'A substantial representative naturally aspirated 90-degree cross-plane V8 with an in-block camshaft, pushrod/rocker OHV heads, eight reciprocating piston assemblies, fuel injection, ignition, a flywheel, starter, oiling hardware, front accessory drive and four-into-one headers. This is an educational engineering assembly rather than an OEM-specific or certified CAD model.',
    defaultScale: 1.0,
    educationalInformation: {
      overview: 'A distinct big-block-inspired OHV V8 package emphasizing a deep-skirt cast block, two four-cylinder banks at 90 degrees, a cross-plane cranktrain, pushrods and rockers, individual fuel rails/injectors, coil-on-plug ignition, serpentine accessory drive, starter and rear flywheel.',
      keyFeatures: ['90° Cross-Plane Crankshaft', 'In-Block Camshaft with Pushrods & Rockers', 'Eight Pistons and Four Shared Crank Throws', 'Fuel Injection and Independent Ignition Hardware', 'Serpentine Belt, Alternator and Coolant Pump', 'Rear Flywheel and Starter Motor'],
      workingPrinciple: 'An even-fire four-stroke V8 has eight combustion events over two crankshaft revolutions, averaging one firing event every 90 crank degrees. The selected example sequence is illustrative; real V8 firing orders depend on the engine design.',
      applications: ['Road and Utility Vehicles', 'Performance Cars and Trucks', 'Industrial and Motorsport Powertrains'],
      specifications: {
        'Configuration': '90° cross-plane V8, OHV',
        'Displacement': 'Not assigned to a specific OEM engine',
        'Rated power': 'Not specified; educational geometry only',
        'Firing sequence': 'Illustrative example: 1-8-4-3-6-5-7-2',
        'Valvetrain': 'In-block camshaft, pushrods, rocker arms, two valves per cylinder',
        'Fuel / ignition': 'Representative port fuel injection and coil-on-plug layout'
      }
    },
    animations: ['explodedView', 'pistonCycle', 'crankshaftSpin'],
    explodedParts: [
      'v8_block', 'v8_crankshaft', 'v8_pistons_a', 'v8_pistons_b',
      'v8_head_a', 'v8_head_b', 'v8_valve_cover_a', 'v8_valve_cover_b',
      'v8_camshaft', 'v8_intake', 'v8_fuel_system', 'v8_ignition',
      'v8_exhaust_a', 'v8_exhaust_b', 'v8_timing_cover', 'v8_oil_pan',
      'v8_accessories', 'v8_flywheel', 'v8_starter', 'v8_oil_filter',
      'v8_mounts', 'v8_sensors'
    ],
    components: [
      { id: 'v8_block', name: 'Deep-Skirt V8 Engine Block', description: 'Wide cast crankcase with 90-degree bank geometry, cylinder liners, deck faces, core plugs, main caps and rear bellhousing flange.', subsystemId: 'engine-block', position: [0, 0, 0], size: [1.15, 1.02, 2.05], explodedOffset: [0, -2.4, 0], explosionStage: 0.72, shape: 'custom', color: '#303941', childrenIds: ['v8_crankshaft', 'v8_pistons_a', 'v8_pistons_b', 'v8_head_a', 'v8_head_b', 'v8_camshaft', 'v8_intake', 'v8_ignition', 'v8_timing_cover', 'v8_oil_pan', 'v8_accessories', 'v8_starter', 'v8_oil_filter', 'v8_mounts', 'v8_sensors'] },
      { id: 'v8_crankshaft', name: 'Four-Throw Cross-Plane Crankshaft', description: 'Representative 90-degree cross-plane shaft with counterweight webs, main-bearing lands, shared rod journals and front drive nose.', subsystemId: 'cranktrain', position: [0, -0.05, 0], size: [0.25, 0.24, 2.0], explodedOffset: [0, -0.82, 0], explosionStage: 0.58, shape: 'custom', color: '#68757d', parentId: 'v8_block', childrenIds: ['v8_flywheel'] },
      { id: 'v8_pistons_a', name: 'Pistons & Connecting Rods — Bank A', description: 'Four machined piston crowns, skirt/ring packs, wrist pins and connecting rods in the first cylinder bank.', subsystemId: 'reciprocating-assembly', position: [-0.23, 0.18, -0.035], rotation: [0, 0, 0.7853981633974483], size: [0.58, 0.86, 1.85], explodedOffset: [-0.72, 0.28, -0.06], explosionStage: 0.36, shape: 'custom', color: '#c4cbd0', parentId: 'v8_block' },
      { id: 'v8_pistons_b', name: 'Pistons & Connecting Rods — Bank B', description: 'Four matched reciprocating piston and rod assemblies in the opposing 90-degree bank.', subsystemId: 'reciprocating-assembly', position: [0.23, 0.18, 0.035], rotation: [0, 0, -0.7853981633974483], size: [0.58, 0.86, 1.85], explodedOffset: [0.72, 0.28, 0.06], explosionStage: 0.36, shape: 'custom', color: '#c4cbd0', parentId: 'v8_block' },
      { id: 'v8_head_a', name: 'Cast Cylinder Head — Bank A', description: 'Four combustion chambers with intake/exhaust poppet valves, spring hardware, spark plugs and OHV rocker gear.', subsystemId: 'cylinder-heads', position: [-0.40, 0.39, -0.035], rotation: [0, 0, 0.7853981633974483], size: [0.56, 0.26, 1.9], explodedOffset: [-0.88, 0.58, 0], explosionStage: 0.42, shape: 'custom', color: '#89969d', parentId: 'v8_block', childrenIds: ['v8_valve_cover_a', 'v8_exhaust_a'] },
      { id: 'v8_head_b', name: 'Cast Cylinder Head — Bank B', description: 'Opposing four-cylinder head containing two valves per cylinder and spark-plug bosses.', subsystemId: 'cylinder-heads', position: [0.40, 0.39, 0.035], rotation: [0, 0, -0.7853981633974483], size: [0.56, 0.26, 1.9], explodedOffset: [0.88, 0.58, 0], explosionStage: 0.42, shape: 'custom', color: '#89969d', parentId: 'v8_block', childrenIds: ['v8_valve_cover_b', 'v8_exhaust_b'] },
      { id: 'v8_valve_cover_a', name: 'Deep-Blue Valve Cover — Bank A', description: 'Ribbed enamelled cover sealing the first bank’s rockers and valvetrain lubrication.', subsystemId: 'valvetrain', position: [-0.48, 0.48, -0.035], rotation: [0, 0, 0.7853981633974483], size: [0.42, 0.18, 1.88], explodedOffset: [-1.02, 0.98, 0], explosionStage: 0.52, shape: 'custom', color: '#103c69', parentId: 'v8_head_a' },
      { id: 'v8_valve_cover_b', name: 'Deep-Blue Valve Cover — Bank B', description: 'Separate ribbed enamelled cover on the opposing bank, intentionally distinct from the V12’s red visual identity.', subsystemId: 'valvetrain', position: [0.48, 0.48, 0.035], rotation: [0, 0, -0.7853981633974483], size: [0.42, 0.18, 1.88], explodedOffset: [1.02, 0.98, 0], explosionStage: 0.52, shape: 'custom', color: '#103c69', parentId: 'v8_head_b' },
      { id: 'v8_camshaft', name: 'In-Block Camshaft and Lobes', description: 'Single in-block camshaft driving the OHV lifter/pushrod/rocker path. The timing animation is illustrative rather than an OEM cam profile.', subsystemId: 'valvetrain', position: [0, 0.1, 0], size: [0.14, 0.14, 1.98], explodedOffset: [0, -0.58, -0.62], explosionStage: 0.58, shape: 'custom', color: '#8d999f', parentId: 'v8_block' },
      { id: 'v8_intake', name: 'Valley Intake Manifold & Throttle Body', description: 'Dark cast/composite central plenum with eight runners, throttle bore, butterfly plate and mounting hardware.', subsystemId: 'air-induction', position: [0, 0.46, 0], size: [0.62, 0.32, 1.72], explodedOffset: [0, 1.05, 0], explosionStage: 0.32, shape: 'custom', color: '#46525b', parentId: 'v8_block', childrenIds: ['v8_fuel_system'] },
      { id: 'v8_fuel_system', name: 'Fuel Rails and Eight Injectors', description: 'Two bank-specific fuel rails, eight port injectors and feed connections, separately selectable from the intake manifold.', subsystemId: 'fuel-delivery', position: [0, 0.25, 0], size: [0.72, 0.30, 1.55], explodedOffset: [0, 1.22, 0.62], explosionStage: 0.40, shape: 'custom', color: '#737f87', parentId: 'v8_intake' },
      { id: 'v8_ignition', name: 'Eight-Coil Ignition and Plug Leads', description: 'Individual coil modules and high-voltage leads routed to the eight spark-plug locations; a representative ignition layout.', subsystemId: 'ignition', position: [0, 0.20, 0], size: [1.38, 0.32, 1.5], explodedOffset: [1.08, 0.72, 0.55], explosionStage: 0.44, shape: 'custom', color: '#20272d', parentId: 'v8_block' },
      { id: 'v8_exhaust_a', name: 'Stainless-Style Exhaust Header — Bank A', description: 'Four curved primary pipes merge into one collector for the first cylinder bank.', subsystemId: 'exhaust', position: [-0.43, 0.38, -0.035], rotation: [0, 0, 0.7853981633974483], size: [0.40, 0.50, 1.50], explodedOffset: [-1.05, -0.28, 0.08], explosionStage: 0.18, shape: 'custom', color: '#8e7760', parentId: 'v8_head_a' },
      { id: 'v8_exhaust_b', name: 'Stainless-Style Exhaust Header — Bank B', description: 'Four independent primary runners converge at the opposing bank’s exhaust collector.', subsystemId: 'exhaust', position: [0.43, 0.38, 0.035], rotation: [0, 0, -0.7853981633974483], size: [0.40, 0.50, 1.50], explodedOffset: [1.05, -0.28, 0.08], explosionStage: 0.18, shape: 'custom', color: '#8e7760', parentId: 'v8_head_b' },
      { id: 'v8_timing_cover', name: 'Front Timing Cover and Crank Damper', description: 'Front cover assembly with crank-driven sprocket/damper details and an accessory-drive mounting face.', subsystemId: 'timing-drive', position: [0, 0, -0.97], size: [0.66, 0.82, 0.16], explodedOffset: [0, 0.22, -0.78], explosionStage: 0.12, shape: 'custom', color: '#3a454e', parentId: 'v8_block' },
      { id: 'v8_oil_pan', name: 'Deep Sump Oil Pan and Pickup', description: 'Stepped lower sump and pickup enclosure bolted under the block, with drain plug and pressed ribs.', subsystemId: 'lubrication', position: [0, -0.35, 0], size: [0.70, 0.38, 1.72], explodedOffset: [0, -0.92, 0], explosionStage: 0.10, shape: 'custom', color: '#20272d', parentId: 'v8_block' },
      { id: 'v8_accessories', name: 'Serpentine Accessory Drive', description: 'Alternator, coolant pump, crank damper, grooved pulleys, belt path, tensioner and mounting bracket.', subsystemId: 'accessory-drive', position: [0, -0.1, -1.1], size: [0.68, 0.82, 0.28], explodedOffset: [0, -0.16, -1.02], explosionStage: 0.16, shape: 'custom', color: '#39464e', parentId: 'v8_block' },
      { id: 'v8_flywheel', name: 'Rear Flywheel and Starter Ring Gear', description: 'Heavy inertia disc and ring gear at the rear crank flange; shown as a separate exploded component.', subsystemId: 'rear-drive', position: [0, 0.02, 1.10], size: [0.84, 0.84, 0.14], explodedOffset: [0, 0.48, 0.92], explosionStage: 0.68, shape: 'custom', color: '#59656d', parentId: 'v8_crankshaft' },
      { id: 'v8_starter', name: 'Electric Starter Motor and Solenoid', description: 'Starter motor body, solenoid and mounting flange arranged beside the flywheel ring gear.', subsystemId: 'rear-drive', position: [-0.49, -0.18, 0.82], size: [0.34, 0.34, 0.46], explodedOffset: [-0.92, -0.52, 0.62], explosionStage: 0.25, shape: 'custom', color: '#354047', parentId: 'v8_block' },
      { id: 'v8_oil_filter', name: 'Spin-On Engine Oil Filter', description: 'Replaceable spin-on filter canister mounted low on the crankcase side.', subsystemId: 'lubrication', position: [-0.54, -0.18, 0.45], size: [0.28, 0.34, 0.28], explodedOffset: [-0.96, -0.58, 0.16], explosionStage: 0.23, shape: 'custom', color: '#b52d25', parentId: 'v8_block' },
      { id: 'v8_mounts', name: 'Left and Right Engine Mount Assemblies', description: 'Pair of metal mount brackets and elastomer isolators attaching the powertrain to its chassis.', subsystemId: 'mounting-hardware', position: [0, -0.24, 0.2], size: [1.18, 0.30, 0.36], explodedOffset: [0, -0.78, 0.62], explosionStage: 0.20, shape: 'custom', color: '#414b52', parentId: 'v8_block' },
      { id: 'v8_sensors', name: 'Crank / Oil Sensors and Wiring', description: 'Representative crank-position/oil-sensing hardware and a short protected harness; locations are illustrative.', subsystemId: 'controls-and-sensors', position: [0, -0.1, 0.0], size: [0.92, 0.40, 1.10], explodedOffset: [0.98, -0.16, 0.60], explosionStage: 0.28, shape: 'custom', color: '#3b464e', parentId: 'v8_block' }
    ]
  },

  turbocharger: {
    id: 'turbocharger',
    name: 'Twin-Scroll Turbocharger',
    path: '/models/procedural/turbo',
    assetPath: 'procedural/automotive/turbo',
    modelStatus: 'AVAILABLE',
    modelVersion: '1.0.0-educational',
    modelKind: 'PROCEDURAL_EDUCATIONAL_MODEL',
    unitSystem: 'UNSPECIFIED',
    evidence: {
      geometryAuthority: 'PROCEDURAL',
      dimensionsStatus: 'UNSPECIFIED',
      simulationStatus: 'PRESENTATION_ANIMATION',
      educationalLevel: 'HIGH_SCHOOL',
      references: [],
      limitations: [
        'Representative twin-scroll visual assembly; not matched to a source-identified manufacturer part.',
        'Dimensions, materials, tolerances and performance figures are not source-verified.',
        'Geometry and motion are illustrative, not a gas-dynamics or rotor-dynamics simulation.'
      ]
    },
    capabilities: {
      inspect: true, componentHierarchy: true, hideShow: true, isolate: true, explode: true,
      validatedSimulation: false, parameterEditing: false, guidedLessons: false, saveProject: false,
      exportGlb: false, exportStep: false, measure: false, deepZoom: false, interiorGeometry: false
    },
    category: 'Automotive',
    description: 'A forced-induction turbine device that compresses intake air using waste exhaust gas kinetic energy.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Turbochargers harvest thermal and kinetic energy from engine exhaust to force dense compressed air into cylinders.',
      keyFeatures: [
        'Exhaust Gas Turbine Wheel',
        'Centrifugal Compressor Impeller',
        'Water-Cooled Center Hub Bearing',
        'Internal Pneumatic Wastegate'
      ],
      workingPrinciple: 'High-velocity exhaust gas spins the turbine up to 150,000 RPM, driving the intake compressor to increase charge air pressure.',
      applications: ['Downsized Efficient Engines', 'High-Performance Sports Cars', 'Diesel Heavy Trucks'],
      specifications: { 'Max Spin Speed': '180,000 RPM', 'Boost Pressure': '1.5 bar (21.7 psi)' }
    },
    animations: ['explodedView', 'spoolUp'],
    explodedParts: ['turbo_comp', 'turbo_comp_wheel', 'turbo_turb', 'turbo_turb_wheel', 'turbo_center', 'turbo_shaft', 'turbo_wastegate'],
    components: [
      { id: 'turbo_comp', name: 'Cast Aluminum Compressor Volute & Bellmouth', description: 'Integrated compressor scroll with an open bellmouth, charge-air discharge neck, machined joint face, V-band clamp and perimeter fasteners.', position: [0, 0, 0.34], size: [0.86, 0.82, 0.42], explodedOffset: [-0.9, 0, 0.4], shape: 'custom', color: '#aeb8c0' },
      { id: 'turbo_comp_wheel', name: 'Centrifugal Compressor Impeller', description: 'Radial aluminum impeller with swept main blades and splitter vanes, seated inside the compressor throat and keyed to the common shaft.', position: [0, 0, 0.34], size: [0.42, 0.42, 0.16], explodedOffset: [-0.65, 0.45, 0.55], shape: 'custom', color: '#c3cbd2' },
      { id: 'turbo_turb', name: 'Cast Iron Twin-Scroll Turbine Volute', description: 'Heat-darkened cast turbine scroll enclosing the turbine rotor, with a divided T3-style exhaust inlet flange, outlet neck, V-band joint and service fasteners.', position: [0, 0, -0.34], size: [0.86, 0.82, 0.42], explodedOffset: [0.9, 0, -0.4], shape: 'custom', color: '#604332' },
      { id: 'turbo_turb_wheel', name: 'Enclosed Exhaust Turbine Rotor', description: 'Heat-resistant radial turbine wheel located within the turbine volute and coupled directly to the compressor impeller by the central shaft.', position: [0, 0, -0.34], size: [0.4, 0.4, 0.16], explodedOffset: [0.65, -0.45, -0.55], shape: 'custom', color: '#777f87' },
      { id: 'turbo_center', name: 'CHRA Center Housing & Bearing Cartridge', description: 'Machined center rotating assembly with bearing flanges, top oil-feed flange, bottom oil-return drain and connected coolant hard lines.', position: [0, 0, 0], size: [0.42, 0.7, 0.58], explodedOffset: [0, -0.6, 0], shape: 'custom', color: '#48525b' },
      { id: 'turbo_shaft', name: 'Common Compressor-Turbine Shaft', description: 'Precision shaft spanning the center cartridge and coupling both rotor wheels so they rotate at the same speed.', position: [0, 0, 0], size: [0.08, 0.08, 0.92], explodedOffset: [0, -0.9, 0], shape: 'custom', color: '#d4d9de' },
      { id: 'turbo_wastegate', name: 'Mounted Pneumatic Wastegate Actuator & Linkage', description: 'Pneumatic canister secured to the turbine housing by a bracket, with a pushrod connected to the wastegate lever arm.', position: [0.29, 0.31, -0.27], size: [0.3, 0.42, 0.18], explodedOffset: [0.5, -0.9, 0.4], shape: 'custom', color: '#9ba5ad' },
    ]
  },

  differential: {
    id: 'differential',
    name: 'Limited-Slip Differential',
    path: '/models/procedural/differential',
    assetPath: 'procedural/automotive/differential',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'Allows drive wheels to rotate at different speeds while cornering while locking torque transfer if one wheel slips.',
    defaultScale: 1.2,
    educationalInformation: {
      overview: 'Epicyclic gear assembly transferring driveshaft torque to axle shafts during cornering.',
      keyFeatures: ['Hypoid Crown Ring & Pinion Gears', 'Spider Planetary Bevel Gears', 'Clutch Pack Friction Limiter'],
      workingPrinciple: 'Pinion spins ring gear carrier. Bevel spider gears rotate freely during turns, allowing outer wheel to spin faster than inner wheel.',
      applications: ['Rear-Wheel Drive Sports Cars', '4WD Off-Road Vehicles'],
      specifications: { 'Gear Ratio': '3.73:1', 'Type': 'Clutch-Type LSD' }
    },
    animations: ['explodedView', 'torqueFlow'],
    explodedParts: ['diff_ring', 'diff_pinion', 'diff_carrier', 'diff_spider_gears', 'diff_side_gears', 'diff_axle_shafts', 'diff_clutch_pack'],
    components: [
      { id: 'diff_ring', name: 'Hypoid Crown Ring Gear', description: 'Large spiral bevel gear bolted to the carrier, driven by the pinion at roughly 90 degrees to turn driveshaft rotation into axle rotation.', position: [0, 0, 0], size: [0.8, 0.8, 0.15], explodedOffset: [0, 0.9, 0], shape: 'custom', color: '#cbd5e1' },
      { id: 'diff_pinion', name: 'Drive Pinion Gear', description: 'Connects to the driveshaft and meshes with the ring gear at a right angle — the gear that was entirely missing before, with nothing shown actually driving the ring gear.', position: [0, 0, -0.55], size: [0.2, 0.2, 0.9], explodedOffset: [0, 0.3, -1.3], shape: 'custom', color: '#9ca3ae' },
      { id: 'diff_carrier', name: 'Differential Carrier Case', description: 'Bolted to and spinning with the ring gear, this housing contains the spider gears and clutch pack — the part that lets the whole mechanism actually be a differential rather than a solid axle.', position: [0, 0, 0], size: [0.5, 0.5, 0.42], explodedOffset: [0, -0.6, 0], shape: 'custom', color: '#3c4047' },
      { id: 'diff_spider_gears', name: 'Spider Bevel Gears', description: 'Small gears on a cross-pin inside the carrier. They stay still when going straight, but rotate freely in a turn, letting the outer wheel spin faster than the inner one — this is the core mechanism the word "differential" refers to.', position: [0, 0, 0], size: [0.3, 0.16, 0.16], explodedOffset: [0, 0.2, 0.9], shape: 'custom', color: '#aeb4bd' },
      { id: 'diff_side_gears', name: 'Side Gears', description: 'Mesh with the spider gears and connect directly to each axle shaft, delivering torque out to the wheels.', position: [0, 0, 0], size: [0.4, 0.2, 0.2], explodedOffset: [0, -0.2, 1.2], shape: 'custom', color: '#9ca3ae' },
      { id: 'diff_axle_shafts', name: 'Axle Shafts', description: 'The two shafts carrying torque from the side gears out to the left and right wheels.', position: [0, 0, 0], size: [1.4, 0.07, 0.07], explodedOffset: [0, -0.8, 1.6], shape: 'custom', color: '#c7cdd6' },
      { id: 'diff_clutch_pack', name: 'Clutch Pack (Limited-Slip)', description: 'Alternating steel and friction plates that resist the spider gears spinning freely — what makes this specifically a LIMITED-SLIP differential: a slipping wheel still gets some torque instead of all torque going to the wheel with no grip.', position: [0.15, 0, 0], size: [0.22, 0.22, 0.12], explodedOffset: [0.9, 0.4, 0.6], shape: 'custom', color: '#2a2e34' },
    ]
  },

  gearbox: {
    id: 'gearbox',
    name: '6-Speed Manual Transmission',
    path: '/models/procedural/gearbox',
    assetPath: 'procedural/automotive/gearbox',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'A multi-speed transmission using meshing gear sets and synchromesh rings to select drive ratios.',
    defaultScale: 1.0,
    educationalInformation: {
      overview: 'Manual gearbox allowing driver selection of 6 forward ratios and reverse via selector shift forks.',
      keyFeatures: ['Input, Counter, and Main Gear Shafts', 'Brass Synchromesh Cone Rings', 'Helical Low-Noise Gear Teeth'],
      workingPrinciple: 'Driver moves shift fork, pressing synchromesh cone to match gear speeds before dog teeth lock selected gear ratio to output shaft.',
      applications: ['Manual Sports Cars', 'Commercial Delivery Trucks'],
      specifications: { 'Ratios': '6 Forward + 1 Reverse', 'Max Input Torque': '450 N·cm' }
    },
    animations: ['explodedView', 'shiftSequence'],
    explodedParts: ['gb_case', 'gb_input_shaft', 'gb_counter_shaft', 'gb_main_shaft', 'gb_cluster_low', 'gb_cluster_mid', 'gb_cluster_high', 'gb_synchros', 'gb_shift_fork', 'gb_reverse_idler'],
    components: [
      { id: 'gb_case', name: 'Transmission Case', description: 'Houses all three shafts and every gear pair in a sealed, oil-bathed enclosure.', position: [0, 0, 0], size: [0.9, 0.9, 1.6], explodedOffset: [0, -1.1, 0], shape: 'custom', color: '#3c4047' },
      { id: 'gb_input_shaft', name: 'Input Shaft', description: 'Connects to the clutch and engine, carrying torque into the gearbox at engine speed.', position: [0, 0.2, 0], size: [0.1, 0.1, 1.3], explodedOffset: [0, 1.0, -1.0], shape: 'custom', color: '#c7cdd6' },
      { id: 'gb_counter_shaft', name: 'Countershaft (Layshaft)', description: 'Runs parallel to the input/main shafts, carrying one gear of every ratio pair — the "always spinning" shaft that every gear set meshes against.', position: [0, -0.22, 0], size: [0.12, 0.12, 1.3], explodedOffset: [0, -1.5, 0], shape: 'custom', color: '#b7bfca' },
      { id: 'gb_main_shaft', name: 'Main (Output) Shaft', description: 'Carries the selected gear\'s torque out to the driveshaft — only one gear is locked to it at a time via the synchros.', position: [0.3, 0.2, 0], size: [0.1, 0.1, 1.3], explodedOffset: [1.3, 1.0, -1.0], shape: 'custom', color: '#c7cdd6' },
      { id: 'gb_cluster_low', name: '1st/2nd Gear Pair', description: 'The largest gear pair, giving the biggest torque multiplication for starting from a stop.', position: [0, 0, -0.5], size: [0.44, 0.5, 0.16], explodedOffset: [-1.2, 0.3, -0.6], shape: 'custom', color: '#9ca3ae' },
      { id: 'gb_cluster_mid', name: '3rd/4th Gear Pair', description: 'A roughly 1:1 ratio pair used for mid-range acceleration and cruising.', position: [0, 0, 0], size: [0.38, 0.38, 0.16], explodedOffset: [-1.2, 0.3, 0], shape: 'custom', color: '#aeb4bd' },
      { id: 'gb_cluster_high', name: '5th/6th Gear Pair', description: 'The smallest gear pair — an overdrive ratio for efficient high-speed cruising at low engine RPM.', position: [0, 0, 0.5], size: [0.44, 0.5, 0.16], explodedOffset: [-1.2, 0.3, 0.6], shape: 'custom', color: '#9ca3ae' },
      { id: 'gb_synchros', name: 'Synchromesh Collars', description: 'Brass cone rings that spin-match a gear to the main shaft speed before the dog teeth lock it in — this is what lets you shift gears smoothly without grinding them.', position: [0.3, 0.2, 0], size: [0.22, 0.22, 0.6], explodedOffset: [1.5, -0.3, 0], shape: 'custom', color: '#d99a3a' },
      { id: 'gb_shift_fork', name: 'Shift Fork & Selector Rail', description: 'Connected to the gear lever; slides the synchromesh collars left and right along the main shaft to select a gear.', position: [0, 0.5, 0], size: [0.5, 0.5, 0.06], explodedOffset: [0, 1.7, 0.6], shape: 'custom', color: '#9aa0a8' },
      { id: 'gb_reverse_idler', name: 'Reverse Idler Gear', description: 'A single extra gear inserted between the counter and main shaft only in reverse, which is why reverse spins the output shaft the opposite direction.', position: [-0.3, -0.05, -0.75], size: [0.24, 0.24, 0.12], explodedOffset: [-1.3, -0.3, -1.6], shape: 'custom', color: '#4b4f56' },
    ]
  },

  suspension: {
    id: 'suspension',
    name: 'MacPherson Strut Assembly',
    path: '/models/procedural/suspension',
    assetPath: 'procedural/automotive/suspension',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'Combines a coil spring and telescopic shock absorber into a single structural steering pivot strut.',
    defaultScale: 1.2,
    educationalInformation: {
      overview: 'Independent front suspension system incorporating coil spring, hydraulic damper, and lower A-arm control link.',
      keyFeatures: ['Progressive Rate Coil Spring', 'Twin-Tube Gas Hydraulic Shock Absorber', 'Forged Steel Lower Control Arm'],
      workingPrinciple: 'Road bumps compress coil spring, while fluid damper dissipates kinetic energy into heat, maintaining tire contact patch.',
      applications: ['Front Suspension on 80%+ of Passenger Cars'],
      specifications: { 'Spring Rate': '35 N/mm', 'Damping Coefficient': '1200 N·s/m' }
    },
    animations: ['explodedView', 'compressionTravel'],
    explodedParts: ['susp_spring', 'susp_strut_body', 'susp_piston_rod', 'susp_top_mount', 'susp_spring_seats', 'susp_control_arm', 'susp_ball_joint', 'susp_knuckle'],
    components: [
      { id: 'susp_spring', name: 'Helical Steel Coil Spring', description: 'High-tensile spring steel wound into a genuine helical coil (not a solid cylinder) that compresses to absorb road impact forces.', position: [0, 0.2, 0], size: [0.5, 0.8, 0.5], explodedOffset: [0, 0.9, 0.5], shape: 'custom', color: '#dc2626' },
      { id: 'susp_strut_body', name: 'Strut Body (Damper Tube)', description: 'The outer hydraulic cylinder the spring wraps around — contains the twin-tube gas damper that dissipates the spring\'s stored energy as heat.', position: [0, 0.1, 0], size: [0.14, 0.6, 0.14], explodedOffset: [0, -0.4, -0.5], shape: 'custom', color: '#9aa0a8' },
      { id: 'susp_piston_rod', name: 'Damper Piston Rod', description: 'Slides in and out of the strut body as the wheel moves, pushing hydraulic fluid through valved orifices to control damping force.', position: [0, 0.35, 0], size: [0.05, 0.5, 0.05], explodedOffset: [0, 1.4, 0], shape: 'custom', color: '#e2e6ea' },
      { id: 'susp_top_mount', name: 'Top Mount & Bearing', description: 'Bolts the strut to the car body while letting it rotate with the steering — this bearing is why the whole strut (not just the wheel) turns when you steer.', position: [0, 0.65, 0], size: [0.26, 0.14, 0.26], explodedOffset: [0, 2.0, 0], shape: 'custom', color: '#1c1c1e' },
      { id: 'susp_spring_seats', name: 'Upper & Lower Spring Seats', description: 'Isolator pads the coil spring sits between, preventing metal-on-metal noise and vibration transfer into the chassis.', position: [0, 0.2, 0], size: [0.36, 0.6, 0.36], explodedOffset: [0, 0.4, 1.1], shape: 'custom', color: '#2a2e34' },
      { id: 'susp_control_arm', name: 'Lower Control Arm (A-Arm)', description: 'Forged steel arm pivoting on the subframe, locating the wheel\'s fore-aft and lateral position while letting it move up and down.', position: [0, -0.4, 0], size: [0.5, 0.05, 0.4], explodedOffset: [0, -1.3, 0.4], shape: 'custom', color: '#5a5f68' },
      { id: 'susp_ball_joint', name: 'Lower Ball Joint', description: 'Allows the knuckle to pivot relative to the control arm in multiple axes — necessary since the wheel both steers and moves vertically.', position: [-0.35, -0.4, 0.05], size: [0.1, 0.1, 0.1], explodedOffset: [-0.8, -1.6, 0.3], shape: 'custom', color: '#e2e6ea' },
      { id: 'susp_knuckle', name: 'Steering Knuckle (Hub Carrier)', description: 'Connects the strut, control arm, and wheel hub into one assembly — the part the actual wheel bolts to.', position: [-0.32, -0.1, 0], size: [0.14, 0.4, 0.14], explodedOffset: [-1.1, -0.2, 0], shape: 'custom', color: '#4b4f56' },
    ]
  },

  brake_disc: {
    id: 'brake_disc',
    name: 'Carbon-Ceramic Ventilated Brake Disc',
    path: '/models/procedural/brake',
    assetPath: 'procedural/automotive/brake',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'A lightweight carbon-fiber reinforced ceramic brake rotor squeezed by multi-piston hydraulic calipers.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'High-performance brake rotor capable of withstanding temperatures exceeding 1,000°C without thermal fade.',
      keyFeatures: ['Carbon-Silicon Carbide (CSiC) Matrix', 'Internal Radial Vane Cooling Channels', '6-Piston Fixed Aluminum Caliper'],
      workingPrinciple: 'Hydraulic pressure clamps brake pads against spinning rotor, converting kinetic energy into heat via friction.',
      applications: ['Formula 1 Racing Cars', 'Supercars', 'High-Speed Trains'],
      specifications: { 'Rotor Diameter': '390 mm', 'Operating Temp': 'Up to 1,000°C', 'Weight': '5.5 kg' }
    },
    components: [
      { id: 'brake_rotor', name: 'Ventilated Carbon Rotor', description: 'Cross-drilled carbon-ceramic disc rotor with cooling channels.', position: [0, 0, 0], size: [1.0, 1.0, 0.12], explodedOffset: [0, 0, -0.5], shape: 'torus', color: '#334155' },
      { id: 'brake_caliper', name: '6-Piston Fixed Caliper', description: 'Aluminum monobloc caliper housing hydraulic brake pistons.', position: [0.4, 0.3, 0], size: [0.35, 0.45, 0.25], explodedOffset: [0.6, 0.4, 0], shape: 'box', color: '#ef4444' }
    ]
  },

  steering_assembly: {
    id: 'steering_assembly',
    name: 'Rack and Pinion Steering Gear',
    path: '/models/procedural/steering',
    assetPath: 'procedural/automotive/steering',
    modelStatus: 'AVAILABLE',
    category: 'Automotive',
    description: 'Converts rotational steering wheel motion into linear horizontal tie-rod motion to turn front wheels.',
    defaultScale: 1.0,
    educationalInformation: {
      overview: 'Direct mechanical steering gear providing crisp tactile road feedback.',
      keyFeatures: ['Helical Pinion Gear Shaft', 'Toothed Rack Bar', 'Hydraulic / Electric Power Assist Unit'],
      workingPrinciple: 'Pinion rotates against linear rack, pushing tie rods left or right.',
      applications: ['Passenger Automobiles', 'Light Commercial Vehicles'],
      specifications: { 'Steering Ratio': '14.5:1', 'Turns Lock-to-Lock': '2.6' }
    },
    animations: ['explodedView', 'steerSweep'],
    explodedParts: ['steering_wheel', 'steering_column', 'steering_pinion', 'steering_rack', 'steering_housing', 'steering_tie_rods', 'steering_power_assist'],
    components: [
      { id: 'steering_wheel', name: 'Steering Wheel', description: 'The driver\'s input — where the whole chain of rotational-to-linear motion conversion begins.', position: [0, 0.3, -1.0], size: [0.5, 0.5, 0.1], explodedOffset: [0, 1.2, -2.0], shape: 'custom', color: '#2a2e34' },
      { id: 'steering_column', name: 'Steering Column', description: 'Carries rotation from the wheel down to the pinion, usually with a collapsible section for crash safety.', position: [0, 0.15, -0.6], size: [0.08, 0.08, 0.7], explodedOffset: [0, 0.8, -1.3], shape: 'custom', color: '#9aa0a8' },
      { id: 'steering_pinion', name: 'Pinion Gear', description: 'Rotates with the steering wheel and meshes directly with the rack\'s teeth — this was entirely missing before, with nothing shown actually turning the rack.', position: [0, 0.05, -0.1], size: [0.14, 0.14, 0.26], explodedOffset: [0, 0.6, -0.3], shape: 'custom', color: '#c7cdd6' },
      { id: 'steering_rack', name: 'Linear Toothed Rack Bar', description: 'Hardened steel bar with cut gear teeth — the pinion rolling along these teeth converts the wheel\'s rotation into the rack\'s side-to-side sliding motion.', position: [0, 0, 0], size: [2.2, 0.2, 0.2], explodedOffset: [0, -0.5, 0], shape: 'custom', color: '#94a3b8' },
      { id: 'steering_housing', name: 'Rack Housing', description: 'Tubular casing the rack slides inside, bolted to the subframe, keeping the whole mechanism aligned and protected.', position: [0, 0, 0], size: [2.1, 0.22, 0.2], explodedOffset: [0, -1.0, 0], shape: 'custom', color: '#3c4047' },
      { id: 'steering_tie_rods', name: 'Tie Rods', description: 'Connect each end of the rack to a steering knuckle — as the rack slides left or right, the tie rods push or pull each front wheel to turn it.', position: [0, 0, 0], size: [2.4, 0.08, 0.08], explodedOffset: [0, -0.3, 1.0], shape: 'custom', color: '#9aa0a8' },
      { id: 'steering_power_assist', name: 'Power Assist Unit', description: 'A hydraulic or electric motor that adds assist torque to the rack, dramatically reducing the effort needed to turn the wheel.', position: [0.9, 0, 0], size: [0.3, 0.3, 0.3], explodedOffset: [1.6, -0.6, 0.4], shape: 'custom', color: '#2a2e34' },
    ]
  },

  pmsm_motor: {
    id: 'pmsm_motor',
    name: 'Permanent-Magnet Synchronous Motor',
    path: 'procedural/electrical/pmsm',
    assetPath: 'procedural/electrical/pmsm',
    modelStatus: 'AVAILABLE',
    category: 'Mechanical Engineering',
    description: 'A radial-flux permanent-magnet synchronous motor showing the stator, rotor, magnet ring, shaft, bearings, cooling ribs, and terminal housing as a serviceable assembly.',
    defaultScale: 1.1,
    educationalInformation: {
      overview: 'Interactive cutaway-style motor assembly for studying electromagnetic torque production, rotating magnetic fields, thermal management, and mechanical power transfer.',
      keyFeatures: [
        'Laminated stator body and winding region',
        'Permanent-magnet rotor assembly',
        'Central drive shaft and bearing interfaces',
        'Cooled cylindrical housing and service terminal'
      ],
      workingPrinciple: 'Three-phase stator excitation creates a rotating magnetic field that synchronizes with the permanent-magnet rotor, producing electromagnetic torque on the shaft.',
      applications: ['Electric Vehicles', 'Robotics', 'Industrial Motion Control'],
      specifications: {
        'Machine Type': 'Radial-flux permanent-magnet synchronous motor',
        'Primary Subsystems': 'Stator, rotor, magnets, shaft, housing, bearings',
        'Inspection Focus': 'Electromagnetic and mechanical power path'
      }
    },
    animations: ['explodedView', 'rotatingField'],
    explodedParts: ['pmsm_stator_core', 'pmsm_windings', 'pmsm_rotor_core', 'pmsm_magnets', 'pmsm_shaft', 'pmsm_bearings', 'pmsm_housing', 'pmsm_terminal_box'],
    components: [
      { id: 'pmsm_stator_core', name: 'Laminated Stator Core', description: 'Thin, electrically-insulated steel laminations stacked and slotted — the laminations minimize eddy-current losses as the magnetic field rotates.', position: [0, 0, 0], size: [0.84, 0.84, 0.7], explodedOffset: [0, 0.9, 0], shape: 'custom', color: '#374151', engineeringDetails: { material: 'Laminated electrical steel' } },
      { id: 'pmsm_windings', name: 'Copper Stator Windings', description: 'Three-phase copper coils threaded through the stator slots — energizing them in sequence is what creates the rotating magnetic field.', position: [0, 0, 0], size: [0.7, 0.7, 0.72], explodedOffset: [0, 1.5, 0], shape: 'custom', color: '#d97706', engineeringDetails: { material: 'Insulated copper wire' } },
      { id: 'pmsm_rotor_core', name: 'Rotor Core', description: 'The spinning inner core the magnets are mounted on, keyed directly to the output shaft.', position: [0, 0, 0], size: [0.48, 0.48, 0.68], explodedOffset: [0, -0.9, 0], shape: 'custom', color: '#4b5563' },
      { id: 'pmsm_magnets', name: 'Permanent Magnets', description: 'Rare-earth magnets mounted on the rotor surface with alternating N/S polarity — this is the "permanent-magnet" in PMSM, and what lets the rotor lock in sync with the stator\'s rotating field rather than needing induced current.', position: [0, 0, 0], size: [0.52, 0.52, 0.6], explodedOffset: [0, -1.5, 0], shape: 'custom', color: '#dc2626' },
      { id: 'pmsm_shaft', name: 'Output Shaft', description: 'Carries mechanical torque out of the motor to whatever it drives.', position: [0, 0, 0], size: [0.12, 0.12, 1.3], explodedOffset: [0, 0, -1.9], shape: 'custom', color: '#c7cdd6' },
      { id: 'pmsm_bearings', name: 'End Bearings', description: 'Support the shaft at each end, letting it spin with minimal friction while staying precisely centered in the air gap.', position: [0, 0, 0], size: [0.2, 0.2, 0.84], explodedOffset: [0, 0, 1.9], shape: 'custom', color: '#e2e6ea' },
      { id: 'pmsm_housing', name: 'Finned Housing Shell', description: 'Aluminum outer casing with cooling fins that dissipate the heat generated by the windings\' resistive losses.', position: [0, 0, 0], size: [1.0, 1.0, 0.75], explodedOffset: [0, 0, 2.6], shape: 'custom', color: '#6b7280' },
      { id: 'pmsm_terminal_box', name: 'Terminal Box', description: 'Where the three-phase power supply actually connects to the motor\'s windings.', position: [0, 0.5, 0], size: [0.22, 0.18, 0.2], explodedOffset: [0.9, 1.0, 0], shape: 'custom', color: '#1c1c1e' },
    ]
  },

  planetary_gearset: {
    id: 'planetary_gearset',
    name: 'Planetary Gearset',
    path: 'procedural/transmission/planetary',
    assetPath: 'procedural/transmission/planetary',
    modelStatus: 'AVAILABLE',
    category: 'Mechanical Engineering',
    description: 'A detailed planetary transmission element with ring gear, sun gear, three planet gears, carrier plates, and planet pins.',
    defaultScale: 1.2,
    educationalInformation: {
      overview: 'Interactive gear-train model for studying coaxial power transmission, speed relationships, torque multiplication, and differential motion.',
      keyFeatures: [
        'Internal ring gear and external sun gear',
        'Three equally spaced planet gears',
        'Planet carrier and support pins',
        'Layered retaining plates for assembly inspection'
      ],
      workingPrinciple: 'A planetary gearset distributes torque among multiple meshing gears. Holding, driving, or coupling the sun, ring, or carrier changes the resulting speed and torque relationship.',
      applications: ['Automatic Transmissions', 'Robotics', 'Industrial Gearboxes'],
      specifications: {
        'Architecture': 'Sun, planet, ring and carrier',
        'Planet Count': '3',
        'Primary Behavior': 'Coaxial multi-ratio torque transmission'
      }
    },
    components: [
      { id: 'planetary.gearset', name: 'Complete Planetary Gearset', description: 'Ring gear, sun gear, three planet gears, carrier ring, support pins, and retaining plates arranged on one coaxial centerline.', position: [0, 0, 0], size: [1.6, 0.7, 1.6], explodedOffset: [0, 0.6, 0], shape: 'torus', color: '#4b5563', engineeringDetails: { material: 'Hardened alloy-steel gearset with bronze-colored carrier hardware' } }
    ]
  },

  jet_engine_core: {
    id: 'jet_engine_core',
    name: 'Axial-Flow Jet Engine Core',
    path: 'procedural/aerospace/jet_engine_core',
    assetPath: 'procedural/aerospace/jet_engine_core',
    modelStatus: 'AVAILABLE',
    category: 'Mechanical Engineering',
    description: 'A sectional axial-flow engine core emphasizing compressor stages, combustor region, turbine stages, shaft line, and casing interfaces.',
    defaultScale: 0.95,
    educationalInformation: {
      overview: 'High-detail educational engine core showing the continuous gas path from compressor through combustor and turbine sections.',
      keyFeatures: [
        'Multi-stage axial compressor region',
        'Annular combustor representation',
        'Multi-stage turbine region',
        'Central shaft and outer pressure casing'
      ],
      workingPrinciple: 'Incoming air is compressed through rotating and stationary stages, mixed with fuel for combustion, and expanded through turbines that extract shaft work to drive the compressor.',
      applications: ['Aerospace Engineering', 'Gas Turbine Education', 'Thermodynamic Cycle Demonstration'],
      specifications: {
        'Architecture': 'Axial-flow compressor / combustor / turbine',
        'Primary Sections': 'Compression, combustion, expansion',
        'Inspection Focus': 'Continuous gas path and shaft line'
      }
    },
    animations: ['explodedView', 'airflowSweep'],
    explodedParts: ['jet_fan', 'jet_compressor', 'jet_combustor', 'jet_turbine', 'jet_exhaust_nozzle', 'jet_shaft', 'jet_casing'],
    components: [
      { id: 'jet_fan', name: 'Fan Stage', description: 'The large front-facing blades every turbofan is recognized by — most of a turbofan\'s thrust actually comes from air the fan pushes around the core, not through it.', position: [0, 0, 1.15], size: [1.4, 0.5, 1.4], explodedOffset: [0, 0.9, 2.3], shape: 'custom', color: '#cbd5e1' },
      { id: 'jet_compressor', name: 'Axial Compressor (3 Stages)', description: 'Each stage\'s rotor+stator blade pair squeezes incoming air a little more, raising pressure and temperature before it reaches the combustor.', position: [0, 0, 0.5], size: [1.0, 0.9, 1.0], explodedOffset: [0, 0.6, 1.1], shape: 'custom', color: '#cbd5e1' },
      { id: 'jet_combustor', name: 'Combustion Chamber', description: 'Fuel is injected and continuously burned here, the hottest region in the engine, dramatically expanding the gas that drives the turbine.', position: [0, 0, -0.08], size: [1.1, 0.4, 1.1], explodedOffset: [0, 1.0, 0], shape: 'custom', color: '#8b3e23' },
      { id: 'jet_turbine', name: 'Turbine (3 Stages)', description: 'Hot expanding gas spins these blades, which drive the shaft back to the compressor and fan — self-sustaining operation is the whole point of the Brayton cycle this engine runs on.', position: [0, 0, -0.56], size: [0.9, 0.8, 0.9], explodedOffset: [0, -0.6, -1.1], shape: 'custom', color: '#8f8a84' },
      { id: 'jet_exhaust_nozzle', name: 'Exhaust Nozzle', description: 'Accelerates the spent, still-hot gas out the back — converting remaining pressure into exhaust velocity is what produces core thrust.', position: [0, 0, -1.1], size: [0.9, 0.5, 0.9], explodedOffset: [0, -0.9, -2.3], shape: 'custom', color: '#9aa0a8' },
      { id: 'jet_shaft', name: 'Center Shaft', description: 'Connects the turbine to the compressor and fan — whatever RPM the turbine spins at, the compressor and fan spin at exactly the same rate.', position: [0, 0, 0], size: [0.15, 0.15, 2.7], explodedOffset: [0.9, 0, 0], shape: 'custom', color: '#e2e7eb' },
      { id: 'jet_casing', name: 'Outer Casing', description: 'The structural shell everything mounts inside, also forming the bypass duct the fan pushes air through around the core.', position: [0, 0, 0], size: [1.36, 1.36, 2.6], explodedOffset: [-0.9, 0, 0], shape: 'custom', color: '#475569' },
    ]
  },

  hydraulic_pump: {
    id: 'hydraulic_pump',
    name: 'Hydraulic Pump Assembly',
    path: 'procedural/fluid/hydraulic_pump',
    assetPath: 'procedural/fluid/hydraulic_pump',
    modelStatus: 'AVAILABLE',
    category: 'Mechanical Engineering',
    description: 'A detailed compact hydraulic pump visualization with housing, shaft, internal pumping elements, service ports, retaining hardware, and case ribs.',
    defaultScale: 1.25,
    educationalInformation: {
      overview: 'Service-oriented pump model for exploring mechanical drive input, fluid inlet and outlet paths, housing structure, and internal pumping hardware.',
      keyFeatures: [
        'Machined pump housing',
        'Driven shaft and coupling interface',
        'Internal pumping-element region',
        'Service ports, fasteners, and case reinforcement'
      ],
      workingPrinciple: 'Mechanical shaft rotation moves an internal pumping element that draws hydraulic fluid through the inlet and delivers pressurized fluid through the outlet.',
      applications: ['Mobile Hydraulics', 'Industrial Power Units', 'Fluid Power Training'],
      specifications: {
        'Primary Sections': 'Housing, shaft, pumping element, inlet and outlet',
        'Inspection Focus': 'Mechanical drive and fluid path',
        'Model Type': 'Procedural engineering visualization'
      }
    },
    components: [
      { id: 'hydraulic_pump.core', name: 'Hydraulic Pump Core Assembly', description: 'Detailed housing, shaft, pumping-element rings, inlet/outlet ports, fasteners, and case ribs.', position: [0, 0, 0], size: [1.2, 0.9, 1.0], explodedOffset: [0, 0.6, 0], shape: 'box', color: '#4b5563', engineeringDetails: { material: 'Machined steel/aluminum-style housing with bronze pumping-element surfaces' } }
    ]
  },

  // Human Anatomy Library
  human_heart: {
    id: 'human_heart',
    name: 'Human Heart Anatomy',
    path: 'procedural/anatomy/heart',
    assetPath: 'procedural/anatomy/heart',
    modelStatus: 'AVAILABLE',
    category: 'Anatomy',
    description: 'A four-chambered muscular organ that pumps deoxygenated blood to the lungs and oxygenated blood to the body.',
    defaultScale: 2.0,
    intelligence: {
      category: AssetCategory.BIOLOGICAL,
      targetDetailLevel: DetailLevel.L3_DIGITAL_TWIN,
      functionalTraits: ['atria', 'ventricles', 'valves', 'aorta', 'pulmonary_veins', 'coronary_arteries'],
      generationRules: {
        'geometry': 'Must feature realistic surface folds, major vessels, four internal chambers, and organic curvature',
        'materials': 'Soft subsurface scattering for tissue, distinct colored flow overlays for oxygenated vs deoxygenated',
        'hierarchy': 'Heart_Tissue > (Atria, Ventricles, Vessels, Valves)'
      }
    },
    metadata: { heartRate: '72 BPM', cardiacOutput: '5.0 L/min', chambers: '4 Chambers' },
    animations: ['cardiacPulsation', 'valveCycle', 'explodedView', 'conductionSweep'],
    explodedParts: ['left_ventricle', 'right_ventricle', 'left_atrium', 'right_atrium', 'aorta', 'pulmonary_artery', 'vena_cava', 'pulmonary_veins', 'coronary_arteries', 'heart_valves', 'conduction_system'],
    educationalInformation: {
      overview: 'The human heart is a fist-sized, four-chambered muscular pump in the middle mediastinum. Two atria receive blood, two ventricles expel it, and a specialised electrical system drives roughly 100,000 coordinated beats a day.',
      keyFeatures: [
        'Four Chambers: Right/Left Atria and Right/Left Ventricles, separated by the interatrial and interventricular septa',
        'Four Valves: Tricuspid, Mitral, Pulmonary and Aortic — all one-way, timed by pressure, not nerves',
        'Conduction System: SA node → atria → AV node (0.1 s delay) → Bundle of His → Purkinje fibres',
        'Dual Coronary Circulation: Left (LAD + Circumflex) and Right coronary arteries supply the myocardium itself',
        'Pulmonary vs Systemic Circuits: right heart drives the lungs at low pressure, left heart drives the body at high pressure'
      ],
      workingPrinciple: 'Rhythmic electrical impulses originate at the SA node, sweep across the atria causing them to contract (atrial systole), pause briefly at the AV node, then race down the bundle branches and Purkinje fibres so both ventricles contract together (ventricular systole), closing the AV valves (S1) and opening the semilunar valves to eject blood; as ventricular pressure falls below arterial pressure the semilunar valves snap shut (S2) and the cycle resets.',
      applications: ['Medical & nursing student cardiology training', 'Patient and surgical counselling', 'Biomedical engineering & device design', 'ECG/conduction-system teaching'],
      specifications: {
        'Average Weight': '250–350 grams',
        'Pumping Rate': '60–100 Beats Per Minute',
        'Cardiac Output': '~5 L/min at rest',
        'Daily Blood Volume': '~7,200 Liters (1,900 gallons)',
        'Systolic / Diastolic Pressure (LV)': '120 / 0–8 mmHg',
        'Total Beats Per Day': '~100,000'
      }
    },
    components: HEART_COMPONENTS
  },

  human_brain: {
    id: 'human_brain',
    name: 'Human Brain Anatomy',
    path: '/models/procedural/brain',
    assetPath: 'procedural/anatomy/brain',
    modelStatus: 'AVAILABLE',
    category: 'Anatomy',
    description: 'The central control organ of the nervous system, containing 86 billion neurons responsible for cognition, memory, emotion, and motor control.',
    defaultScale: 1.8,
    metadata: { neurons: '86 Billion', powerConsumption: '20 Watts', weight: '1.4 kg' },
    animations: ['explodedView'],
    explodedParts: ['frontal_lobe', 'parietal_lobe', 'temporal_lobe', 'occipital_lobe', 'cerebellum', 'brainstem', 'corpus_callosum', 'limbic_system', 'ventricular_system', 'cerebral_arteries'],
    educationalInformation: {
      overview: 'The human brain is a ~1.4 kg organ protected inside the cranium, made of four paired cerebral lobes, the cerebellum and the brainstem, all bridged by the corpus callosum and fed by a redundant arterial supply.',
      keyFeatures: [
        'Four Lobes per hemisphere: Frontal (planning/movement/speech), Parietal (touch & spatial sense), Temporal (hearing, language, memory), Occipital (vision)',
        'Cerebellum: under 10% of brain volume but over half of all its neurons — fine motor control & balance',
        'Brainstem (Midbrain, Pons, Medulla): autonomic survival control — damage to the medulla is rapidly fatal',
        'Corpus Callosum: ~200 million axons bridging the two hemispheres',
        'Limbic System: hippocampus (memory), amygdala (emotion), thalamus (sensory relay), hypothalamus (hormones & homeostasis)',
        'Circle of Willis: redundant arterial loop that keeps blood flowing even if one vessel is blocked'
      ],
      workingPrinciple: 'Roughly 86 billion neurons communicate via ~100 trillion synapses, passing electro-chemical action potentials through neurotransmitter release; specialised cortical regions handle distinct functions while white-matter tracts (like the corpus callosum) and deep relay structures (the thalamus) bind them into one coordinated system.',
      applications: ['Neuroscience & neurology education', 'Medical diagnostics counselling', 'Cognitive science', 'Neurosurgical planning reference'],
      specifications: { 'Neurons': '~86 Billion', 'Synapses': '~100 Trillion', 'Weight': '1.4 kg (3 lbs)', 'Resting oxygen use': '~20% of total body oxygen', 'CSF volume': '~150 mL' }
    },
    components: BRAIN_COMPONENTS
  },

  human_lungs: {
    id: 'human_lungs',
    name: 'Human Respiratory Lungs',
    path: '/models/procedural/lungs',
    assetPath: 'procedural/anatomy/lungs',
    modelStatus: 'AVAILABLE',
    category: 'Anatomy',
    description: 'Primary respiratory organs facilitating gas exchange between inhaled atmospheric air and the circulatory bloodstream.',
    defaultScale: 1.5,
    animations: ['breathingCycle', 'explodedView'],
    explodedParts: ['right_lung', 'left_lung', 'trachea', 'bronchial_tree', 'pulmonary_vessels_lung', 'alveolar_tissue'],
    educationalInformation: {
      overview: 'Spongy, air-filled organs on either side of the chest built around a branching airway tree — trachea down to ~300 million alveoli — alongside a completely separate low-pressure blood vessel tree for gas exchange.',
      keyFeatures: [
        'Right Lung (3 Lobes: Superior, Middle, Inferior) — larger, shorter, pushed up by the liver',
        'Left Lung (2 Lobes) — smaller, with a cardiac notch for the heart\'s apex',
        'Trachea: ~11 cm windpipe held open by 16–20 C-shaped cartilage rings',
        'Bronchial Tree: ~23 generations of branching from trachea to alveoli',
        'Pulmonary Arteries & Veins: the only vessels where arteries carry deoxygenated blood',
        'Alveolar tissue: ~300 million alveoli, ~70 m² of gas-exchange surface'
      ],
      workingPrinciple: 'The diaphragm contracts and flattens, expanding the thoracic cavity and dropping intrapleural pressure; air flows down the pressure gradient through the branching bronchial tree into the alveoli, where oxygen diffuses across a membrane less than a micron thick into the pulmonary capillaries while carbon dioxide diffuses the other way, to be exhaled as the diaphragm relaxes.',
      applications: ['Pulmonology & respiratory therapy education', 'Anaesthesia and critical-care training', 'Patient counselling (e.g. COPD, pneumonia)'],
      specifications: { 'Alveoli Count': '~300 Million', 'Surface Area': '~70 m² (roughly a tennis court)', 'Vital Capacity': '~4.8 Liters', 'Airway generations': '~23', 'Breaths per minute (rest)': '12–20' }
    },
    components: LUNGS_COMPONENTS
  },

  human_eye: {
    id: 'human_eye',
    name: 'Human Eye Anatomy',
    path: '/models/procedural/eye',
    assetPath: 'procedural/anatomy/eye',
    modelStatus: 'AVAILABLE',
    category: 'Anatomy',
    description: 'A sensory organ that focuses incoming light rays onto photosensitive retinal cells to produce vision.',
    defaultScale: 3.0,
    animations: ['pupilReflex', 'explodedView'],
    explodedParts: ['sclera', 'cornea', 'iris_pupil', 'crystalline_lens', 'vitreous_body', 'retina_choroid', 'retinal_vessels', 'optic_nerve'],
    educationalInformation: {
      overview: 'A roughly 24 mm optical globe: a tough white sclera wraps a transparent refracting front end (cornea + iris + lens) and a vitreous-filled chamber, lined at the back by the light-sensing retina and drained by the optic nerve.',
      keyFeatures: [
        'Cornea: avascular, provides ~2/3 of total focusing power — more than the lens',
        'Iris & Pupil: muscular diaphragm controlling light entry (2–8 mm pupil range)',
        'Crystalline Lens: the adjustable ~1/3 of focusing power (accommodation)',
        'Retina & Choroid: ~120M rods (brightness/peripheral) + ~6M cones (colour/central), fed by the choroid',
        'Retinal Vessels: the one place in the body where blood vessels are directly visible (ophthalmoscopy)',
        'Optic Nerve: ~1.2 million axons exiting at the optic disc — the eye\'s physiological blind spot'
      ],
      workingPrinciple: 'Light is refracted first and most strongly by the curved cornea, fine-tuned by the shape-adjustable lens (accommodation via the ciliary muscle), and focused onto the retina, where rods and cones transduce it into electrical signals carried by roughly 1.2 million ganglion-cell axons bundled into the optic nerve toward the brain.',
      applications: ['Ophthalmology & optometry education', 'Patient counselling (e.g. cataracts, retinal detachment)', 'Vision science & optics teaching'],
      specifications: { 'Photoreceptors': '~126 Million (120M rods + 6M cones)', 'Corneal refractive power': '~43 dioptres', 'Lens refractive power': '~17–20 dioptres (adjustable)', 'Axial length': '~24 mm' }
    },
    components: EYE_COMPONENTS
  },

  human_skeleton: {
    id: 'human_skeleton',
    name: 'Human Skeletal System',
    path: '/models/procedural/skeleton',
    assetPath: 'procedural/anatomy/skeleton',
    modelStatus: 'AVAILABLE',
    category: 'Anatomy',
    description: 'The internal rigid bone framework protecting organs and anchoring skeletal muscles for movement.',
    defaultScale: 0.5,
    animations: ['explodedView'],
    explodedParts: ['skull', 'vertebral_column', 'ribcage', 'pelvis', 'upper_limb_bones', 'lower_limb_bones'],
    educationalInformation: {
      overview: 'The adult human skeleton has 206 bones. This model shows a representative, anatomically-shaped subset — skull, a real S-curved vertebral column, ribcage, pelvis and representative limb long bones — rather than a generic rigid frame.',
      keyFeatures: [
        'Skull: 8 fused cranial bones + mandible, the only mobile skull bone',
        'Vertebral Column: a genuine double-S curve — cervical lordosis, thoracic kyphosis, lumbar lordosis — not a straight rod',
        'Ribcage: 12 pairs — 7 true, 3 false, 2 floating — swept from the thoracic spine to the sternum',
        'Pelvis: fused ilium/ischium/pubis forming a basin that transfers load to the legs',
        'Long bones (humerus/radius/ulna, femur/tibia/fibula): real bulbous-epiphysis, narrow-shaft silhouette, not uniform cylinders'
      ],
      workingPrinciple: 'Bones act as rigid levers pivoted at joints, pulled by skeletal muscles to produce movement; the spine\'s natural curves act as a spring, distributing and absorbing load far more efficiently than a straight column would.',
      applications: ['Orthopaedics & anatomy education', 'Physical therapy & rehabilitation training', 'Biomechanics'],
      specifications: { 'Total bones (full body)': '206', 'Vertebrae': '33 (24 free + 9 fused in sacrum/coccyx)', 'Rib pairs': '12 (7 true, 3 false, 2 floating)', 'Main composition': 'Calcium phosphate (hydroxyapatite) matrix' }
    },
    components: SKELETON_COMPONENTS
  },

  // Quantum Mechanics & Physics
  electron: {
    id: 'electron',
    name: 'Quantum Electron Particle',
    path: '/models/procedural/electron',
    modelStatus: 'AVAILABLE',
    category: 'Science',
    description: 'A fundamental subatomic particle representing a quantum superposition of states.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'What appears as a particle is described by quantum mechanics as a probability distribution.',
      keyFeatures: ['Superposition', 'Wave-Particle Duality', 'Heisenberg Uncertainty'],
      workingPrinciple: 'The Schrödinger equation dictates the evolution of the wave function over time.',
      applications: ['Quantum Computing', 'Electron Microscopy', 'Cryptography'],
      specifications: { 'Charge': '-1.602 × 10⁻¹⁹ C', 'Mass': '9.109 × 10⁻³¹ kg', 'Type': 'Lepton', 'Spin': '1/2' }
    },
    components: [
      { id: 'q_cloud', name: 'Probability Cloud', description: 'Volumetric 3D probability density cloud.', position: [0, 0, 0], size: [2.0, 2.0, 2.0], explodedOffset: [0, 1.2, 0], shape: 'sphere', color: '#a855f7' },
      { id: 'q_field', name: 'Energy Interference', description: 'Energy wave interference patterns.', position: [0, 0, 0], size: [1.6, 1.6, 1.6], explodedOffset: [0, 0.6, 0], shape: 'sphere', color: '#d946ef' },
      { id: 'q_core', name: 'Particle Core', description: 'Extremely small bright energy nucleus point.', position: [0, 0, 0], size: [0.1, 0.1, 0.1], explodedOffset: [0, 0, 0], shape: 'sphere', color: '#ffffff' },
      { id: 'q_lines', name: 'EM Field Lines', description: 'Field lines showing electromagnetic interaction.', position: [0, 0, 0], size: [2.2, 2.2, 2.2], explodedOffset: [0, -0.6, 0], shape: 'sphere', color: '#22d3ee' },
      { id: 'q_grid', name: 'Quantum Grid', description: 'Holographic wireframe quantum grid.', position: [0, -0.4, 0], size: [2.5, 0.05, 2.5], explodedOffset: [0, -1.2, 0], shape: 'box', color: '#0ea5e9' }
    ]
  },
  hydrogen_atom: {
    id: 'hydrogen_atom',
    name: 'Hydrogen Atom (Bohr & Quantum)',
    path: 'procedural/atomic/hydrogen',
    assetPath: 'procedural/atomic/hydrogen',
    modelStatus: 'AVAILABLE',
    category: 'Quantum Mechanics',
    description: 'The simplest atomic system consisting of a single proton nucleus bound to one electron in a 1s orbital.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Fundamental atomic reference system for quantum mechanical spectral line emissions (Lyman, Balmer series).',
      keyFeatures: ['Central Single Proton Nucleus', 'Spherical 1s Ground State Orbital', 'Bohr Radius Constant (52.9 pm)'],
      workingPrinciple: 'Electron transitions between discrete energy levels release photons with precise wavelengths.',
      applications: ['Astrophysics Spectroscopy', 'Atomic Clocks'],
      specifications: { 'Atomic Number': '1', 'Bohr Radius': '52.9 pm', 'Ground Energy': '-13.6 eV' }
    },
    components: [
      { id: 'proton_nucleus', name: 'Central Proton Nucleus', description: 'Single positively charged proton core with rest mass 1.67 x 10^-27 kg.', position: [0, 0, 0], size: [0.35, 0.35, 0.35], explodedOffset: [0, 0, 0], shape: 'sphere', color: '#ef4444' }
    ]
  },

  atomic_nucleus: {
    id: 'atomic_nucleus',
    name: 'Atomic Nucleus (Carbon-12)',
    path: 'procedural/atomic/nucleus',
    assetPath: 'procedural/atomic/nucleus',
    modelStatus: 'AVAILABLE',
    category: 'Quantum Mechanics',
    description: 'Dense nuclear cluster composed of 6 protons and 6 neutrons bound by the strong nuclear force.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Carbon-12 atomic nucleus serving as the reference standard for atomic mass units.',
      keyFeatures: ['6 Positive Protons + 6 Neutral Neutrons', 'Residual Strong Force Binding Field', 'Nuclear Shell Structure'],
      workingPrinciple: 'Quark-gluon strong nuclear interactions overcome electrostatic Coulomb repulsion between positively charged protons.',
      applications: ['Nuclear Physics', 'Carbon-14 Dating', 'Stellar Nucleosynthesis'],
      specifications: { 'Protons': '6', 'Neutrons': '6', 'Mass Defect': '92.16 MeV' }
    },
    components: [
      { id: 'nuc_protons', name: '6 Positive Protons (Red)', description: 'Positively charged nucleons providing nuclear charge Z=6.', position: [0.1, 0, 0], size: [0.6, 0.6, 0.6], explodedOffset: [0.5, 0.5, 0], shape: 'sphere', color: '#dc2626' },
      { id: 'nuc_neutrons', name: '6 Neutral Neutrons (Silver)', description: 'Uncharged nucleons adding strong force attraction without electrostatic repulsion.', position: [-0.1, 0, 0], size: [0.6, 0.6, 0.6], explodedOffset: [-0.5, -0.5, 0], shape: 'sphere', color: '#94a3b8' }
    ]
  },

  magnetic_field: {
    id: 'magnetic_field',
    name: 'Dipole Magnetic Field Lines',
    path: 'procedural/physics/magnetic_field',
    assetPath: 'procedural/physics/magnetic_field',
    modelStatus: 'AVAILABLE',
    category: 'Physics',
    description: 'Interactive visualization of 3D magnetic flux lines around a dipole magnet, illustrating vector intensity fields.',
    defaultScale: 1.0,
    educationalInformation: {
      overview: 'Visualizes Maxwell magnetic vector field lines looping from North magnetic pole to South pole.',
      keyFeatures: ['North and South Dipole Poles', 'Continuous Toroidal Vector Flux Rings', 'Field Intensity Density Gradient'],
      workingPrinciple: 'Magnetic fields exert Lorentz forces on moving electric charges perpendicular to both velocity and field vectors.',
      applications: ['Electromagnetism', 'Geomagnetism & Aurora Protection', 'MRI Medical Scanners'],
      specifications: { 'Field Type': 'Dipolar Vector Field B(r)', 'SI Unit': 'Tesla (T)' }
    },
    components: [
      { id: 'magnet_bar', name: 'Permanent Ferromagnetic Bar', description: 'Central magnet core with North (Red) and South (Blue) magnetic poles.', position: [0, 0, 0], size: [0.4, 1.2, 0.4], explodedOffset: [0, -0.7, 0], shape: 'box', color: '#ef4444' }
    ]
  },

  // Astronomy Library
  earth: {
    id: 'earth',
    name: 'Planet Earth Hologram',
    path: '/models/procedural/earth',
    assetPath: 'procedural/astronomy/earth',
    modelStatus: 'AVAILABLE',
    category: 'Astronomy',
    description: 'A multi-layered holographic representation of Earth featuring planetary crust, atmosphere, and cloud layers.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Third planet from the Sun, featuring liquid water oceans, nitrogen-oxygen atmosphere, and dynamic climate.',
      keyFeatures: ['Layered Crust & Liquid Water Oceans', 'Atmospheric Scattering Shell', 'Night Side City Lights Illumination Grid'],
      workingPrinciple: 'Rotates on a 23.5-degree axial tilt every 24 hours while orbiting the Sun every 365.25 days.',
      applications: ['Geospatial Earth Observation', 'Climate Science', 'Orbital Navigation'],
      specifications: { 'Radius': '6,371 km', 'Mass': '5.972 x 10^24 kg', 'Axial Tilt': '23.44°' }
    },
    components: [
      { id: 'earth_crust', name: 'Surface Crust & Oceans', description: 'Continental landmasses and deep ocean basins.', position: [0, 0, 0], size: [1.2, 1.2, 1.2], explodedOffset: [0, 0, 0], shape: 'sphere', color: '#0284c7' },
      { id: 'earth_atmos', name: 'Atmospheric Layer Shell', description: 'Protective fluid atmosphere layer scattering blue light.', position: [0, 0, 0], size: [1.4, 1.4, 1.4], explodedOffset: [0, 0.6, 0], shape: 'sphere', color: '#38bdf8' }
    ]
  },

  moon: {
    id: 'moon',
    name: 'The Moon (Earth Satellite)',
    path: '/models/procedural/moon',
    assetPath: 'procedural/astronomy/moon',
    modelStatus: 'AVAILABLE',
    category: 'Astronomy',
    description: 'Earth\'s natural satellite featuring heavily cratered highlands and dark basaltic mare plains.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Tidally locked natural satellite orbiting Earth at an average distance of 384,400 km.',
      keyFeatures: ['Tidally Locked Synchronous Orbit', 'Impact Crater Highlands', 'Basaltic Volcanic Mare Basins'],
      workingPrinciple: 'Gravitational tidal coupling locks lunar rotation rate to its orbital period around Earth.',
      applications: ['Planetary Science', 'Lunar Exploration Bases'],
      specifications: { 'Radius': '1,737 km', 'Orbital Period': '27.3 Days', 'Surface Gravity': '1.62 m/s²' }
    },
    components: [
      { id: 'moon_crust', name: 'Lunar Regolith Crust', description: 'Impact-cratered silicate rock crust covered in fine dust regolith.', position: [0, 0, 0], size: [1.1, 1.1, 1.1], explodedOffset: [0, 0, 0], shape: 'sphere', color: '#cbd5e1' }
    ]
  },

  solar_system: {
    id: 'solar_system',
    name: 'Solar System Planetary Orbits',
    path: '/models/procedural/solar_system',
    assetPath: 'procedural/astronomy/solar_system',
    modelStatus: 'AVAILABLE',
    category: 'Astronomy',
    description: 'Interactive scale model of the central Sun and orbital paths of the terrestrial and gas giant planets.',
    defaultScale: 0.3,
    educationalInformation: {
      overview: 'Gravitationally bound system consisting of the Sun and objects orbiting it according to Kepler\'s Laws.',
      keyFeatures: ['Central G2V Yellow Dwarf Star (Sun)', '4 Terrestrial Inner Planets', '4 Gas & Ice Giant Outer Planets'],
      workingPrinciple: 'Planetary orbits follow elliptical paths governed by Newton\'s universal law of gravitation.',
      applications: ['Astrodynamics', 'Interplanetary Space Mission Planning'],
      specifications: { 'Star Type': 'G2V Main Sequence', 'Age': '4.6 Billion Years', 'Planets': '8' }
    },
    components: [
      { id: 'sun_core', name: 'Central Solar Core', description: 'Nuclear fusion core producing 3.8 x 10^26 Watts of radiant energy.', position: [0, 0, 0], size: [0.8, 0.8, 0.8], explodedOffset: [0, 0, 0], shape: 'sphere', color: '#f59e0b' }
    ]
  },

  iss: {
    id: 'iss',
    name: 'International Space Station',
    path: '/models/procedural/iss',
    assetPath: 'procedural/astronomy/iss',
    modelStatus: 'AVAILABLE',
    category: 'Astronomy',
    description: 'Modular habitable space laboratory orbiting Earth in Low Earth Orbit at 28,000 km/h.',
    defaultScale: 1.0,
    intelligence: {
      category: AssetCategory.AEROSPACE,
      targetDetailLevel: DetailLevel.L3_DIGITAL_TWIN,
      functionalTraits: ['truss_structure', 'solar_arrays', 'pressurized_modules', 'radiators', 'robotic_arms'],
      generationRules: {
        'geometry': 'Must feature extensive truss framework, multiple cylindrical modules with docking ports, and large solar wings',
        'materials': 'High-reflectivity gold foil, white composite panels, metallic truss structures, and glowing solar cells',
        'hierarchy': 'ISS_Core > (Truss_Assembly, Modules, Solar_Arrays, Radiators)'
      }
    },
    educationalInformation: {
      overview: 'Largest artificial body in space, hosting microgravity scientific research experiments since 2000.',
      keyFeatures: ['Integrated Truss Structure (109 meters)', '8 Tracking Solar Array Wings (240 kW)', 'Pressurized European/US/Japanese/Russian Modules'],
      workingPrinciple: 'Orbits in continuous free-fall around Earth at 400 km altitude, completing 15.5 orbits per day.',
      applications: ['Microgravity Biological Research', 'Deep Space Human Survival Testing'],
      specifications: { 'Altitude': '410 km', 'Speed': '27,600 km/h', 'Mass': '450,000 kg', 'Length': '109 meters' }
    },
    components: [
      { id: 'iss_truss', name: 'Main Integrated Truss Structure', description: 'Central structural backbone supporting solar wings and radiators.', position: [0, 0, 0], size: [2.8, 0.15, 0.15], explodedOffset: [0, -0.5, 0], shape: 'box', color: '#94a3b8' },
      { id: 'iss_solar', name: 'Photovoltaic Solar Wings', description: 'Tracking photovoltaic arrays generating 240 kW of electrical power.', position: [0, 0.5, 0], size: [2.6, 0.05, 0.8], explodedOffset: [0, 0.8, 0], shape: 'box', color: '#b45309' }
    ]
  },

  satellite: {
    id: 'satellite',
    name: 'Geostationary Communication Satellite',
    path: '/models/procedural/satellite',
    assetPath: 'procedural/astronomy/satellite',
    modelStatus: 'AVAILABLE',
    category: 'Astronomy',
    description: 'High-capacity telecommunications satellite stationed in geostationary orbit 35,786 km above Earth.',
    defaultScale: 1.5,
    educationalInformation: {
      overview: 'Communications spacecraft maintaining fixed position relative to Earth\'s surface for global satellite relays.',
      keyFeatures: ['Dual High-Gain Parabolic Reflectors', 'Deployable Solar Panel Wings', 'Hydrazine Station-Keeping Thrusters'],
      workingPrinciple: 'Orbital period matches Earth\'s 24-hour rotation rate, allowing stationary ground dish pointing.',
      applications: ['Global Satellite Internet', 'Direct-to-Home TV Relay', 'Weather Telemetry'],
      specifications: { 'Orbit Altitude': '35,786 km', 'Operational Lifetime': '15 Years', 'Transponders': '48 Ku/Ka Band' }
    },
    components: [
      { id: 'sat_bus', name: 'Cube Satellite Bus Box', description: 'Honeycombed aluminum body enclosing transponders and batteries.', position: [0, 0, 0], size: [0.6, 0.8, 0.6], explodedOffset: [0, -0.5, 0], shape: 'box', color: '#e2e8f0' },
      { id: 'sat_dish', name: 'Parabolic Dish Antenna', description: 'High-gain reflector dish focusing Ku/Ka band radio frequencies.', position: [0, 0, 0.4], size: [0.6, 0.6, 0.1], explodedOffset: [0, 0, 0.8], shape: 'sphere', color: '#cbd5e1' }
    ]
  }
};


/**
 * CAD authority is derived from evidence rather than from the visual renderer.
 * This keeps an explicit boundary between exact source-CAD geometry and procedural
 * educational models so ADVIS never presents a procedural mesh as certified source CAD.
 */
export function getCadCertificationForObject(id: string): CadCertificationEvidence | null {
  const object = SPATIAL_LIBRARY[id];
  if (!object) return null;
  // Centralize status calculation; source extensions never imply a successful validation run.
  return assessCadEvidence(object);
}

export const CAD_CERTIFICATION_INDEX = Object.fromEntries(
  Object.keys(SPATIAL_LIBRARY).map((id) => [id, getCadCertificationForObject(id)])
);

