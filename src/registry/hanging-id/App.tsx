import ProfileBadge from "./ProfileBadge";
import { profile } from "./profile";
import "./styles.css";

export default function App(
  props: Partial<Pick<typeof profile, "name" | "role" | "location">>,
) {
  return <ProfileBadge profile={{ ...profile, ...props }} />;
}
