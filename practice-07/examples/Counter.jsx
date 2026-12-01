import { useState } from "react";

export default function Counter({ step = 1 }) {
  const [count, setCount] = useState(0);
  return (
    <div className="counter-example">
      <button type="button" onClick={() => setCount((previous) => previous + step)}>
        Счётчик: {count}
      </button>
    </div>
  );
}
