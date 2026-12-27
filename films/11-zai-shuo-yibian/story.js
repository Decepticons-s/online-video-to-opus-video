// Single source of truth: shots, voice lines, hits (seconds)
export const DUR = 66;
export const S = { den1: [0, 3], line: [3, 4.75], gran: [4.75, 7.9], den2: [7.9, 10.1], bag: [10.1, 15], back: [15, 18.6], pic1: [18.6, 21.3], pic2: [21.3, 29.9], list: [29.9, 36.6], wall: [36.6, 46.2], bank: [46.2, 49], rage: [49, 52.6], end: [52.6, 62], card: [62, 66] };
export const VO = [['D1', .95], ['L1', 3.22], ['D2', 5.24], ['L2', 7.95], ['L3', 10.5], ['L4', 15.9], ['L5', 18.95], ['L6', 21.5], ['L7', 24.0], ['L8', 26.6], ['L9', 30.3], ['L10', 33.2], ['L11', 37.3], ['L12', 40.7], ['L13', 43.4], ['L14', 46.5], ['L15', 49.2], ['L16', 53.2], ['D3', 57.2]];
export const LAMP = [.25, .34, .43];            // on, off, on
export const RING = [4.35, 4.78];
export const TOSS = [11.0, 11.5, 12.0, 12.5, 13.0];   // key, button, candy, yarn, coin leave the bag
export const LAND = .62, SHRUG = 13.35, RACK = [10.55, 13.95];
export const LID = 15.45, PICRING = [20.0, 21.2], PICKUP = 21.45, HANGUP = 28.95, DARK = 36.0, WAKE = 37.3, SCREAM = [49.05, 50.6, 51.72], STOP = 52.2;
export const CUTS = [[49, 'b'], [50.0, 'w'], [50.6, 'c'], [51.2, 'W'], [51.72, 'd']];      // rage: scammer / wall
export const wakeAt = n => n < 3 ? WAKE + n * .5 : WAKE + 1.4 + 5.0 * Math.pow((n - 3) / 45, .62);      // n-th phone of the wall lights up
export const SLIP = i => 46.2 + i * .22;
