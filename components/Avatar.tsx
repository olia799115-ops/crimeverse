import { img } from '@/lib/asset';
export default function Avatar({ src, size = 40, alt = '' }: { src: string; size?: number; alt?: string }) {
  return <span className="ava" style={{ width: size, height: size }}><img src={img(`art/${src}.webp`)} alt={alt} loading="lazy" /></span>;
}
