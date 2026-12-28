import images from '../data/media.json'
export default function ResponsiveImage({ src, alt, sizes = '(min-width: 768px) 50vw, 100vw', priority = false, ...props }) {
  const image = images[src]
  return <img {...props} src={image?.src || src} srcSet={image?.srcSet} sizes={sizes} alt={alt} width={image?.width} height={image?.height} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : undefined} />
}
