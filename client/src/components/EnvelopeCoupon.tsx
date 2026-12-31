/** The envelope of the newsletter ticket: it opens and a coupon slides out, in a loop (motion in NewsletterCard.css).
    Without animation it rests open with the coupon showing. */
export default function EnvelopeCoupon() {
  return (
    <svg className="nl-env" viewBox="0 0 160 148" aria-hidden="true" focusable="false">
      <g strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path className="nl-env__flap-open" d="M21 62 L74 20 Q80 15 86 20 L139 62 Z" fill="#cfe7dc" stroke="#146B5B" />
        <rect x="20" y="62" width="120" height="82" rx="10" fill="#a9d3c3" stroke="#146B5B" />
        <g className="nl-env__coupon">
          <path d="M44 10 H116 Q122 10 122 16 V32 A7 7 0 0 0 122 46 V62 Q122 68 116 68 H44 Q38 68 38 62 V46 A7 7 0 0 0 38 32 V16 Q38 10 44 10 Z" fill="#F59B52" />
          <path d="M63 17 V62" stroke="#fff" strokeWidth="2.2" strokeDasharray="1 6" />
          <g stroke="#2b1700" strokeWidth="4.5" fill="none"><path d="M103 26 L82 52" /><circle cx="83" cy="29" r="4.6" /><circle cx="102" cy="49" r="4.6" /></g>
        </g>
        <path d="M20 72 Q20 64 27 69 L74 104 Q80 108 86 104 L133 69 Q140 64 140 72 V134 Q140 144 130 144 H30 Q20 144 20 134 Z" fill="#fff" stroke="#146B5B" />
        <path className="nl-env__flap-closed" d="M22 64 Q24 62 28 62 H132 Q136 62 138 64 L86 106 Q80 111 74 106 Z" fill="#fff" stroke="#146B5B" />
      </g>
    </svg>
  );
}
