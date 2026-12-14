import Link from 'next/link';
export default function Logo({ small }: { small?: boolean }) {
  return (
    <Link href="/" className={`logo ${small ? 'logo-s' : ''}`} aria-label="Crimeverse home">
      <span className="logo-mark" aria-hidden="true">C</span>
      <span className="logo-word">Crime<b>verse</b></span>
    </Link>
  );
}
