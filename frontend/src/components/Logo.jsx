/** Marca do DevTrack: hexágono (como um campo de força) com um check dentro. */
export default function Logo({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M16 3 27 9.5v13L16 29 5 22.5v-13L16 3z" />
      <path d="m11 16.5 3.4 3.4L21 12.5" />
    </svg>
  );
}
