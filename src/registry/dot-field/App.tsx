import { useState } from "react";
import Dots from "./Dots";
import "./styles.css";

export default function App() {
  const [dark, setDark] = useState(false);
  return (
    <>
      <Dots dark={dark} />
      <button
        onClick={() => {
          document.documentElement.classList.toggle("dark", !dark);
          setDark(!dark);
        }}
      >
        {dark ? "Light" : "Dark"} background
      </button>
    </>
  );
}
