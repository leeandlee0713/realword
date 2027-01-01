// The figure shader swings a planted leg through ±(SWING+RUN_SWING·run)·stride
// radians about a hip LEG metres above the ankle. Advancing the walk cycle
// by exactly that footfall keeps a planted sole from sliding over the ground,
// whatever the walker's height or pace. shaders.js uses the same two numbers.
export const SWING=.5,RUN_SWING=.25,LEG=.793
export const footfall=(stride,run=0,scale=1)=>2*LEG*scale*Math.sin((SWING+RUN_SWING*run)*Math.max(.3,stride))
// Phase gained over a distance walked: half a cycle for each footfall.
export const cycle=(moved,stride,run=0,scale=1)=>moved*Math.PI/footfall(stride,run,scale)
