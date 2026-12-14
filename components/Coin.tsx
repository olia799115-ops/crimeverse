import { img } from '@/lib/asset';
export default function Coin({ size = 20 }: { size?: number }) {
  return <img src={img('icons/btc.webp')} width={size} height={size} alt="" style={{ width: size, height: size, flex: 'none' }} />;
}
