import { useLayoutEffect, useState } from "react";
import Dots from "./Dots";
import "./styles.css";

export default function App(props: { spacing?: number; radius?: number }) {
  const [dark, setDark] = useState(location.hash === "#dark");
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <>
      <Dots {...props} dark={dark} />
      <button onClick={() => setDark(!dark)}>
        {dark ? "Light" : "Dark"} background
      </button>
    </>
  );
}
