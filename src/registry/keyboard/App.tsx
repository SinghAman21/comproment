import Keyboard, { type KeyboardProps } from "./Keyboard";
import "./styles.css";

export default function App(props: KeyboardProps) {
  return <Keyboard {...props} />;
}
