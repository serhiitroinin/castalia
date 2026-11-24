export { compileIcon, motionSkeleton, normaliseDirection } from './compile.js';
export { renderSvg } from './svg.js';
export {
  signaturePasses,
  registerSignature,
  signatureVertex,
  cornerOccupant,
  containerMark,
  gapIntervals,
  gapCandidates,
  chamferContainer,
  leafContainer,
  chamferLeafContainer,
  chamferLeg,
  clearOf,
  tightenKept,
  tunedChamferContainer,
  tightGrid,
  type ChamferOptions,
  type CornerOccupant,
} from './signature.js';
export { signatureCandidates, pickSignature, markOpenForm, joints, slantMark, type SignatureCandidate, type MarkOptions } from './open.js';
export { opticalPasses, overshootPass, visualCentrePass, densityPass } from './optical.js';
export { emitIcon, compileTarget, targetsFor, type Target, type EmittedFile } from './emit.js';
export type * from './types.js';
