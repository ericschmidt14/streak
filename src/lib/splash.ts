/**
 * iOS launch screens for home-screen installs. iOS only shows a startup image
 * whose size exactly matches the device, so there is one per screen size
 * (portrait only). Images live in public/splash/: orange with the white runner.
 */
const devices: [width: number, height: number, ratio: number][] = [
  [440, 956, 3], // iPhone 16/17 Pro Max
  [402, 874, 3], // iPhone 16/17 Pro, 17
  [420, 912, 3], // iPhone Air
  [430, 932, 3], // iPhone 14 Pro Max, 15/16 Plus, 15 Pro Max
  [393, 852, 3], // iPhone 14 Pro, 15, 15 Pro, 16
  [390, 844, 3], // iPhone 12, 13, 14, 16e
  [428, 926, 3], // iPhone 12/13 Pro Max, 14 Plus
  [375, 812, 3], // iPhone X, XS, 11 Pro, 12/13 mini
  [414, 896, 3], // iPhone XS Max, 11 Pro Max
  [414, 896, 2], // iPhone XR, 11
  [414, 736, 3], // iPhone 6–8 Plus
  [375, 667, 2], // iPhone 6–8, SE
  [1024, 1366, 2], // iPad Pro 12.9"/13"
  [834, 1194, 2], // iPad Pro 11"
  [820, 1180, 2], // iPad Air, iPad 10th gen
  [768, 1024, 2], // iPad, iPad mini (older)
  [744, 1133, 2], // iPad mini 6+
];

export const appleStartupImages = devices.map(([w, h, ratio]) => ({
  url: `/splash/apple-splash-${w * ratio}x${h * ratio}.png`,
  media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
}));
