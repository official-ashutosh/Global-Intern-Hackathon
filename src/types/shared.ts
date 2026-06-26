// Shared asset types between client and server. Server imports the mock
// data generator and computes risk identically, so AI prompts can ground
// on real metadata even without a database.

export type {
  CryptoAsset,
  RiskComputation,
  RiskLevel,
  RiskFactor,
  QuantumReadiness,
  QRSDimension,
} from "@/lib/risk-engine";
