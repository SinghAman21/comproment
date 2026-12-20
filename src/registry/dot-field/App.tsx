import { useLayoutEffect, useState } from "react";
import Dots from "./Dots";
import "./styles.css";

export default function App() {
  const [dark, setDark] = useState(location.hash === "#dark");
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <>
      <Dots dark={dark} />
      <button onClick={() => setDark(!dark)}>
        {dark ? "Light" : "Dark"} background
      </button>
    </>
  );
}
