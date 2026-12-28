import images from '../data/media.json'
export function imageSource(src) { return images[src]?.src || src }
