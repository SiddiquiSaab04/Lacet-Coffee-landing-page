/** The displacement used by lib/ripple. One filter, shared by whichever image is under the pointer. */
export const RippleFilter = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
    <filter id="ripple" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves={2} seed={4} result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
)
