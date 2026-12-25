import { APPS, inApp } from "@/lib/upi";

/** One button per UPI app, for iPhones. */
export function AppButtons({ link, onLeave }: { link: string; onLeave?(e: React.MouseEvent): void }) {
  return (
    <div className="apps">
      {APPS.map(a => <a key={a.name} className="btn btn-secondary" href={inApp(a.to, link)} onClick={onLeave}><img src={a.logo} alt={a.name} style={{ height: a.height }} /></a>)}
    </div>
  );
}
