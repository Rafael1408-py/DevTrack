import useCountUp from "../hooks/useCountUp.js";

export default function AnimatedNumber({ value, suffix = "" }) {
  const current = useCountUp(value);
  return (
    <>
      {current}
      {suffix}
    </>
  );
}
