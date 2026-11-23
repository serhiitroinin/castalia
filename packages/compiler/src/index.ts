export { compileIcon, motionSkeleton, normaliseDirection } from './compile.js';
export { renderSvg } from './svg.js';
export { signaturePasses, registerSignature, signatureVertex, gapIntervals, gapCandidates } from './signature.js';
export { opticalPasses, overshootPass, visualCentrePass, densityPass } from './optical.js';
export { emitIcon, compileTarget, targetsFor, type Target, type EmittedFile } from './emit.js';
export type * from './types.js';
