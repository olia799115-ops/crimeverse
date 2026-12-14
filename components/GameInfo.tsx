import Link from 'next/link';
export default function GameInfo({ name, edge, rules }: { name: string; edge: string; rules: string[] }) {
  return (
    <section className="ginfo panel">
      <div>
        <h2 className="h-sec">How to play {name}</h2>
        <ol>{rules.map((r) => <li key={r} className="muted">{r}</li>)}</ol>
      </div>
      <div className="ginfo-side">
        <div><span className="dim">House edge</span><b>{edge}</b></div>
        <div><span className="dim">Fairness</span><b>Browser RNG</b></div>
        <div><span className="dim">Mode</span><b>Demo credits</b></div>
        <Link href="/info/fairness" className="view-all">How results are generated</Link>
      </div>
    </section>
  );
}
