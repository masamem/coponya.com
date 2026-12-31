/** The frosted envelope of the newsletter card: it opens and a coupon slides out, in a loop (motion in NewsletterCard.css).
    Without animation it rests open with the coupon showing. The blurred copy of the coupon, clipped to the front
    pocket, is what makes the front look like frosted glass. */
const POCKET = "M20 97 Q20 89 27 93.5 L93 137 Q100 141.5 107 137 L173 93.5 Q180 89 180 97 V180 Q180 188 172 188 H28 Q20 188 20 180 Z";

export default function EnvelopeCoupon() {
  return (
    <svg className="nl-env" viewBox="14 6 172 186" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="nl-env-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dcefe5" /><stop offset=".5" stopColor="#a9d3c0" /><stop offset="1" stopColor="#3f8f78" /></linearGradient>
        <linearGradient id="nl-env-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b5d8c8" /><stop offset="1" stopColor="#7fb7a2" /></linearGradient>
        <filter id="nl-env-blur" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <clipPath id="nl-env-pocket"><path d={POCKET} /></clipPath>
        <clipPath id="nl-env-above"><path d="M0 0 H200 V184 H0 Z" /></clipPath>
      </defs>
      <path className="nl-env__flap-open" d="M21 92 L92 42 Q100 36.5 108 42 L179 92 Z" fill="url(#nl-env-back)" />
      <path d="M20 96 Q20 91 25 91 H175 Q180 91 180 96 V180 Q180 188 172 188 H28 Q20 188 20 180 Z" fill="url(#nl-env-back)" />
      <g clipPath="url(#nl-env-above)">
        <g className="nl-env__coupon">
          <rect x="40" y="12" width="120" height="158" rx="3" fill="#fff" />
          <text x="100" y="33" textAnchor="middle" fontSize="13.5" fontWeight="600" fill="#1E2A28">كود خصم</text>
          <path d="M50 43 H150" stroke="#9fb3ab" strokeWidth="1" strokeDasharray="3 2.5" />
          <text x="100" y="94" textAnchor="middle" fontSize="50" fontWeight="600" fill="#146B5B">%</text>
          <text x="100" y="115" textAnchor="middle" fontSize="11.5" fontWeight="500" fill="#A5560F">من كوبونيا</text>
        </g>
      </g>
      <path d={POCKET} fill="url(#nl-env-front)" />
      <g clipPath="url(#nl-env-pocket)">
        <g className="nl-env__coupon"><rect x="41" y="12" width="118" height="158" fill="#fff" opacity=".78" filter="url(#nl-env-blur)" /></g>
      </g>
      <path d={POCKET} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1" />
      <path className="nl-env__flap-closed" d="M21 92 Q23 91 26 91 H174 Q177 91 179 92 L107 140 Q100 144.5 93 140 Z" fill="#cfe7db" stroke="#fff" strokeOpacity=".9" strokeWidth="1" />
    </svg>
  );
}
