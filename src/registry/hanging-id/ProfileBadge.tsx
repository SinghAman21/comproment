import { ArrowUpRight, MapPin } from "lucide-react";
import LanyardBadge from "./lanyard-badge";
import Contact from "./Contact";
import type { Profile } from "./profile";

type ProfileBadgeProps = { profile: Profile };

export default function ProfileBadge({ profile }: ProfileBadgeProps) {
  return (
    <LanyardBadge
      companyName={profile.companyName}
      front={
        <>
          <div className="wordmark">
            <img src={profile.logo} alt={profile.logoAlt} draggable={false} />
            <canvas width="700" height="150" hidden aria-hidden="true" />
            {profile.showCompanyNameOnCard && profile.companyName && <span>{profile.companyName}</span>}
          </div>
          <svg className="waves" viewBox="0 0 320 140" aria-hidden="true">
            {Array.from({ length: 38 }, (_, i) => (
              <path
                key={i}
                d={`M-1 ${22 + i * 2.4} C95 ${175 - i * 3.5} 186 ${-65 + i * 4.5} 321 ${75 - i * 1.4}`}
              />
            ))}
          </svg>
          <h1>{profile.name}</h1>
          <p className="role">{profile.role}</p>
          <p className="location">
            <MapPin /> {profile.location}
          </p>
          <ul aria-label="Technical skills">
            {profile.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </>
      }
      back={
        <>
          <Contact
            email={profile.email}
            headline={profile.headline}
            bio={profile.bio}
          />
          <nav>
            <a href={profile.portfolio}>
              Portfolio <ArrowUpRight />
            </a>
            <a href={profile.resume}>
              Resume <ArrowUpRight />
            </a>
          </nav>
        </>
      }
    />
  );
}
